from flask import Blueprint, request, jsonify, current_app
from ..models import Candidate, Education, Experience, Skill, Resume, Application, Job, User
from ..extensions import db, groq_client
from ..utils import allowed_file, validate_phone, validate_cnic, validate_date, extract_text_from_file
import os
from datetime import datetime
import json
from werkzeug.utils import secure_filename

# --- HELPER: AI PARSING LOGIC ---
def parse_resume_text_with_ai(resume_text):
    """Uses Groq to parse resume text into JSON."""
    if not resume_text: return None
    
    # Limit text to 6000 chars
    resume_text = resume_text[:6000]

    system_prompt = """
    You are an expert Resume Parser. 
    Extract the following fields from the resume text provided.
    Return ONLY valid JSON. Do not add markdown or conversational text.
    
    Required JSON Structure:
    {
        "fullName": "Name found",
        "email": "Email found",
        "phone": "Phone found",
        "skills": ["Skill1", "Skill2"],
        "experience": [{"title": "Job Title", "company": "Company", "startDate": "YYYY-MM", "endDate": "YYYY-MM or Present"}],
        "education": [{"degree": "Degree", "institution": "University", "startDate": "YYYY-MM", "endDate": "YYYY-MM"}],
        "summary": "Short professional summary",
        "location": "City, Country"
    }
    """

    if not groq_client:
        print("Groq Client not available.")
        return None

    try:
        completion = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"RESUME TEXT:\n{resume_text}"}
            ],
            temperature=0.1, 
            response_format={"type": "json_object"} 
        )
        response_content = completion.choices[0].message.content
        return json.loads(response_content)
    except Exception as e:
        print(f"AI Parsing Error: {e}")
        return None

def update_candidate_profile_from_ai(user_id, data):
    """Updates the Candidate profile (Skills, Edu, Exp) from AI data."""
    try:
        candidate = Candidate.query.filter_by(user_id=user_id).first()
        if not candidate: return

        # 1. Update Personal Info (Only if empty? Or overwrite? Let's overwrite basic fields if present)
        if data.get('fullName'): candidate.name = data['fullName']
        if data.get('phone'): candidate.contact = data['phone']
        if data.get('location'): candidate.location = data['location']
        
        # 2. Update Skills (Replace Strategy)
        if 'skills' in data and isinstance(data['skills'], list):
            # Remove old skills
            Skill.query.filter_by(candidate_id=candidate.candidate_id).delete()
            # Add new skills
            for skill_name in data['skills']:
                if skill_name:
                    db.session.add(Skill(candidate_id=candidate.candidate_id, skill_name=skill_name.strip()))

        # 3. Update Education (Append or Replace? Let's Replace to be clean)
        if 'education' in data and isinstance(data['education'], list):
            Education.query.filter_by(candidate_id=candidate.candidate_id).delete()
            for edu in data['education']:
                db.session.add(Education(
                    candidate_id=candidate.candidate_id,
                    degree=edu.get('degree', 'Unknown'),
                    institution=edu.get('institution', 'Unknown'),
                    start_date=edu.get('startDate', ''),
                    end_date=edu.get('endDate', '')
                ))

        # 4. Update Experience (Replace)
        if 'experience' in data and isinstance(data['experience'], list):
            Experience.query.filter_by(candidate_id=candidate.candidate_id).delete()
            for exp in data['experience']:
                db.session.add(Experience(
                    candidate_id=candidate.candidate_id,
                    title=exp.get('title', 'Unknown'),
                    company=exp.get('company', 'Unknown'),
                    start_date=exp.get('startDate', ''),
                    end_date=exp.get('endDate', '')
                ))

        db.session.commit()
        print(f"Candidate {candidate.candidate_id} profile updated from AI.")

    except Exception as e:
        db.session.rollback()
        print(f"DB Update Error: {e}")



candidate_bp = Blueprint('candidate', __name__)

