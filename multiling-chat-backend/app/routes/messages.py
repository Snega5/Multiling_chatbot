from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_, and_
from app import db
from app.models.user import User
from app.models.message import Message
from app.utils.translator import translate_text

bp = Blueprint('messages', __name__, url_prefix='/api/messages')

@bp.route('/send', methods=['POST'])
@jwt_required()
def send_message():
    """Send a new message"""
    try:
        sender_id = get_jwt_identity()
        data = request.get_json()
        
        # Validate input
        if not data.get('receiver_id') or not data.get('text'):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Get sender and receiver
        sender = User.query.get(sender_id)
        receiver = User.query.get(data['receiver_id'])
        
        if not sender or not receiver:
            return jsonify({'error': 'User not found'}), 404
        
        # Translate message
        original_text = data['text']
        translated_text = translate_text(
            original_text,
            sender.preferred_language,
            receiver.preferred_language
        )
        
        # Create message
        message = Message(
            sender_id=sender_id,
            receiver_id=data['receiver_id'],
            original_text=original_text,
            translated_text=translated_text,
            sender_language=sender.preferred_language,
            receiver_language=receiver.preferred_language
        )
        
        db.session.add(message)
        db.session.commit()
        
        return jsonify({
            'message': 'Message sent successfully',
            'data': message.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/conversation/<int:user_id>', methods=['GET'])
@jwt_required()
def get_conversation(user_id):
    """Get conversation between current user and another user"""
    try:
        current_user_id = get_jwt_identity()
        
        # Get all messages between the two users
        messages = Message.query.filter(
            or_(
                and_(Message.sender_id == current_user_id, Message.receiver_id == user_id),
                and_(Message.sender_id == user_id, Message.receiver_id == current_user_id)
            )
        ).order_by(Message.created_at.asc()).all()
        
        # Mark messages as read
        for message in messages:
            if message.receiver_id == current_user_id and not message.is_read:
                message.is_read = True
        
        db.session.commit()
        
        return jsonify({
            'messages': [message.to_dict() for message in messages]
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/unread', methods=['GET'])
@jwt_required()
def get_unread_messages():
    """Get all unread messages for current user"""
    try:
        user_id = get_jwt_identity()
        
        messages = Message.query.filter_by(
            receiver_id=user_id,
            is_read=False
        ).order_by(Message.created_at.desc()).all()
        
        return jsonify({
            'messages': [message.to_dict() for message in messages],
            'count': len(messages)
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:message_id>/read', methods=['PUT'])
@jwt_required()
def mark_as_read(message_id):
    """Mark a message as read"""
    try:
        user_id = get_jwt_identity()
        message = Message.query.get(message_id)
        
        if not message:
            return jsonify({'error': 'Message not found'}), 404
        
        if message.receiver_id != user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        message.is_read = True
        db.session.commit()
        
        return jsonify({'message': 'Message marked as read'}), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500