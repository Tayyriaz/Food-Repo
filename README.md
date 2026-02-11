# Ghar Ka Khana - Home Cooked Food Delivery

A complete full-stack web application for home-cooked food delivery business targeting hostels in Ma Ali Town, Lahore.

## Features

- 🍽️ **Menu Management**: Browse and manage food items by category
- 🛒 **Shopping Cart**: Add items to cart with quantity management
- 📦 **Order Placement**: Place orders with delivery address and phone
- 🔐 **Authentication**: User registration and login with JWT
- 👨‍💼 **Admin Dashboard**: Manage orders and menu items
- 📱 **Real-time Updates**: SocketIO for live order status updates
- 📊 **Order Tracking**: Track order status in real-time

## Tech Stack

### Frontend
- HTML5, CSS3 (Bootstrap 5)
- Vanilla JavaScript
- SocketIO Client for real-time updates
- LocalStorage for cart management

### Backend
- FastAPI (Python web framework)
- SQLAlchemy ORM
- PostgreSQL database
- SocketIO for real-time communication
- JWT authentication
- Bcrypt password hashing

## Project Structure

```
.
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── cart.js
│   │   ├── index.js
│   │   ├── menu.js
│   │   ├── cart-page.js
│   │   ├── checkout.js
│   │   ├── account.js
│   │   ├── tracking.js
│   │   └── admin.js
│   ├── index.html
│   ├── menu.html
│   ├── cart.html
│   ├── checkout.html
│   ├── account.html
│   ├── tracking.html
│   └── admin.html
├── backend/
│   ├── routes/
│   │   ├── auth.py
│   │   ├── menu.py
│   │   └── orders.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── utils.py
│   ├── sockets.py
│   ├── main.py
│   └── seed_data.py
├── requirements.txt
├── Dockerfile
├── .env.example
├── .gitignore
└── README.md
```

## Setup Instructions

### Prerequisites

- Python 3.11+
- PostgreSQL 12+
- Node.js (optional, for serving frontend)

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Food
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb gharkakhana
   
   # Or using psql:
   psql -U postgres
   CREATE DATABASE gharkakhana;
   ```

5. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

6. **Run database migrations** (tables are created automatically on first run)

7. **Seed initial data**
   ```bash
   python backend/seed_data.py
   ```
   This creates:
   - Admin user: `admin@gharkakhana.com` / `admin123`
   - 15 sample menu items

8. **Start the backend server**
   ```bash
   uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
   ```

   Backend will be available at: `http://localhost:8000`
   API docs at: `http://localhost:8000/docs`

### Frontend Setup

1. **Serve the frontend**

   Option 1: Using Python HTTP server
   ```bash
   cd frontend
   python -m http.server 5500
   ```

   Option 2: Using VS Code Live Server extension
   - Right-click on `index.html` → "Open with Live Server"

   Option 3: Using Node.js http-server
   ```bash
   npx http-server frontend -p 5500
   ```

2. **Open in browser**
   ```
   http://localhost:5500
   ```

### Docker Setup (Alternative)

1. **Build and run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

   Note: You'll need to create a `docker-compose.yml` file with PostgreSQL and backend services.

## Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gharkakhana
SECRET_KEY=your-secret-key-change-this-in-production
ENVIRONMENT=development
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Menu
- `GET /menu/get` - Get all menu items
- `GET /menu/get?category={category}` - Get items by category
- `GET /menu/get/{id}` - Get specific menu item
- `POST /menu/add` - Add menu item (admin only)
- `PUT /menu/update/{id}` - Update menu item (admin only)

### Orders
- `POST /orders/place` - Place new order
- `GET /orders/get` - Get user orders (all orders for admin)
- `GET /orders/get/{id}` - Get specific order
- `PUT /orders/update-status/{id}` - Update order status (admin only)

## SocketIO Events

### Client → Server
- `connect` - Connect with auth token
- `join_order_room` - Join order-specific room

### Server → Client
- `connected` - Connection confirmed
- `order_update` - Order status update notification
- `error` - Error message

## Default Credentials

**Admin Account:**
- Email: `admin@gharkakhana.com`
- Password: `admin123`

## Sample Menu Items

The seed script creates 15 menu items including:
- Daal Chawal (PKR 150)
- Chicken Biryani (PKR 250)
- Aloo Paratha (PKR 80)
- Chicken Karahi (PKR 300)
- And 11 more items across Breakfast, Lunch, Dinner, and Snacks categories

## Development

### Running Tests
```bash
# Backend tests (if implemented)
pytest backend/tests/

# Frontend - manual testing via browser
```

### Code Style
- Backend: Follow PEP 8
- Frontend: Use consistent indentation (2 spaces)

## Deployment

### Backend Deployment (Render/Railway/Heroku)
1. Set environment variables
2. Deploy using Dockerfile or directly with Python
3. Update CORS origins in `main.py`

### Frontend Deployment (Netlify/Vercel)
1. Build static files (if needed)
2. Deploy `frontend/` directory
3. Update API_BASE_URL in `frontend/js/api.js`

## Security Notes

- Change `SECRET_KEY` in production
- Use strong passwords
- Enable HTTPS in production
- Configure CORS properly
- Use environment variables for secrets
- Regularly update dependencies

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists

### CORS Errors
- Update CORS origins in `backend/main.py`
- Ensure frontend URL matches allowed origins

### SocketIO Connection Issues
- Check SocketIO server is running
- Verify token is valid
- Check browser console for errors

## License

This project is for educational purposes.

## Support

For issues or questions, please open an issue on the repository.

---

**Built with ❤️ for Ma Ali Town, Lahore**
