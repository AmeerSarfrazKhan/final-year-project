from flask import Blueprint, request, jsonify
from ..models import ContactMessage
from ..extensions import db
from datetime import datetime

contact_bp = Blueprint('contact_bp', __name__)

@contact_bp.route('/contact', methods=['POST'])
def submit_contact():
    try:
        data = request.json
        name = data.get('name')
        email = data.get('email')
        message = data.get('message')

        if not all([name, email, message]):
            return jsonify({'message': 'All fields are required'}), 400

        new_message = ContactMessage(
            name=name,
            email=email,
            message=message
        )

        db.session.add(new_message)
        db.session.commit()

        return jsonify({'message': 'Message sent successfully! We will get back to you soon.'}), 201

    except Exception as e:
        return jsonify({'message': f'Error sending message: {str(e)}'}), 500

@contact_bp.route('/contact/all', methods=['GET'])
def get_all_messages():
    try:
        messages = ContactMessage.query.order_by(ContactMessage.submitted_at.desc()).all()
        result = []
        for m in messages:
            result.append({
                'id': m.message_id,
                'name': m.name,
                'email': m.email,
                'message': m.message,
                'created_at': m.submitted_at.isoformat()
            })
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': f'Error fetching messages: {str(e)}'}), 500