# --- 1. PERSONAL INFO ---
@candidate_bp.route('/candidate/personal', methods=['POST'])
def update_personal_info():
    try:
        data = request.get_json()
        user_id = data.get('userId')
        
        # Validation
        required = ['fullName', 'location', 'phone', 'gender', 'cnic', 'date_of_birth']
        for field in required:
            if not data.get(field) or str(data.get(field)).strip() == "":
                return jsonify({'message': f'Add a {field.replace("_", " ")}.'}), 400

        if not validate_phone(data.get('phone')):
            return jsonify({'message': 'Invalid phone format. Use +92XXXXXXXXXX.'}), 400
        if not validate_cnic(data.get('cnic')):
            return jsonify({'message': 'Invalid CNIC format. Use XXXXX-XXXXXXX-X.'}), 400
        if not validate_date(data.get('date_of_birth')):
            return jsonify({'message': 'Invalid date format. Use YYYY-MM-DD.'}), 400

        # Database Logic
        candidate = Candidate.query.filter_by(user_id=user_id).first()
        if not candidate:
            user = User.query.get(user_id)
            if not user:
                return jsonify({'message': 'User not found.'}), 404
            candidate = Candidate(user_id=user_id, name=user.username)
            db.session.add(candidate)

        candidate.name = data['fullName']
        candidate.location = data['location']
        candidate.contact = data['phone']
        candidate.gender = data['gender']
        candidate.cnic = data['cnic']
        candidate.dob = data['date_of_birth']
        
        db.session.commit()
        return jsonify({'message': 'Personal details saved successfully!'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

# --- 2. UPLOAD RESUME (FILE SAVE) ---
@candidate_bp.route('/candidate/upload-resume', methods=['POST'])
def upload_resume():
    try:
        if 'resume' not in request.files:
            return jsonify({'message': 'No file part'}), 400
        
        file = request.files['resume']
        user_id = request.form.get('userId')

        if file.filename == '':
            return jsonify({'message': 'No selected file'}), 400

        if not (file and allowed_file(file.filename)):
            return jsonify({'message': 'Only PDF files are allowed.'}), 400

        # Check File Size (Max 5MB)
        file.seek(0, os.SEEK_END)
        size = file.tell()
        file.seek(0)
        if size > 5 * 1024 * 1024: 
            return jsonify({'message': 'File is too large (Max 5MB).'}), 400

        candidate = Candidate.query.filter_by(user_id=user_id).first()
        if not candidate:
            return jsonify({'message': 'Candidate profile not found'}), 404

        # Save File
        timestamp = int(datetime.utcnow().timestamp())
        filename = secure_filename(f"resume_{candidate.candidate_id}_{timestamp}.pdf")
        file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)

        # Update DB Record
        existing_resume = Resume.query.filter_by(candidate_id=candidate.candidate_id).first()
        if existing_resume:
            # Delete old file to save space
            old_path = os.path.join(current_app.config['UPLOAD_FOLDER'], os.path.basename(existing_resume.file_path))
            if os.path.exists(old_path):
                os.remove(old_path)
            existing_resume.file_path = filename
            existing_resume.uploaded_at = datetime.utcnow()
        else:
            new_resume = Resume(candidate_id=candidate.candidate_id, file_path=filename)
            db.session.add(new_resume)

        db.session.commit()

        # Note: AI parsing removed as per user request. 
        # Uploading a PDF now ONLY saves the file and does not update profile data.

        return jsonify({'message': 'Resume uploaded successfully!'}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f"Upload failed: {str(e)}"}), 500

