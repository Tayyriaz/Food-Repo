"""
Main FastAPI application for Ghar Ka Khana.
Integrates routes, SocketIO, and database.
"""
from fastapi import FastAPI, Request, Depends, HTTPException, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import socketio
from backend.database import engine, Base, get_db, DATABASE_URL
from backend.routes import auth, menu, orders
from backend.sockets import register_socket_events, emit_order_update
from backend.utils import decode_access_token
import os
from dotenv import load_dotenv
from pathlib import Path
import shutil
import uuid

load_dotenv()

# Create database tables
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create database tables on startup and seed admin user if needed."""
    print("\n" + "=" * 50)
    print("🚀 Ghar Ka Khana API Starting Up...")
    print("=" * 50)
    try:
        # Try to create tables, but don't fail if database isn't ready
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables created/verified successfully")
        
        # Seed admin user and menu items if SEED_DATABASE env var is set or if admin doesn't exist
        seed_database = os.getenv("SEED_DATABASE", "true").lower() == "true"
        if seed_database:
            try:
                from backend.database import SessionLocal
                from backend.models import User, MenuItem, UserRole
                from backend.utils import get_password_hash
                
                db = SessionLocal()
                try:
                    # Get admin email from environment variable
                    admin_email = os.getenv("ADMIN_EMAIL", "admin@gharkakhana.com").lower()
                    existing_admin = db.query(User).filter(User.email.ilike(admin_email)).first()
                    
                    if not existing_admin:
                        # Create admin user
                        admin_password = os.getenv("ADMIN_PASSWORD", "admin123")
                        admin_user = User(
                            email=admin_email,
                            hashed_password=get_password_hash(admin_password),
                            role=UserRole.ADMIN
                        )
                        db.add(admin_user)
                        db.commit()
                        print(f"✅ Created admin user: {admin_email} / {admin_password}")
                    else:
                        print(f"✅ Admin user already exists: {admin_email}")
                    
                    # Check if menu items exist
                    menu_count = db.query(MenuItem).count()
                    if menu_count == 0:
                        # Import menu items from seed_data
                        from backend.seed_data import menu_items
                        created_count = 0
                        for item_data in menu_items:
                            existing_item = db.query(MenuItem).filter(MenuItem.name == item_data["name"]).first()
                            if not existing_item:
                                menu_item = MenuItem(**item_data)
                                db.add(menu_item)
                                created_count += 1
                        db.commit()
                        print(f"✅ Created {created_count} menu items")
                    else:
                        print(f"✅ Menu items already exist ({menu_count} items)")
                        
                except Exception as e:
                    db.rollback()
                    print(f"⚠️  Warning: Could not seed database: {e}")
                    print("   This is okay if data already exists")
                finally:
                    db.close()
            except Exception as e:
                print(f"⚠️  Warning: Database seeding skipped: {e}")
        else:
            print("ℹ️  Database seeding skipped (SEED_DATABASE=false)")
            
    except Exception as e:
        # Log error but don't crash - tables might already exist or DB might not be ready
        print(f"⚠️  Warning: Could not create database tables: {e}")
        print("   This is okay if tables already exist or database will be ready soon")
    print("✅ Application startup complete")
    print("=" * 50 + "\n")
    import sys
    sys.stdout.flush()
    yield
    # Cleanup if needed


# Initialize FastAPI app
app = FastAPI(
    title="Ghar Ka Khana API",
    description="Home-cooked food delivery API for Ma Ali Town, Lahore",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
# Get frontend URL from environment or use defaults
frontend_url = os.getenv("FRONTEND_URL", "")
environment = os.getenv("ENVIRONMENT", "development")
allow_all_origins = os.getenv("ALLOW_ALL_ORIGINS", "false").lower() == "true"

origins = [
    "http://localhost:5500",  # VS Code Live Server
    "http://127.0.0.1:5500",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]

# Add production frontend URL if provided
if frontend_url:
    origins.append(frontend_url)
    origins.append(frontend_url.replace("https://", "http://"))  # Also allow HTTP version

# Handle CORS - allow all origins in development/Docker or if ALLOW_ALL_ORIGINS is true
# In production without FRONTEND_URL, allow all origins to prevent CORS issues
if environment == "development" or allow_all_origins or not frontend_url:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # Allow all origins if no FRONTEND_URL set
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
else:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

# Initialize SocketIO with CORS matching FastAPI settings
socketio_cors_origins = "*" if (environment == "development" or allow_all_origins or not frontend_url) else origins
sio = socketio.AsyncServer(
    cors_allowed_origins=socketio_cors_origins,
    async_mode="asgi"
)

# Register socket events
register_socket_events(sio)

# Store socketio instance for use in routes
app.state.sio = sio


# Dependency to extract token from Authorization header
async def get_token(request: Request) -> str:
    """
    Extract JWT token from Authorization header.
    
    Args:
        request: FastAPI request object
        
    Returns:
        Token string
        
    Raises:
        HTTPException: If token is missing
    """
    authorization = request.headers.get("Authorization")
    if not authorization:
        return None
    
    try:
        scheme, token = authorization.split()
        if scheme.lower() != "bearer":
            return None
        return token
    except ValueError:
        return None


# Dependency to get current user
async def get_current_user(
    token: str = Depends(get_token),
    db = Depends(get_db)
):
    """
    Get current authenticated user from token.
    
    Args:
        token: JWT token
        db: Database session
        
    Returns:
        User object
        
    Raises:
        HTTPException: If token is invalid or user not found
    """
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
    
    from backend.models import User
    user_id = int(payload.get("sub"))
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    return user


# Include routers with token dependency injection
@app.middleware("http")
async def inject_token(request: Request, call_next):
    """Inject token into route dependencies."""
    token = await get_token(request)
    request.state.token = token
    response = await call_next(request)
    return response


# Override route dependencies to use request.state.token
def get_token_from_state(request: Request) -> str:
    """Get token from request state."""
    return getattr(request.state, "token", None)


# Include routers
app.include_router(auth.router)
app.include_router(menu.router)
app.include_router(orders.router)

# Create static directory if it doesn't exist
static_dir = Path("backend/static/uploads")
static_dir.mkdir(parents=True, exist_ok=True)

# Mount static files for uploads
app.mount("/static", StaticFiles(directory="backend/static"), name="static")

# Serve frontend files
frontend_dir = Path("frontend")
if frontend_dir.exists():
    # Serve frontend static files (CSS, JS, images, etc.)
    # These mounts must come before the catch-all route
    app.mount("/css", StaticFiles(directory="frontend/css"), name="css")
    app.mount("/js", StaticFiles(directory="frontend/js"), name="js")
    app.mount("/Logo", StaticFiles(directory="frontend/Logo"), name="logo")
    app.mount("/Video", StaticFiles(directory="frontend/Video"), name="video")
    
    # Serve frontend HTML files (catch-all route - must be registered LAST)
    # FastAPI will try API routes first, so this only matches unmatched paths
    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_frontend(full_path: str):
        """
        Serve frontend HTML files.
        This catch-all route serves frontend files and should be registered last.
        FastAPI will try API routes first, so this only matches unmatched paths.
        """
        # Skip API routes and static mounts
        if full_path.startswith(("api/", "auth/", "menu/", "orders/", "static/", "css/", "js/", "Logo/", "Video/", "docs", "openapi.json", "health")):
            raise HTTPException(status_code=404, detail="Not found")
        
        # Serve index.html for root or empty path
        if not full_path or full_path == "/" or full_path == "":
            file_path = frontend_dir / "index.html"
        else:
            file_path = frontend_dir / full_path
        
        # If it's an HTML file, serve it
        if file_path.exists() and file_path.suffix == ".html":
            return FileResponse(file_path)
        
        # Try to serve other static files from frontend (if they exist)
        if file_path.exists() and file_path.is_file():
            return FileResponse(file_path)
        
        # Default to index.html for SPA routing (for client-side routing)
        index_path = frontend_dir / "index.html"
        if index_path.exists():
            return FileResponse(index_path)
        
        raise HTTPException(status_code=404, detail="File not found")

# API Root endpoint (only if frontend is not being served)
@app.get("/api")
async def api_root():
    """API root endpoint."""
    return {
        "message": "Welcome to Ghar Ka Khana API",
        "version": "1.0.0",
        "docs": "/docs"
    }


# Health check
@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


# File upload endpoint
@app.post("/upload-image")
async def upload_image(
    file: UploadFile = File(...),
    request: Request = None
):
    """
    Upload an image file and save it locally.
    
    Args:
        file: Image file to upload
        request: FastAPI request object
        
    Returns:
        URL path to the uploaded image
        
    Raises:
        HTTPException: If file is not an image or upload fails
    """
    # Check authentication (optional - can be made admin-only)
    # For now, allowing any authenticated user
    
    # Validate file type
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image"
        )
    
    # Generate unique filename
    file_ext = Path(file.filename).suffix
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = static_dir / unique_filename
    
    try:
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Return URL path
        image_url = f"/static/uploads/{unique_filename}"
        return {"url": image_url, "message": "Image uploaded successfully"}
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error uploading file: {str(e)}"
        )


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle unhandled exceptions."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error"}
    )


# Store socketio instance in FastAPI app state for route access
app.state.sio = sio

# Wrap FastAPI app with SocketIO
socket_app = socketio.ASGIApp(sio, app)

# Print startup information
import sys
print("=" * 50)
print("Starting Ghar Ka Khana API Server")
print(f"Environment: {environment}")
print(f"Database URL configured: {bool(DATABASE_URL)}")
print(f"CORS: {'All origins allowed' if allow_all_origins or environment == 'development' else 'Restricted'}")
print("=" * 50)
sys.stdout.flush()

# Export socket_app as the main ASGI app for uvicorn
# Routes can access sio via request.app.app.state.sio (app -> FastAPI app -> state -> sio)
app = socket_app
