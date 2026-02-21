from flask import Blueprint, request, jsonify
from ..models import Message, User
from ..extensions import db, socketio
import datetime

messages_bp = Blueprint('messages', __name__)

@messages_bp.route('/messages/contacts/<int:user_id>', methods=['GET'])
def get_contacts(user_id):
    try:
        sent_to = db.session.query(Message.receiver_id).filter_by(sender_id=user_id)
        received_from = db.session.query(Message.sender_id).filter_by(receiver_id=user_id)
        contact_ids = sent_to.union(received_from).all()
        
        contacts = []
        for (c_id,) in contact_ids:
            u = User.query.get(c_id)
            if u:
                last_msg = Message.query.filter(
                    ((Message.sender_id == user_id) & (Message.receiver_id == c_id)) |
                    ((Message.sender_id == c_id) & (Message.receiver_id == user_id))
                ).order_by(Message.timestamp.desc()).first()
                
                contacts.append({
                    'id': u.user_id,
                    'name': u.username,
                    'lastMessage': last_msg.content if last_msg else ""
                })
        return jsonify(contacts), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@messages_bp.route('/messages/<int:user_id>/<int:contact_id>', methods=['GET'])
def get_chat_history(user_id, contact_id):
    try:
        messages = Message.query.filter(
            ((Message.sender_id == user_id) & (Message.receiver_id == contact_id)) |
            ((Message.sender_id == contact_id) & (Message.receiver_id == user_id))
        ).order_by(Message.timestamp.asc()).all()
        
        chat_data = []
        for m in messages:
            # Logic:
            # 1. If deleted_for_everyone -> Show generic text (or hide completely? usually generic text is better ux)
            # 2. If deleted_by_sender AND user_id == sender_id -> HIDE
            # 3. If deleted_by_receiver AND user_id == receiver_id -> HIDE
            
            if m.deleted_by_sender and str(m.sender_id) == str(user_id):
                continue
            if m.deleted_by_receiver and str(m.receiver_id) == str(user_id):
                continue

            content = m.content
            if m.deleted_for_everyone:
                content = "🚫 This message was deleted."

            chat_data.append({
                'id': m.message_id,
                'senderId': m.sender_id,
                'text': content,
                'timestamp': m.timestamp.strftime('%Y-%m-%d %H:%M'),
                'isDeleted': m.deleted_for_everyone # Frontend can style this differently
            })

        return jsonify(chat_data), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@messages_bp.route('/messages/send', methods=['POST'])
def send_message():
    try:
        data = request.get_json()
        sender_id = data['senderId']
        receiver_id = data['receiverId']
        content = data['content']

        new_msg = Message(
            sender_id=sender_id,
            receiver_id=receiver_id,
            content=content
        )
        db.session.add(new_msg)
        db.session.commit()

        msg_payload = {
            'id': new_msg.message_id,
            'senderId': sender_id,
            'receiverId': receiver_id,
            'text': content,
            'timestamp': new_msg.timestamp.strftime('%Y-%m-%d %H:%M')
        }

        socketio.emit('receive_message', msg_payload, to=str(receiver_id))
        socketio.emit('receive_message', msg_payload, to=str(sender_id))

        return jsonify({'message': 'Message sent successfully'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@messages_bp.route('/messages/<int:message_id>', methods=['DELETE'])
def delete_message(message_id):
    try:
        user_id = request.args.get('userId')
        delete_type = request.args.get('type', 'me') # 'me' or 'everyone'
        
        message = Message.query.get(message_id)
        if not message:
            return jsonify({'message': 'Message not found'}), 404

        # Authorization
        if str(message.sender_id) != str(user_id) and str(message.receiver_id) != str(user_id):
             return jsonify({'message': 'Unauthorized'}), 403

        now = datetime.datetime.utcnow()
        msg_time = message.timestamp
        diff = (now - msg_time).total_seconds() / 60 # minutes

        performed_action = False

        # sender logic
        if str(message.sender_id) == str(user_id):
            if delete_type == 'everyone':
                if diff <= 2.0:
                    message.deleted_for_everyone = True
                    performed_action = True
                else:
                    return jsonify({'message': 'Time limit exceeded for Delete for Everyone'}), 400
            else:
                # delete for me
                message.deleted_by_sender = True
                performed_action = True
        
        # receiver logic (only delete for me makes sense typically)
        elif str(message.receiver_id) == str(user_id):
             message.deleted_by_receiver = True
             performed_action = True

        if performed_action:
            db.session.commit()
            
            # Notify for real-time update
            payload = {'id': message_id, 'isDeleted': message.deleted_for_everyone}
            
            # If deleted for everyone, we broadcast the change
            if message.deleted_for_everyone:
                 socketio.emit('message_updated', payload, to=str(message.receiver_id))
                 socketio.emit('message_updated', payload, to=str(message.sender_id))
            else:
                # If deleted only for me, usually just the requester needs to know (which they do by the 200 OK)
                # But we can emit to requester just in case
                pass 

            return jsonify({'message': 'Message deleted'}), 200
        
        return jsonify({'message': 'No action performed'}), 400

    except Exception as e:
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@messages_bp.route('/messages/unread/<int:user_id>', methods=['GET'])
def get_unread_count(user_id):
    try:
        count = Message.query.filter_by(receiver_id=user_id, is_read=False).count()
        return jsonify({'count': count}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@messages_bp.route('/messages/mark-read', methods=['POST'])
def mark_messages_read():
    try:
        data = request.get_json()
        sender_id = data.get('contactId') 
        receiver_id = data.get('userId')  
        
        Message.query.filter_by(sender_id=sender_id, receiver_id=receiver_id, is_read=False).update({'is_read': True})
        db.session.commit()
        return jsonify({'message': 'Messages marked as read'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500
