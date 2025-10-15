from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from app.models.user import User

bp = Blueprint('debug', __name__, url_prefix='/api/debug')

@bp.route('/token-test', methods=['GET'])
@jwt_required()
def test_token():
    """Test if JWT token works"""
    try:
        user_id = get_jwt_identity()
        jwt_data = get_jwt()
        user = User.query.get(user_id)
        
        return jsonify({
            'message': 'Token is valid!',
            'user_id': user_id,
            'username': user.username if user else 'User not found',
            'jwt_data': jwt_data
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500