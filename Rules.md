# Rules for Developing Ghar Ka Khana Application

## General Principles
- **Think Like a Professional Full-Stack Developer**: Always prioritize clean, maintainable code. Follow DRY (Don't Repeat Yourself), SOLID principles where applicable. Use meaningful variable/function names. Add comments for complex logic. Test mentally for edge cases (e.g., empty cart, invalid inputs).
- **Security First**: Never store plain passwords—always hash with bcrypt. Use JWT for authentication. Validate all inputs (Pydantic on backend, JS on frontend). Protect against SQL injection (use ORM params). Enable CORS only for trusted origins.
- **Performance and Scalability**: Keep queries efficient (e.g., index DB columns like user_id). Use async where possible in FastAPI. Avoid blocking operations in SocketIO.
- **User Experience**: Ensure mobile-responsiveness with Bootstrap media queries. Provide feedback (e.g., loading spinners, error toasts). Make navigation intuitive (navbar with Home, Menu, Cart, Account, Admin if logged in as admin).
- **Error Handling**: Catch exceptions globally in FastAPI. Return meaningful HTTP status codes (e.g., 401 Unauthorized). On frontend, handle fetch errors with alerts.
- **Testing**: While not implementing full tests, structure code to be testable (e.g., separate concerns). Manually verify flows: user order placement → admin update → real-time notify.
- **Documentation**: Add docstrings to functions. Update README.md with setup, env vars (e.g., DATABASE_URL, SECRET_KEY), run commands.
- **Dependencies**: Minimize them. For backend: fastapi, uvicorn, sqlalchemy, psycopg2, python-jose, passlib, python-dotenv, socketio. No extras.
- **Deployment Readiness**: Include .gitignore (ignore .env, __pycache__). Use environment variables. Suggest free tiers for hosting (e.g., Render for backend, Netlify for frontend).
- **Iterative Development**: Build backend first (models, routes), then integrate SocketIO, finally frontend. Ensure cross-origin works for local dev (frontend on 127.0.0.1:5500, backend on :8000).

## Specific Rules by Stack
- **Frontend (HTML/CSS/JS)**: No frameworks—vanilla only. Use async/await for API calls. Store cart in localStorage. SocketIO: Connect on order placement, listen for updates.
- **Backend (FastAPI)**: Use APIRouter for modular routes. Async endpoints. SocketIO integration via fastapi-socketio.
- **Database (PostgreSQL)**: Use migrations if possible (alembic basics). Seed initial admin user and menu items on first run.
- **Real-Time (SocketIO)**: Use rooms based on order_id or user_id for targeted emits. Handle disconnects gracefully.

Follow these rules strictly to ensure a robust, professional application.