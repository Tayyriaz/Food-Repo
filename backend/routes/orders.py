"""
Order routes for placing and managing orders.
"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import List
from backend.database import get_db
from backend.models import Order, OrderItem, MenuItem, User, UserRole, OrderStatus
from backend.schemas import OrderCreate, OrderResponse, OrderStatusUpdate
from backend.utils import decode_access_token
from datetime import datetime
from backend.sockets import emit_order_update

router = APIRouter(prefix="/orders", tags=["orders"])


def get_token_from_request(request: Request) -> str:
    """Get token from request state."""
    return getattr(request.state, "token", None)


def get_current_user_id(request: Request) -> int:
    """
    Extract user ID from JWT token.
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


@router.post("/place", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def place_order(
    order_data: OrderCreate,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Place a new order.
    
    Args:
        order_data: Order data (items, address, phone)
        request: FastAPI request object
        db: Database session
        
    Returns:
        Created order
        
    Raises:
        HTTPException: If authentication fails or items are invalid
    """
    # Authenticate user
    user_id = get_current_user_id(request)
    
    # Validate items and calculate total
    items_json = []
    total_amount = 0.0
    
    for item in order_data.items:
        # Verify menu item exists and is available
        menu_item = db.query(MenuItem).filter(
            MenuItem.id == item.menu_item_id,
            MenuItem.is_available == "true"
        ).first()
        
        if not menu_item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Menu item {item.menu_item_id} not found or unavailable"
            )
        
        # Use current price
        item_price = menu_item.price
        item_total = item_price * item.quantity
        total_amount += item_total
        
        items_json.append({
            "menu_item_id": item.menu_item_id,
            "name": menu_item.name,
            "quantity": item.quantity,
            "price": item_price,
            "total": item_total
        })
    
    if total_amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order total must be greater than 0"
        )
    
    # Create order
    new_order = Order(
        user_id=user_id,
        items_json=items_json,
        status=OrderStatus.PENDING,
        address=order_data.address,
        phone=order_data.phone,
        total_amount=total_amount
    )
    
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    
    # Create order items for detailed tracking
    for item_data in items_json:
        order_item = OrderItem(
            order_id=new_order.id,
            menu_item_id=item_data["menu_item_id"],
            quantity=item_data["quantity"],
            price=item_data["price"]
        )
        db.add(order_item)
    
    db.commit()
    
    return new_order


@router.get("/get", response_model=List[OrderResponse])
async def get_orders(
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Get orders for current user or all orders if admin.
    
    Args:
        request: FastAPI request object
        db: Database session
        
    Returns:
        List of orders
    """
    user_id = get_current_user_id(request)
    role = get_current_user_role(request)
    
    query = db.query(Order)
    
    # If not admin, only show user's orders
    if role != UserRole.ADMIN.value:
        query = query.filter(Order.user_id == user_id)
    
    orders = query.order_by(Order.created_at.desc()).all()
    return orders


@router.get("/get/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: int,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Get a specific order by ID.
    
    Args:
        order_id: Order ID
        request: FastAPI request object
        db: Database session
        
    Returns:
        Order details
        
    Raises:
        HTTPException: If order not found or user doesn't have access
    """
    user_id = get_current_user_id(request)
    role = get_current_user_role(request)
    
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Check access: user can only see their own orders, admin can see all
    if role != UserRole.ADMIN.value and order.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    return order


@router.put("/update-status/{order_id}", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    status_update: OrderStatusUpdate,
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Update order status (admin only).
    Emits SocketIO event to notify user of status change.
    
    Args:
        order_id: Order ID
        status_update: New status
        request: FastAPI request object (to access socketio instance)
        db: Database session
        
    Returns:
        Updated order
        
    Raises:
        HTTPException: If user is not admin or order not found
    """
    # Check admin access
    role = get_current_user_role(request)
    if role != UserRole.ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    
    # Find order
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Store old status and user_id for socket emission
    old_status = order.status.value
    user_id = order.user_id
    
    # Update status
    order.status = status_update.status
    order.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(order)
    
    # Emit SocketIO event to notify user
    try:
        # Access sio from FastAPI app state (request.app is ASGIApp, request.app.app is FastAPI app)
        sio = request.app.app.state.sio
        await emit_order_update(sio, order_id, user_id, status_update.status.value)
    except Exception as e:
        print(f"Error emitting socket event: {e}")
        # Don't fail the request if socket emission fails
    
    return order
