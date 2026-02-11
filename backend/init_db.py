"""
Complete database initialization script.
Creates tables AND seeds initial data.

Run this once on Render to set up everything:
    python -m backend.init_db
"""
from backend.create_tables import create_tables
from backend.seed_data import seed_database

def init_database():
    """Initialize database: create tables and seed data."""
    try:
        print("\n" + "=" * 60)
        print("DATABASE INITIALIZATION")
        print("=" * 60 + "\n")
        
        # Step 1: Create tables
        print("Step 1: Creating database tables...")
        create_tables()
        
        print("\n" + "-" * 60 + "\n")
        
        # Step 2: Seed data
        print("Step 2: Seeding database with initial data...")
        seed_database()
        
        print("\n" + "=" * 60)
        print("✓ DATABASE INITIALIZATION COMPLETE!")
        print("=" * 60)
        print("\nYou can now:")
        print("  - Login as admin: admin@gharkakhana.com / admin123")
        print("  - View menu items on the frontend")
        print("  - Start using the application!")
        print("\n")
        
    except Exception as e:
        print(f"\n✗ Error during initialization: {e}")
        raise


if __name__ == "__main__":
    init_database()
