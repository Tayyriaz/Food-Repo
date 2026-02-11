"""
Quick script to check if admin user exists in database.
Run this in Render Shell to verify admin user.
"""
from backend.database import SessionLocal
from backend.models import User

db = SessionLocal()

try:
    admin = db.query(User).filter(User.email == "admin@gharkakhana.com").first()
    
    if admin:
        print(f"✓ Admin user exists!")
        print(f"  Email: {admin.email}")
        print(f"  Role: {admin.role.value}")
        print(f"  ID: {admin.id}")
    else:
        print("✗ Admin user NOT found!")
        print("  Run: python -m backend.seed_data")
    
    # Count all users
    total_users = db.query(User).count()
    print(f"\nTotal users in database: {total_users}")
    
except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