# --- 3. EDUCATION CRUD ---
@candidate_bp.route('/candidate/education', methods=['POST'])
def add_edu():
    try:
        data = request.get_json()
        user_id = data.get('userId')
        
        required = ['degree', 'institution', 'startDate', 'endDate']
        for field in required:
            if not data.get(field):
                return jsonify({'message': f'Add a {field.replace("S", " s").replace("E", " e")}.'}), 400

        candidate = Candidate.query.filter_by(user_id=user_id).first()
        
        existing = Education.query.filter_by(
            candidate_id=candidate.candidate_id,
            degree=data['degree'],
            institution=data['institution']
        ).first()
        
        if existing:
            return jsonify({'message': 'This education entry already exists.'}), 400

        new_edu = Education(
            candidate_id=candidate.candidate_id,
            degree=data['degree'],
            institution=data['institution'],
            start_date=data['startDate'],
            end_date=data['endDate']
        )
        db.session.add(new_edu)
        db.session.commit()
        return jsonify({'message': 'Education added!', 'id': new_edu.edu_id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@candidate_bp.route('/candidate/education/<int:id>', methods=['DELETE'])
def delete_education_entry(id):
    try:
        record = Education.query.get(id)
        if record:
            db.session.delete(record)
            db.session.commit()
            return jsonify({'message': 'Education deleted'}), 200
        return jsonify({'message': 'Record not found'}), 404
    except Exception as e: return jsonify({'message': str(e)}), 500

# --- 4. EXPERIENCE CRUD ---
@candidate_bp.route('/candidate/experience', methods=['POST'])
def add_exp():
    try:
        data = request.get_json()
        user_id = data.get('userId')
        
        required = ['title', 'company', 'startDate', 'endDate']
        for field in required:
            if not data.get(field):
                return jsonify({'message': f'Add a {field.replace("S", " s").replace("E", " e")}.'}), 400
        
        candidate = Candidate.query.filter_by(user_id=user_id).first()

        existing = Experience.query.filter_by(
            candidate_id=candidate.candidate_id,
            title=data['title'],
            company=data['company']
        ).first()

        if existing:
            return jsonify({'message': 'This experience entry already exists.'}), 400

        new_exp = Experience(
            candidate_id=candidate.candidate_id,
            title=data['title'],
            company=data['company'],
            start_date=data['startDate'],
            end_date=data['endDate']
        )
        db.session.add(new_exp)
        db.session.commit()
        return jsonify({'message': 'Experience added!', 'id': new_exp.exp_id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@candidate_bp.route('/candidate/experience/<int:id>', methods=['DELETE'])
def delete_experience_entry(id):
    try:
        record = Experience.query.get(id)
        if record:
            db.session.delete(record)
            db.session.commit()
            return jsonify({'message': 'Experience deleted'}), 200
        return jsonify({'message': 'Record not found'}), 404
    except Exception as e: return jsonify({'message': str(e)}), 500

# --- 5. SKILLS CRUD ---
@candidate_bp.route('/candidate/skills', methods=['POST'])
def save_skills():
    try:
        data = request.get_json()
        user_id = data.get('userId')
        new_skills = data.get('skills', [])

        if not new_skills or not new_skills[0].strip():
            return jsonify({'message': 'Add a skill.'}), 400

        candidate = Candidate.query.filter_by(user_id=user_id).first()
        if not candidate:
            return jsonify({'message': 'Profile not found.'}), 404

        skill_to_add = new_skills[0].strip()
        existing_skill = Skill.query.filter_by(
            candidate_id=candidate.candidate_id, 
            skill_name=skill_to_add
        ).first()
        
        if existing_skill:
            return jsonify({'message': f'Skill "{skill_to_add}" is already in your profile.'}), 400

        db.session.add(Skill(candidate_id=candidate.candidate_id, skill_name=skill_to_add))
        db.session.commit()
        
        return jsonify({'message': 'Skill added successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@candidate_bp.route('/candidate/skill', methods=['DELETE'])
def delete_candidate_skill():
    try:
        data = request.get_json()
        candidate = Candidate.query.filter_by(user_id=data.get('userId')).first()
        if not candidate: return jsonify({'message': 'Profile not found'}), 404
        
        skill = Skill.query.filter_by(candidate_id=candidate.candidate_id, skill_name=data.get('skill_name')).first()
        if skill:
            db.session.delete(skill)
            db.session.commit()
            return jsonify({'message': 'Skill deleted'}), 200
        return jsonify({'message': 'Skill not found'}), 404
    except Exception as e: return jsonify({'message': str(e)}), 500

# --- 6. GET PROFILE (VIEW) ---
@candidate_bp.route('/candidate/profile/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    try:
        candidate = Candidate.query.filter_by(user_id=user_id).first()
        if not candidate:
            user = User.query.get(user_id)
            if not user: return jsonify({'message': 'User not found'}), 404
            candidate = Candidate(user_id=user_id, name=user.username)
            db.session.add(candidate)
            db.session.commit()
        
        # --- Fetch Resume Info ---
        resume_record = Resume.query.filter_by(candidate_id=candidate.candidate_id).first()
        resume_file = resume_record.file_path if resume_record else None
        
        return jsonify({
            'personal': {
                'fullName': candidate.name or "", 
                'location': candidate.location or "", 
                'contact': candidate.contact or "",
                'gender': candidate.gender or "Male", 
                'cnic': candidate.cnic or "", 
                'date_of_birth': candidate.dob or ""
            },
            'resume': resume_file, 
            'skills': [s.skill_name for s in candidate.skills],
            'education': [{'id': e.edu_id, 'degree': e.degree, 'institution': e.institution, 'startDate': e.start_date, 'endDate': e.end_date} for e in candidate.education],
            'experience': [{'id': e.exp_id, 'title': e.title, 'company': e.company, 'startDate': e.start_date, 'endDate': e.end_date} for e in candidate.experience]
        }), 200
    except Exception as e: return jsonify({'message': str(e)}), 500

# --- 7. GET APPLICATIONS ---
@candidate_bp.route('/candidate/applications/<int:user_id>', methods=['GET'])
def get_candidate_applications(user_id):
    try:
        candidate = Candidate.query.filter_by(user_id=user_id).first()
        if not candidate: return jsonify([]), 200
        apps = Application.query.filter_by(candidate_id=candidate.candidate_id).all()
        return jsonify([{
            'app_id': a.app_id, 
            'job_title': a.job_ref.title, 
            'company_name': a.job_ref.employer.company_name, 
            'applied_date': a.applied_date.strftime('%Y-%m-%d'), 
            'status': a.status
        } for a in apps]), 200
    except Exception as e: return jsonify({'message': str(e)}), 500

# --- 8. RESUME PARSING (AI - GROQ) ---
@candidate_bp.route('/resume/parse', methods=['POST'])
def parse_resume():
    if 'resume' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    
    file = request.files['resume']
    if file.filename == '':
        return jsonify({"error": "No file selected"}), 400

    try:
        # 1. Extract Text
        resume_text = extract_text_from_file(file)
        if not resume_text or not resume_text.strip():
             return jsonify({"error": "Could not extract text. Please ensure the PDF is text-based."}), 400

        # Limit text to 6000 chars
        resume_text = resume_text[:6000]

        # 3. Call AI Service (Reusable Function)
        parsed_data = parse_resume_text_with_ai(resume_text)
        
        if parsed_data:
            return jsonify(parsed_data), 200
        else:
             return jsonify({"error": "Failed to parse resume data."}), 500

    except Exception as e:
        print(f"Parsing Error: {str(e)}")
        return jsonify({"error": f"Failed to parse resume: {str(e)}"}), 500