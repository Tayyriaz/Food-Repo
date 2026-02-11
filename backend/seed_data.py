"""
Seed script to populate database with initial data.
Run this once to create admin user and sample menu items.
"""
from backend.database import SessionLocal, engine, Base
from backend.models import User, MenuItem, UserRole
from backend.utils import get_password_hash

# Create tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Sample menu items
menu_items = [
    {
        "name": "Daal Chawal",
        "description": "Comforting lentil curry with rice",
        "price": 150.0,
        "category": "Lunch",
        "is_available": "true"
    },
    {
        "name": "Chicken Biryani",
        "description": "Fragrant basmati rice with tender chicken and aromatic spices",
        "price": 250.0,
        "category": "Dinner",
        "is_available": "true"
    },
    {
        "name": "Aloo Paratha",
        "description": "Flaky flatbread stuffed with spiced potatoes, served with yogurt",
        "price": 80.0,
        "category": "Breakfast",
        "is_available": "true"
    },
    {
        "name": "Chicken Karahi",
        "description": "Spicy chicken curry cooked in a wok with tomatoes and green chilies",
        "price": 300.0,
        "category": "Dinner",
        "is_available": "true"
    },
    {
        "name": "Chana Masala",
        "description": "Chickpeas cooked in a rich tomato-based curry",
        "price": 120.0,
        "category": "Lunch",
        "is_available": "true"
    },
    {
        "name": "Beef Nihari",
        "description": "Slow-cooked beef stew with aromatic spices, served with naan",
        "price": 350.0,
        "category": "Dinner",
        "is_available": "true"
    },
    {
        "name": "Chicken Tikka",
        "description": "Marinated chicken pieces grilled to perfection",
        "price": 280.0,
        "category": "Dinner",
        "is_available": "true"
    },
    {
        "name": "Daal Fry",
        "description": "Tempered lentils with onions and spices",
        "price": 100.0,
        "category": "Lunch",
        "is_available": "true"
    },
    {
        "name": "Halwa Puri",
        "description": "Sweet semolina halwa with deep-fried bread, served with chana",
        "price": 150.0,
        "category": "Breakfast",
        "is_available": "true"
    },
    {
        "name": "Chicken Pulao",
        "description": "Aromatic rice cooked with chicken and whole spices",
        "price": 220.0,
        "category": "Lunch",
        "is_available": "true"
    },
    {
        "name": "Samosa",
        "description": "Crispy pastry filled with spiced potatoes and peas",
        "price": 30.0,
        "category": "Snacks",
        "is_available": "true"
    },
    {
        "name": "Pakora",
        "description": "Deep-fried fritters made with vegetables and gram flour",
        "price": 50.0,
        "category": "Snacks",
        "is_available": "true"
    },
    {
        "name": "Chicken Roll",
        "description": "Spiced chicken wrapped in paratha with chutney",
        "price": 120.0,
        "category": "Snacks",
        "is_available": "true"
    },
    {
        "name": "Mutton Karahi",
        "description": "Tender mutton cooked in a wok with tomatoes and spices",
        "price": 400.0,
        "category": "Dinner",
        "is_available": "true"
    },
    {
        "name": "Egg Curry",
        "description": "Hard-boiled eggs in a rich tomato and onion curry",
        "price": 130.0,
        "category": "Lunch",
        "is_available": "true"
    }
]


def seed_database():
    """Seed the database with initial data."""
    try:
        # Create admin user
        admin_email = "admin@gharkakhana.com"
        admin_password = "admin123"
        
        existing_admin = db.query(User).filter(User.email == admin_email).first()
        if not existing_admin:
            admin_user = User(
                email=admin_email,
                hashed_password=get_password_hash(admin_password),
                role=UserRole.ADMIN
            )
            db.add(admin_user)
            print(f"✓ Created admin user: {admin_email} / {admin_password}")
        else:
            print(f"✓ Admin user already exists: {admin_email}")
        
        # Create menu items
        created_count = 0
        for item_data in menu_items:
            existing_item = db.query(MenuItem).filter(MenuItem.name == item_data["name"]).first()
            if not existing_item:
                menu_item = MenuItem(**item_data)
                db.add(menu_item)
                created_count += 1
            else:
                print(f"  Menu item '{item_data['name']}' already exists")
        
        db.commit()
        print(f"✓ Created {created_count} menu items")
        print(f"✓ Total menu items: {len(menu_items)}")
        print("\n✓ Database seeded successfully!")
        
    except Exception as e:
        db.rollback()
        print(f"✗ Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Seeding database...")
    seed_database()
