from flask import Blueprint, request, jsonify
from ..models import User, Candidate, Employer
from ..extensions import db
from ..utils import validate_password_strength
import re
import random

auth_bp = Blueprint('auth', __name__)

# Password Reset Storage (In-memory)
reset_codes = {}

@auth_bp.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()
        email = data.get('email', '').strip()
        password = data.get('password', '')
        full_name = data.get('fullName', '').strip()

        if not full_name: return jsonify({'message': 'Full Name is required'}), 400
        if not email: return jsonify({'message': 'Email address is required'}), 400
        if not password: return jsonify({'message': 'Password is required'}), 400
        
        if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email):
            return jsonify({'message': 'Invalid email format'}), 400

        if not validate_password_strength(password):
            return jsonify({'message': 'Password must be 8+ chars with uppercase, number, and special char.'}), 400

        if User.query.filter_by(email=email).first():
            return jsonify({'message': 'This email address is already registered'}), 409
        
        role = data['role'].title() 
        new_user = User(username=full_name, email=email, user_type=role)
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.flush() 
        
        if role == 'Candidate':
            db.session.add(Candidate(user_id=new_user.user_id, name=full_name))
        
        elif role == 'Employer':
            name_parts = full_name.split(' ', 1) 
            f_name = name_parts[0]
            l_name = name_parts[1] if len(name_parts) > 1 else ''

            db.session.add(Employer(
                user_id=new_user.user_id, 
                company_name="", 
                first_name=f_name,
                last_name=l_name
            ))
            
        db.session.commit()
        return jsonify({'message': 'User created successfully!'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not email: return jsonify({'message': 'Email address is required'}), 400
    if not password: return jsonify({'message': 'Password is required'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'message': 'Invalid email or password'}), 401
    
    # Check if user is blocked
    if user.status == 'Blocked':
        return jsonify({'message': 'Your account has been blocked. Please contact support.'}), 403

    return jsonify({
        'user': {
            'userId': user.user_id, 
            'name': user.username, 
            'email': user.email, 
            'role': user.user_type.lower()
        },
        'token': 'fake-jwt-token'
    }), 200

@auth_bp.route('/auth/forgot-password', methods=['POST'])
def forgot_password():
    try:
        data = request.get_json()
        email = data.get('email')
        
        user = User.query.filter_by(email=email).first()
        if not user:
            return jsonify({'message': 'Email not found'}), 404

        otp = str(random.randint(1000, 9999))
        reset_codes[email] = otp

        print(f"\n==========================================")
        print(f" PASSWORD RESET CODE FOR: {email}")
        print(f" CODE: {otp}")
        print(f"==========================================\n")

        return jsonify({'message': 'Reset code sent! Check server console.'}), 200

    except Exception as e:
        return jsonify({'message': str(e)}), 500

@auth_bp.route('/auth/reset-password-confirm', methods=['POST'])
def reset_password_confirm():
    try:
        data = request.get_json()
        email = data.get('email')
        otp = data.get('otp')
        new_password = data.get('newPassword')

        if not email or reset_codes.get(email) != otp:
            return jsonify({'message': 'Invalid or expired reset code'}), 400

        user = User.query.filter_by(email=email).first()
        if user:
            user.set_password(new_password)
            db.session.commit()
            del reset_codes[email]
            return jsonify({'message': 'Password successfully updated!'}), 200
        
        return jsonify({'message': 'User not found'}), 404

    except Exception as e:
        return jsonify({'message': str(e)}), 500

@auth_bp.route('/delete/<int:user_id>', methods=['DELETE'])
def delete_account(user_id):
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        # Delete user (Cascading deletes should handle related data if models are set up correctly, 
        # but otherwise we'd delete them here manually. For now, assuming cascade or simple user delete).
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({'message': 'Account deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Error deleting account: {str(e)}'}), 500

@auth_bp.route('/auth/change-password', methods=['PUT'])
def change_password():
    try:
        data = request.get_json()
        user_id = data.get('userId')
        current_password = data.get('currentPassword')
        new_password = data.get('newPassword')

        if not all([user_id, current_password, new_password]):
            return jsonify({'message': 'All fields are required'}), 400

        user = User.query.get(user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404

        if not user.check_password(current_password):
            return jsonify({'message': 'Current password is incorrect'}), 401
        
        if not validate_password_strength(new_password):
            return jsonify({'message': 'New password must be 8+ chars with uppercase, number, and special char.'}), 400

        user.set_password(new_password)
        db.session.commit()

        return jsonify({'message': 'Password changed successfully!'}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@auth_bp.route('/auth/change-email', methods=['PUT'])
def change_email():
    try:
        data = request.get_json()
        user_id = data.get('userId')
        current_password = data.get('password') # Frontend sends 'password'
        new_email = data.get('newEmail')

        if not all([user_id, current_password, new_email]):
            return jsonify({'message': 'All fields are required'}), 400

        # Validate Email Format
        if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', new_email):
             return jsonify({'message': 'Invalid email format'}), 400

        # Check if email is already taken
        if User.query.filter_by(email=new_email).first():
            return jsonify({'message': 'This email address is already registered'}), 409

        user = User.query.get(user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404

        # Verify Password
        if not user.check_password(current_password):
            return jsonify({'message': 'Incorrect password'}), 401

        # Update Email
        user.email = new_email
        db.session.commit()

        # Return updated user info so frontend can update state
        return jsonify({
            'message': 'Email updated successfully!',
            'user': {
                'userId': user.user_id,
                'name': user.username,
                'email': user.email, # The new email
                'role': user.user_type.lower()
            }
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500
