"""
Pydantic schemas for request/response validation.
"""
from pydantic import BaseModel, EmailStr, validator
from typing import List, Optional, Dict, Any
from datetime import datetime
from backend.models import OrderStatus, UserRole


# Auth Schemas
class UserRegister(BaseModel):
    """Schema for user registration."""
    email: EmailStr
    password: str

    @validator('password')
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters')
        return v


class UserLogin(BaseModel):
    """Schema for user login."""
    email: EmailStr
    password: str


class Token(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    token_type: str
    user_id: int
    role: str


class UserResponse(BaseModel):
    """Schema for user response."""
    id: int
    email: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


# Menu Schemas
class MenuItemCreate(BaseModel):
    """Schema for creating menu item."""
    name: str
    description: Optional[str] = None
    price: float
    category: str
    image_url: Optional[str] = None
    is_available: str = "true"

    @validator('price')
    def validate_price(cls, v):
        if v <= 0:
            raise ValueError('Price must be greater than 0')
        return v


class MenuItemResponse(BaseModel):
    """Schema for menu item response."""
    id: int
    name: str
    description: Optional[str]
    price: float
    category: str
    image_url: Optional[str]
    is_available: str
    created_at: datetime

    class Config:
        from_attributes = True


# Order Schemas
class OrderItemCreate(BaseModel):
    """Schema for order item creation."""
    menu_item_id: int
    quantity: int
    price: float

    @validator('quantity')
    def validate_quantity(cls, v):
        if v <= 0:
            raise ValueError('Quantity must be greater than 0')
        return v


class OrderCreate(BaseModel):
    """Schema for order creation."""
    items: List[OrderItemCreate]
    address: str
    phone: str

    @validator('address')
    def validate_address(cls, v):
        if not v or len(v.strip()) < 10:
            raise ValueError('Address must be at least 10 characters')
        return v

    @validator('phone')
    def validate_phone(cls, v):
        if not v or len(v.strip()) < 10:
            raise ValueError('Phone number must be valid')
        return v


class OrderResponse(BaseModel):
    """Schema for order response."""
    id: int
    user_id: int
    items_json: List[Dict[str, Any]]  # Changed from Dict to List[Dict]
    status: str
    address: str
    phone: str
    total_amount: float
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class OrderStatusUpdate(BaseModel):
    """Schema for updating order status."""
    status: OrderStatus
