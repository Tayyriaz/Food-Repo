"""
Authentication routes for user registration and login.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import os
from backend.database import get_db
from backend.models import User, UserRole
from backend.schemas import UserRegister, UserLogin, Token, UserResponse
from backend.utils import verify_password, get_password_hash, create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])

# Get admin email from environment variable
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@gharkakhana.com").lower()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """
    Register a new user.
    
    Args:
        user_data: User registration data (email, password)
        db: Database session
        
    Returns:
        Created user object
        
    Raises:
        HTTPException: If email already exists
    """
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    
    # Check if email matches admin email from environment variable
    user_email_lower = user_data.email.lower()
    user_role = UserRole.ADMIN if user_email_lower == ADMIN_EMAIL else UserRole.USER
    
    new_user = User(
        email=user_data.email,
        hashed_password=hashed_password,
        role=user_role
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user


@router.post("/login", response_model=Token)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """
    Login user and return JWT token.
    
    Args:
        user_data: User login data (email, password)
        db: Database session
        
    Returns:
        JWT access token and user info
        
    Raises:
        HTTPException: If credentials are invalid
    """
    # Find user by email
    user = db.query(User).filter(User.email == user_data.email).first()
    
    # Check if email matches admin email from environment variable
    user_email_lower = user_data.email.lower()
    is_admin_email = user_email_lower == ADMIN_EMAIL
    
    # If user doesn't exist but email matches admin email, create admin user
    if not user and is_admin_email:
        # Create admin user automatically
        admin_password = os.getenv("ADMIN_PASSWORD", "admin123")
        hashed_password = get_password_hash(admin_password)
        
        # Verify password matches
        if not verify_password(user_data.password, hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )
        
        # Create admin user
        user = User(
            email=user_data.email,
            hashed_password=hashed_password,
            role=UserRole.ADMIN
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"Auto-created admin user: {user_data.email}")
    elif not user:
        print(f"Login attempt failed: User not found - {user_data.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    else:
        # Verify password for existing user
        password_valid = verify_password(user_data.password, user.hashed_password)
        if not password_valid:
            print(f"Login attempt failed: Invalid password for user - {user_data.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )
        
        # If email matches admin email but user role is not admin, update role
        if is_admin_email and user.role != UserRole.ADMIN:
            user.role = UserRole.ADMIN
            db.commit()
            db.refresh(user)
            print(f"Updated user role to admin: {user_data.email}")
    
    print(f"Login successful: {user_data.email} (Role: {user.role.value})")
    
    # Create access token
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role.value}
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "role": user.role.value
    }
