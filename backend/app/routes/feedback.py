from flask import Blueprint, request, jsonify
from ..models import WebsiteFeedback, User
from ..extensions import db
from datetime import datetime

feedback_bp = Blueprint('feedback_bp', __name__)

# --- Submit Feedback ---
@feedback_bp.route('/feedback', methods=['POST'])
def submit_feedback():
    try:
        data = request.json
        user_id = data.get('user_id')
        rating = data.get('rating')
        category = data.get('category')
        comment = data.get('comment')

        if not all([user_id, rating, category, comment]):
            return jsonify({'message': 'All fields are required'}), 400

        new_feedback = WebsiteFeedback(
            user_id=user_id,
            rating=rating,
            category=category,
            comment=comment
        )

        db.session.add(new_feedback)
        db.session.commit()

        return jsonify({'message': 'Feedback submitted successfully'}), 201

    except Exception as e:
        return jsonify({'message': f'Error submitting feedback: {str(e)}'}), 500

# --- Get My Feedback ---
@feedback_bp.route('/feedback/my/<int:user_id>', methods=['GET'])
def get_my_feedback(user_id):
    try:
        # Get all feedback by this user, ordered by newest first
        feedbacks = WebsiteFeedback.query.filter_by(user_id=user_id).order_by(WebsiteFeedback.created_at.desc()).all()
        
        result = []
        for f in feedbacks:
            result.append({
                'feedback_id': f.feedback_id,
                'rating': f.rating,
                'category': f.category,
                'comment': f.comment,
                'created_at': f.created_at.isoformat()
            })

        return jsonify(result), 200

    except Exception as e:
        return jsonify({'message': f'Error fetching feedback: {str(e)}'}), 500

# --- Admin: Get All Feedback ---
@feedback_bp.route('/feedback/all', methods=['GET'])
def get_all_feedback():
    try:
        feedbacks = WebsiteFeedback.query.order_by(WebsiteFeedback.created_at.desc()).all()
        
        result = []
        for f in feedbacks:
            user = User.query.get(f.user_id)
            user_email = user.email if user else "Unknown"
            
            result.append({
                'feedback_id': f.feedback_id,
                'user_email': user_email,
                'rating': f.rating,
                'category': f.category,
                'comment': f.comment,
                'created_at': f.created_at.isoformat()
            })

        return jsonify(result), 200

    except Exception as e:
        return jsonify({'message': f'Error fetching all feedback: {str(e)}'}), 500
