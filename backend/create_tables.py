"""
Script to create all database tables.
Run this on Render to create tables automatically.

Usage:
    python -m backend.create_tables
"""
from backend.database import engine, Base
# Import all models to ensure they're registered with Base
from backend.models import User, MenuItem, Order, OrderItem

def create_tables():
    """Create all database tables."""
    try:
        print("=" * 50)
        print("Creating database tables...")
        print("=" * 50)
        
        # Create all tables defined in models
        Base.metadata.create_all(bind=engine)
        
        print("\n✓ All tables created successfully!")
        print("\nCreated tables:")
        print("  ✓ users")
        print("  ✓ menu_items")
        print("  ✓ orders")
        print("  ✓ order_items")
        print("\n" + "=" * 50)
        print("Next step: Run 'python -m backend.seed_data' to add admin user and menu items")
        print("=" * 50)
        
    except Exception as e:
        print(f"\n✗ Error creating tables: {e}")
        print("\nCheck:")
        print("  1. DATABASE_URL is set correctly")
        print("  2. Database service is running")
        print("  3. Database connection is working")
        raise


if __name__ == "__main__":
    create_tables()
