from app import create_app, db
from app.models.user import User
from app.models.message import Message

def init_database():
    """Initialize database and create sample data"""
    app = create_app()
    
    with app.app_context():
        # Drop all tables and recreate
        print("Dropping all tables...")
        db.drop_all()
        
        print("Creating all tables...")
        db.create_all()
        
        # Create sample users
        print("Creating sample users...")
        
        users_data = [
            {'username': 'ravi', 'email': 'ravi@example.com', 'password': 'password123', 'language': 'Tamil'},
            {'username': 'priya', 'email': 'priya@example.com', 'password': 'password123', 'language': 'Malayalam'},
            {'username': 'amit', 'email': 'amit@example.com', 'password': 'password123', 'language': 'Hindi'},
            {'username': 'sanjay', 'email': 'sanjay@example.com', 'password': 'password123', 'language': 'Telugu'},
        ]
        
        for user_data in users_data:
            user = User(
                username=user_data['username'],
                email=user_data['email'],
                preferred_language=user_data['language']
            )
            user.set_password(user_data['password'])
            db.session.add(user)
        
        db.session.commit()
        print(f"Created {len(users_data)} sample users")
        
        print("Database initialization complete!")
        print("\nSample credentials:")
        print("Username: ravi, Password: password123 (Tamil)")
        print("Username: priya, Password: password123 (Malayalam)")
        print("Username: amit, Password: password123 (Hindi)")
        print("Username: sanjay, Password: password123 (Telugu)")

if __name__ == '__main__':
    init_database()