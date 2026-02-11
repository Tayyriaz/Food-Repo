"""
Menu routes for managing food items.
"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import List
from backend.database import get_db
from backend.models import MenuItem, User, UserRole
from backend.schemas import MenuItemCreate, MenuItemResponse
from backend.utils import decode_access_token

router = APIRouter(prefix="/menu", tags=["menu"])


def get_token_from_request(request: Request) -> str:
    """Get token from request state."""
    return getattr(request.state, "token", None)


def get_current_user_id(request: Request) -> int:
    """
    Extract user ID from JWT token.
    Used as dependency for protected routes.
    """
    token = get_token_from_request(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )
    
    return int(payload.get("sub"))


def get_current_user_role(request: Request) -> str:
    """
    Extract user role from JWT token.
    """
    token = get_token_from_request(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )
    
    return payload.get("role")


@router.get("/get", response_model=List[MenuItemResponse])
async def get_menu_items(
    category: str = None,
    db: Session = Depends(get_db)
):
    """
    Get all menu items, optionally filtered by category.
    
    Args:
        category: Optional category filter (Breakfast, Lunch, Dinner, Snacks)
        db: Database session
        
    Returns:
        List of menu items
    """
    query = db.query(MenuItem)
    
    if category:
        query = query.filter(MenuItem.category == category)
    
    # Only return available items
    query = query.filter(MenuItem.is_available == "true")
    
    items = query.order_by(MenuItem.category, MenuItem.name).all()
    return items


@router.get("/get/{item_id}", response_model=MenuItemResponse)
async def get_menu_item(item_id: int, db: Session = Depends(get_db)):
    """
    Get a specific menu item by ID.
    
    Args:
        item_id: Menu item ID
        db: Database session
        
    Returns:
        Menu item details
        
    Raises:
        HTTPException: If item not found
    """
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )
    return item


@router.post("/add", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
async def add_menu_item(
    item_data: MenuItemCreate,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Add a new menu item (admin only).
    
    Args:
        item_data: Menu item data
        request: FastAPI request object
        db: Database session
        
    Returns:
        Created menu item
        
    Raises:
        HTTPException: If user is not admin or item creation fails
    """
    # Check authentication and admin role
    role = get_current_user_role(request)
    if role != UserRole.ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    
    # Create menu item
    new_item = MenuItem(**item_data.dict())
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    
    return new_item


@router.put("/update/{item_id}", response_model=MenuItemResponse)
async def update_menu_item(
    item_id: int,
    item_data: MenuItemCreate,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Update a menu item (admin only).
    
    Args:
        item_id: Menu item ID
        item_data: Updated menu item data
        request: FastAPI request object
        db: Database session
        
    Returns:
        Updated menu item
        
    Raises:
        HTTPException: If user is not admin or item not found
    """
    # Check authentication and admin role
    role = get_current_user_role(request)
    if role != UserRole.ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    
    # Find item
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )
    
    # Update item
    for key, value in item_data.dict().items():
        setattr(item, key, value)
    
    db.commit()
    db.refresh(item)
    
    return item
