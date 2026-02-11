"""
Database configuration and session management for Ghar Ka Khana.
Uses SQLAlchemy with PostgreSQL.
"""
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

# Database URL from environment variable
# Render provides DATABASE_URL in format: postgresql://user:password@host:port/dbname
# Convert postgres:// to postgresql:// if needed (for compatibility)
database_url = os.getenv("DATABASE_URL", "postgresql://postgres:tayyab@localhost:5432/gharkakhana")
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql://", 1)
DATABASE_URL = database_url

# Create engine with connection pooling
# Optimized for Render free tier: smaller pool size
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,  # Verify connections before using (important for free tier)
    pool_size=5,  # Reduced for free tier (was 10)
    max_overflow=10,  # Reduced for free tier (was 20)
    pool_recycle=3600,  # Recycle connections after 1 hour (free tier optimization)
    connect_args={
        "connect_timeout": 10,  # Connection timeout
        "keepalives": 1,  # Keep connections alive
        "keepalives_idle": 30,  # Idle time before keepalive
        "keepalives_interval": 10,  # Keepalive interval
        "keepalives_count": 5,  # Keepalive count
    }
)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()


def get_db():
    """
    Dependency function to get database session.
    Yields a session and ensures it's closed after use.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
