from app import app, db, User, bcrypt  # <--- Import bcrypt from app

def seed_admin():
    with app.app_context():
        # 1. Check if Admin already exists
        existing_admin = User.query.filter_by(email='admin@resumextract.com').first()
        
        if existing_admin:
            print("⚠️  Admin user already exists!")
            return

        # 2. Create the Admin User object
        # IMPORTANT: We use bcrypt here so the password works with your login system
        hashed_pw = bcrypt.generate_password_hash("Admin1234!").decode('utf-8')

        admin_user = User(
            username="Super Admin",
            email="admin@resumextract.com",
            password=hashed_pw,  # Uses the correct hash
            # REMOVED phone_number because your database does not have it
            user_type="Admin", 
            status="Active"
        )

        # 3. Add to Database
        try:
            db.session.add(admin_user)
            db.session.commit()
            print("✅ Admin user created successfully!")
            print("   Email: admin@resumextractt.com")
            print("   Pass:  Admin123!")
        except Exception as e:
            db.session.rollback()
            print(f"❌ Error creating admin: {e}")

if __name__ == "__main__":
    seed_admin()