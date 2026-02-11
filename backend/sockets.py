"""
SocketIO event handlers for real-time order updates.
"""
from fastapi import Request
from socketio import AsyncServer
from typing import Dict
import json

# Store user_id to socket_id mapping
user_sockets: Dict[int, str] = {}


def register_socket_events(sio: AsyncServer):
    """
    Register SocketIO event handlers.
    
    Args:
        sio: AsyncServer instance
    """
    
    @sio.on("connect")
    async def connect(sid, environ, auth):
        """
        Handle client connection.
        Expects auth token in connection data.
        """
        try:
            # Extract token from auth data
            if not auth or "token" not in auth:
                await sio.emit("error", {"message": "Authentication required"}, room=sid)
                return False
            
            token = auth["token"]
            
            # Decode token to get user_id
            from backend.utils import decode_access_token
            payload = decode_access_token(token)
            
            if not payload:
                await sio.emit("error", {"message": "Invalid token"}, room=sid)
                return False
            
            user_id = int(payload.get("sub"))
            
            # Store mapping
            user_sockets[user_id] = sid
            
            # Join user-specific room
            await sio.enter_room(sid, f"user_{user_id}")
            
            await sio.emit("connected", {"message": "Connected successfully"}, room=sid)
            print(f"User {user_id} connected with socket {sid}")
            
        except Exception as e:
            print(f"Connection error: {e}")
            await sio.emit("error", {"message": "Connection failed"}, room=sid)
            return False
    
    @sio.on("disconnect")
    async def disconnect(sid):
        """
        Handle client disconnection.
        """
        # Remove from mapping
        user_id_to_remove = None
        for uid, socket_id in user_sockets.items():
            if socket_id == sid:
                user_id_to_remove = uid
                break
        
        if user_id_to_remove:
            del user_sockets[user_id_to_remove]
            print(f"User {user_id_to_remove} disconnected")
    
    @sio.on("join_order_room")
    async def join_order_room(sid, data):
        """
        Join a specific order room for real-time updates.
        
        Args:
            sid: Socket ID
            data: Dictionary with order_id
        """
        try:
            order_id = data.get("order_id")
            if order_id:
                await sio.enter_room(sid, f"order_{order_id}")
                await sio.emit("joined_order_room", {"order_id": order_id}, room=sid)
        except Exception as e:
            print(f"Error joining order room: {e}")


async def emit_order_update(sio: AsyncServer, order_id: int, user_id: int, status: str):
    """
    Emit order status update to user.
    
    Args:
        sio: AsyncServer instance
        order_id: Order ID
        user_id: User ID
        status: New order status
    """
    try:
        update_data = {
            "order_id": order_id,
            "status": status,
            "message": f"Your order #{order_id} status has been updated to {status}"
        }
        
        # Emit to user-specific room
        await sio.emit("order_update", update_data, room=f"user_{user_id}")
        
        # Also emit to order-specific room
        await sio.emit("order_update", update_data, room=f"order_{order_id}")
        
        print(f"Order update emitted: Order {order_id} -> Status: {status}")
        
    except Exception as e:
        print(f"Error emitting order update: {e}")
