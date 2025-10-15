from app import create_app, db
from app.models.user import User

app = create_app()

with app.app_context():
    test_users = [
        {'username': 'nidhi', 'email': 'nidhi@test.com', 'password': 'test123', 'language': 'Malayalam'},
        {'username': 'ravi', 'email': 'ravi@test.com', 'password': 'test123', 'language': 'Tamil'},
        {'username': 'priya', 'email': 'priya@test.com', 'password': 'test123', 'language': 'Hindi'},
    ]
    
    for user_data in test_users:
        existing = User.query.filter_by(username=user_data['username']).first()
        if not existing:
            user = User(
                username=user_data['username'],
                email=user_data['email'],
                preferred_language=user_data['language']
            )
            user.set_password(user_data['password'])
            db.session.add(user)
            print(f"Added: {user_data['username']}")
        else:
            print(f"Already exists: {user_data['username']}")
    
    db.session.commit()
    print("\nDone! Total users:", User.query.count())