from flask import Blueprint, request, jsonify, current_app
from ..models import Job, Employer, Application, Candidate, Resume, ExtractedData, User, Skill
from ..extensions import db, groq_client
from ..utils import extract_text_from_file
from sqlalchemy import or_
import json
import time
import os

jobs_bp = Blueprint('jobs', __name__)

# --- 1. SEARCH JOBS ---
@jobs_bp.route('/jobs/search', methods=['GET'])
def search_jobs():
    try:
        keyword = request.args.get('keyword', '').strip()
        location = request.args.get('location', '').strip()
        query = Job.query.filter_by(status='Active')

        if keyword:
            search = f"%{keyword}%"
            query = query.filter(
                or_(
                    Job.title.ilike(search),
                    Job.description.ilike(search),
                    Job.required_skills.ilike(search)
                )
            )

        if location:
            query = query.filter(Job.location.ilike(f"%{location}%"))

        jobs = query.all()
        results = [{
            'id': j.job_id,
            'title': j.title,
            'location': j.location,
            'salary': j.salary,
            'type': j.type,
            'description': j.description,
            'skills': j.required_skills,
            'company': j.employer.company_name
        } for j in jobs]

        return jsonify(results), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# --- 2. POST A JOB ---
@jobs_bp.route('/jobs', methods=['POST'])
def post_job():
    try:
        data = request.get_json()
        employer = Employer.query.filter_by(user_id=data.get('userId')).first()
        if not employer:
            return jsonify({'message': 'Employer profile not found'}), 404
            
        new_job = Job(
            employer_id=employer.employer_id, 
            title=data.get('title'), 
            location=data.get('location'), 
            type=data.get('type'), 
            salary=data.get('salary'), 
            description=data.get('description'), 
            required_skills=data.get('skills'), 
            status='Active'
        )
        db.session.add(new_job)
        db.session.commit()
        return jsonify({'message': 'Job posted successfully!'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

# --- 3. HOMEPAGE JOBS ---
@jobs_bp.route('/jobs/homepage', methods=['GET'])
def get_homepage_jobs():
    try:
        jobs = Job.query.filter_by(status='Active').all()
        results = []
        for j in jobs:
            results.append({
                'id': j.job_id, 
                'title': j.title, 
                'location': j.location, 
                'salary': j.salary, 
                'type': j.type, 
                'description': j.description, 
                'skills': j.required_skills, 
                'company': j.employer.company_name
            })
        return jsonify(results), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# --- 4. UPDATE STATUS ---
@jobs_bp.route('/job/<int:job_id>/status', methods=['PATCH'])
def update_job_status(job_id):
    try:
        data = request.get_json()
        job = Job.query.get(job_id)
        if not job:
            return jsonify({'message': 'Job not found'}), 404
        
        job.status = data.get('status', job.status)
        db.session.commit()
        return jsonify({'message': f'Job status updated to {job.status}'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

# --- 5. DELETE JOB ---
@jobs_bp.route('/job/<int:job_id>', methods=['DELETE'])
def delete_job(job_id):
    try:
        job = Job.query.get(job_id)
        if not job:
            return jsonify({'message': 'Job not found'}), 404
        
        db.session.delete(job)
        db.session.commit()
        return jsonify({'message': 'Job deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

# --- 6. RANK APPLICANTS (AI - STRICT MODE) ---
@jobs_bp.route('/job/<int:job_id>/rank', methods=['POST'])
def rank_job_applicants(job_id):
    try:
        job = Job.query.get(job_id)
        if not job: 
            return jsonify({'message': 'Job not found'}), 404

        applications = Application.query.filter_by(job_id=job_id).all()
        if not applications:
            return jsonify({'message': 'No applicants to rank'}), 200

        print(f"🚀 Starting Ranking for {len(applications)} candidates...")
        success_count = 0
        
        for application in applications:
            try:
                candidate = Candidate.query.get(application.candidate_id)
                if not candidate: continue

                print(f"👉 Processing: {candidate.name}")

                # --- STEP A: READ PDF ---
                resume_text = ""
                resume_record = Resume.query.filter_by(candidate_id=candidate.candidate_id).first()
                
                if resume_record and resume_record.file_path:
                    full_path = os.path.join(current_app.config['UPLOAD_FOLDER'], resume_record.file_path)
                    if os.path.exists(full_path):
                        try:
                            with open(full_path, 'rb') as f:
                                resume_text = extract_text_from_file(f)
                        except Exception as e:
                            print(f"   ❌ Error reading PDF: {e}")

                if not resume_text:
                    cand_skills = ", ".join([s.skill_name for s in candidate.skills])
                    cand_exp = "; ".join([f"{e.title} at {e.company}" for e in candidate.experience])
                    resume_text = f"Skills: {cand_skills}. Experience: {cand_exp}."

                # --- STEP B: SAVE RAW DATA ---
                if resume_record:
                    existing_data = ExtractedData.query.filter_by(resume_id=resume_record.resume_id).first()
                    if not existing_data:
                        # print(f"   💾 Saving raw text...")
                        new_ext_data = ExtractedData(
                            resume_id=resume_record.resume_id,
                            raw_text=resume_text[:5000],
                            confidence_score=0.0,
                            ai_json_output="{}" 
                        )
                        db.session.add(new_ext_data)
                        db.session.commit()

                # --- STEP C: AI RANKING (STRICT MODE) ---
                resume_text_for_ai = resume_text[:3000]

                # 👇 STRICT PROMPT
                prompt = f"""
                You are a critical, strict Technical Recruiter. 
                Evaluate this Candidate for the Job Description below.

                JOB TITLE: {job.title}
                REQUIRED SKILLS: {job.required_skills}
                JOB DESCRIPTION: {job.description[:600]}
                
                CANDIDATE PROFILE: {resume_text_for_ai}
                
                SCORING RULES:
                - Start at 0 points.
                - Add points for DIRECT skill matches.
                - Deduct points significantly if years of experience are missing or low.
                - Deduct points for generic summaries without proof.
                - BE HARSH. Do not give 90+ unless the candidate is a perfect 100% match.
                - If the candidate is a partial match, give 40-70.
                - If the candidate is irrelevant, give 0-30.

                TASK:
                1. Calculate a strict "score" (0-100).
                2. Write a 1-sentence "reason" that mentions SPECIFIC missing or matching skills.
                3. Extract a list of "identified_skills" from the candidate's profile that match the job.
                
                OUTPUT JSON ONLY: {{ "score": 45, "reason": "Candidate lacks X...", "identified_skills": ["React", "Python"] }}
                """
                
                if groq_client:
                    max_retries = 3
                    for attempt in range(max_retries):
                        try:
                            print(f"   🤖 Asking AI (Attempt {attempt+1})...")
                            # Smart Delay for Free Tier
                            time.sleep(2) 
                            
                            completion = groq_client.chat.completions.create(
                                model="llama-3.3-70b-versatile",
                                messages=[
                                    {"role": "system", "content": "You are a helpful assistant that outputs only valid JSON."},
                                    {"role": "user", "content": prompt}
                                ],
                                temperature=0.1,
                                response_format={"type": "json_object"}
                            )
                            
                            response_text = completion.choices[0].message.content
                            result = json.loads(response_text)
                            
                            # --- UPDATE SCORES ---
                            application.match_score = result.get('score', 0)
                            application.ai_comments = result.get('reason', 'Analyzed by AI')
                            print(f"   Writing DB: AppID={application.app_id} Score={application.match_score}")

                            # --- 💾 UPDATE EXTRACTED DATA (Fix for Empty Fields) ---
                            if resume_record:
                                ext_data = ExtractedData.query.filter_by(resume_id=resume_record.resume_id).first()
                                if ext_data:
                                    ext_data.ai_json_output = json.dumps(result)
                                    ext_data.confidence_score = float(result.get('score', 0))
                                    db.session.add(ext_data)

                            # --- POPULATE SKILLS TABLE (ONLY FOR PDF UPLOADERS) ---
                            # Logic: If they have a resume file, we assume they didn't fill the skills form manually.
                            # If they don't have a resume file (Structured Form), we respect what they entered and DO NOT auto-add.
                            has_resume_file = resume_record and resume_record.file_path
                            identified_skills = result.get('identified_skills', [])
                            
                            if has_resume_file and identified_skills:
                                current_skills = {s.skill_name.lower() for s in candidate.skills}
                                for skill_name in identified_skills:
                                    if skill_name.lower() not in current_skills:
                                        new_skill = Skill(candidate_id=candidate.candidate_id, skill_name=skill_name.strip())
                                        db.session.add(new_skill)
                                        current_skills.add(skill_name.lower())
                            
                            db.session.commit()
                            print(f"   ✅ COMMITTED! Saved Score: {result.get('score')}% for {candidate.name}")
                            
                            success_count += 1
                            break 

                        except Exception as e:
                            if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                                print(f"   ⚠️ Quota Limit! Pausing 10 seconds...")
                                time.sleep(10)
                            else:
                                print(f"   ❌ AI Error: {e}")
                                break 
                
            except Exception as inner_e:
                print(f"CRITICAL ERROR processing {candidate.name}: {inner_e}")
                continue

        return jsonify({'message': f'Ranking Complete! Processed {success_count}/{len(applications)} candidates.'}), 200

    except Exception as e:
        return jsonify({'message': str(e)}), 500

# --- 7. GET APPLICANTS ---
@jobs_bp.route('/job/<int:job_id>/applicants', methods=['GET'])
def get_job_applicants(job_id):
    try:
        # Force fresh query
        db.session.expire_all()
        
        results = db.session.query(Application, Candidate, User)\
            .join(Candidate, Application.candidate_id == Candidate.candidate_id)\
            .join(User, Candidate.user_id == User.user_id)\
            .filter(Application.job_id == job_id)\
            .all()

        applicants_list = []
        for application, candidate, user in results:
            item = {
                'application_id': application.app_id,
                'candidate_id': candidate.candidate_id,
                'userId': user.user_id,
                'name': candidate.name,
                'email': user.email,
                'match_score': application.match_score, 
                'ai_analysis': application.ai_comments, 
                'status': application.status,
                'applied_date': application.applied_date.strftime('%Y-%m-%d'),
                'skills': [s.skill_name for s in candidate.skills]
            }
            applicants_list.append(item)
            print(f"FETCH: AppID={application.app_id} Name={candidate.name} Score={application.match_score}")

        applicants_list.sort(key=lambda x: x['match_score'], reverse=True)

        return jsonify(applicants_list), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# --- 8. APPLY (WITH AUTO-RANK STRICT) ---
@jobs_bp.route('/apply', methods=['POST'])
def apply_job():
    try:
        data = request.get_json()
        job_id = data.get('jobId')
        candidate = Candidate.query.filter_by(user_id=data.get('userId')).first()
        if not candidate: return jsonify({'message': 'Complete profile first'}), 404
        
        existing = Application.query.filter_by(job_id=job_id, candidate_id=candidate.candidate_id).first()
        if existing: return jsonify({'message': 'Already applied!'}), 400
        
        # 1. Create Application with default "Pending" status
        new_app = Application(
            job_id=job_id, 
            candidate_id=candidate.candidate_id, 
            status='Applied',
            match_score=0,
            ai_comments="Analysis Pending..." 
        )
        db.session.add(new_app)
        db.session.commit()

        return jsonify({'message': 'Applied successfully! Application sent to employer.'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500