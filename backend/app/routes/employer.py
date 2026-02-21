from flask import Blueprint, request, jsonify
from ..models import Employer, Job, User
from ..extensions import db
from ..utils import validate_url, validate_phone

employer_bp = Blueprint('employer', __name__)

@employer_bp.route('/employer/profile/<int:user_id>', methods=['GET'])
def get_employer_profile(user_id):
    try:
        employer = Employer.query.filter_by(user_id=user_id).first()
        if not employer:
            return jsonify({'message': 'Profile not found'}), 404

        return jsonify({
            'companyName': employer.company_name or "",
            'firstName': employer.first_name or "",
            'lastName': employer.last_name or "",
            'website': employer.website or "",
            'location': employer.location or "",
            'contactNumber': employer.contact_number or ""
        }), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@employer_bp.route('/employer/profile', methods=['POST'])
def update_employer_profile():
    try:
        data = request.get_json()
        user_id = data.get('userId')
        website = data.get('website', '')
        
        required_fields = {
            'companyName': 'company name',
            'firstName': 'first name',
            'lastName': 'last name',
            'location': 'location',
            'contactNumber': 'contact number',
            'website': 'website URL'
        }
        
        for key, display_name in required_fields.items():
            if not data.get(key) or str(data.get(key)).strip() == "":
                return jsonify({'message': f'Add a {display_name}.'}), 400

        if website and not validate_url(website):
            return jsonify({'message': 'Invalid website URL format (e.g., https://google.com).'}), 400

        employer = Employer.query.filter_by(user_id=user_id).first()
        if not employer:
            employer = Employer(user_id=user_id)
            db.session.add(employer)

        employer.company_name = data['companyName']
        employer.location = data['location']
        employer.first_name = data['firstName']
        employer.last_name = data['lastName']
        employer.contact_number = data['contactNumber']
        employer.website = website

        db.session.commit()
        return jsonify({'message': 'Employer profile updated successfully!'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@employer_bp.route('/employer/jobs/<int:user_id>', methods=['GET'])
def get_employer_jobs(user_id):
    try:
        employer = Employer.query.filter_by(user_id=user_id).first()
        if not employer:
            return jsonify([]), 200

        employer_jobs = Job.query.filter_by(employer_id=employer.employer_id).all()
        return jsonify([{
            'id': j.job_id,
            'title': j.title,
            'location': j.location,
            'salary': j.salary,
            'type': j.type,
            'status': j.status,
            'description': j.description,
            'skills': j.required_skills
        } for j in employer_jobs]), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500
