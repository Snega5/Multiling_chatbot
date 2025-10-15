from flask import Blueprint, request
from flask_socketio import emit, join_room, leave_room
from flask_jwt_extended import decode_token
from app import socketio, db
from app.models.user import User
from app.models.message import Message
from app.utils.translator import translate_text

bp = Blueprint('chat', __name__)

# Store active connections
active_users = {}

@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    print('Client connected')

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('Client disconnected')
    # Update user status to offline
    for user_id, sid in list(active_users.items()):
        if sid == request.sid:
            user = User.query.get(user_id)
            if user:
                user.is_online = False
                db.session.commit()
            del active_users[user_id]
            break

@socketio.on('authenticate')
def handle_authenticate(data):
    """Authenticate user via token"""
    try:
        token = data.get('token')
        if not token:
            emit('error', {'message': 'No token provided'})
            return
        
        # Decode JWT token
        decoded = decode_token(token)
        user_id = decoded['sub']
        
        # Update user status
        user = User.query.get(user_id)
        if user:
            user.is_online = True
            db.session.commit()
            active_users[user_id] = request.sid
            
            # Join personal room
            join_room(f'user_{user_id}')
            
            emit('authenticated', {'user': user.to_dict()})
            
            # Broadcast online status to all users
            socketio.emit('user_online', {'user_id': user_id, 'username': user.username})
    
    except Exception as e:
        emit('error', {'message': str(e)})

@socketio.on('send_message')
def handle_send_message(data):
    """Handle real-time message sending"""
    try:
        sender_id = data.get('sender_id')
        receiver_id = data.get('receiver_id')
        text = data.get('text')
        
        # Get users
        sender = User.query.get(sender_id)
        receiver = User.query.get(receiver_id)
        
        if not sender or not receiver:
            emit('error', {'message': 'User not found'})
            return
        
        # Translate message
        translated_text = translate_text(
            text,
            sender.preferred_language,
            receiver.preferred_language
        )
        
        # Save message to database
        message = Message(
            sender_id=sender_id,
            receiver_id=receiver_id,
            original_text=text,
            translated_text=translated_text,
            sender_language=sender.preferred_language,
            receiver_language=receiver.preferred_language
        )
        
        db.session.add(message)
        db.session.commit()
        
        message_dict = message.to_dict()
        
        # Emit to sender (confirmation)
        emit('message_sent', message_dict)
        
        # Emit to receiver (if online)
        if receiver_id in active_users:
            socketio.emit('new_message', message_dict, room=f'user_{receiver_id}')
    
    except Exception as e:
        db.session.rollback()
        emit('error', {'message': str(e)})

@socketio.on('typing')
def handle_typing(data):
    """Handle typing indicator"""
    try:
        sender_id = data.get('sender_id')
        receiver_id = data.get('receiver_id')
        is_typing = data.get('is_typing')
        
        # Emit to receiver
        if receiver_id in active_users:
            socketio.emit('user_typing', {
                'user_id': sender_id,
                'is_typing': is_typing
            }, room=f'user_{receiver_id}')
    
    except Exception as e:
        emit('error', {'message': str(e)})

@socketio.on('join_conversation')
def handle_join_conversation(data):
    """Join a conversation room"""
    try:
        user_id = data.get('user_id')
        other_user_id = data.get('other_user_id')
        
        # Create room name (consistent regardless of who initiates)
        room = f'conversation_{min(user_id, other_user_id)}_{max(user_id, other_user_id)}'
        join_room(room)
        
        emit('joined_conversation', {'room': room})
    
    except Exception as e:
        emit('error', {'message': str(e)})

@socketio.on('leave_conversation')
def handle_leave_conversation(data):
    """Leave a conversation room"""
    try:
        user_id = data.get('user_id')
        other_user_id = data.get('other_user_id')
        
        room = f'conversation_{min(user_id, other_user_id)}_{max(user_id, other_user_id)}'
        leave_room(room)
        
        emit('left_conversation', {'room': room})
    
    except Exception as e:
        emit('error', {'message': str(e)})