from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from app.models.user import User

bp = Blueprint('users', __name__, url_prefix='/api/users')

@bp.route('/', methods=['GET'])
@jwt_required()
def get_all_users():
    """Get all users except current user"""
    try:
        current_user_id = int(get_jwt_identity())  # Convert string to int
        users = User.query.filter(User.id != current_user_id).all()
        
        return jsonify({
            'users': [user.to_dict() for user in users]
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user(user_id):
    """Get specific user by ID"""
    try:
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({'user': user.to_dict()}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/online', methods=['GET'])
@jwt_required()
def get_online_users():
    """Get all online users"""
    try:
        current_user_id = get_jwt_identity()
        users = User.query.filter(
            User.id != current_user_id,
            User.is_online == True
        ).all()
        
        return jsonify({
            'users': [user.to_dict() for user in users]
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.errorhandler(422)
def handle_unprocessable_entity(e):
    """Handle JWT decode errors"""
    print(f"422 Error: {str(e)}")  # Debug print
    return jsonify({'error': 'Invalid or expired token'}), 422

@bp.errorhandler(401)
def handle_unauthorized(e):
    """Handle missing token errors"""
    print(f"401 Error: {str(e)}")  # Debug print
    return jsonify({'error': 'Missing or invalid authentication token'}), 401