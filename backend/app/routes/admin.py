from flask import Blueprint, jsonify
from ..models import Candidate, Employer, Job, Application, User
from ..extensions import db

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/admin/stats', methods=['GET'])
def get_admin_stats():
    try:
        total_candidates = Candidate.query.count()
        total_employers = Employer.query.count()
        total_jobs = Job.query.count()
        total_applications = Application.query.count()
        
        return jsonify({
            'candidates': total_candidates,
            'employers': total_employers,
            'jobs': total_jobs,
            'applications': total_applications
        }), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@admin_bp.route('/admin/users', methods=['GET'])
def get_all_users():
    try:
        users = User.query.all()
        user_list = []
        
        for u in users:
            display_name = u.username
            if u.user_type == 'Employer':
                emp = Employer.query.filter_by(user_id=u.user_id).first()
                if emp and emp.company_name:
                    display_name = f"{u.username} ({emp.company_name})"
            
            user_list.append({
                'id': u.user_id,
                'name': display_name,
                'email': u.email,
                'role': u.user_type,
                'status': u.status
            })
            
        return jsonify(user_list), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@admin_bp.route('/admin/user/<int:user_id>/block', methods=['PUT'])
def block_user(user_id):
    try:
        user = User.query.get(user_id)
        if not user: return jsonify({'message': 'User not found'}), 404
        
        user.status = 'Blocked'
        db.session.commit()
        return jsonify({'message': 'User blocked successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@admin_bp.route('/admin/user/<int:user_id>/restore', methods=['PUT'])
def restore_user(user_id):
    try:
        user = User.query.get(user_id)
        if not user: return jsonify({'message': 'User not found'}), 404
        
        user.status = 'Active'
        db.session.commit()
        return jsonify({'message': 'User restored successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@admin_bp.route('/admin/user/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404
            
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({'message': 'User deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@admin_bp.route('/admin/jobs', methods=['GET'])
def get_all_jobs():
    try:
        jobs = Job.query.all()
        job_list = []
        
        for j in jobs:
            job_list.append({
                'id': j.job_id,
                'title': j.title,
                'company': j.employer.company_name if j.employer else "Unknown",
                'employer_name': f"{j.employer.first_name} {j.employer.last_name}" if j.employer else "Unknown",
                'location': j.location,
                'type': j.type,
                'status': j.status,
                'posted_at': None # Job model doesn't have posted_at yet
            })
            
        return jsonify(job_list), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@admin_bp.route('/admin/job/<int:job_id>', methods=['DELETE'])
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
