# Deployment Guide for Render

This guide will help you deploy the Ghar Ka Khana application on Render.

## Prerequisites

1. A GitHub account
2. A Render account (sign up at https://render.com)
3. Your code pushed to a GitHub repository

## Step 1: Prepare Your Repository

1. Push your code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo-url>
git push -u origin main
```

## Step 2: Create PostgreSQL Database on Render

1. Go to your Render Dashboard
2. Click "New +" → "PostgreSQL"
3. Configure:
   - **Name**: `ghar-ka-khana-db`
   - **Database**: `gharkakhana`
   - **User**: `postgres` (default)
   - **Plan**: Free (or choose paid)
4. Click "Create Database"
5. **Important**: Copy the **Internal Database URL** (you'll need this)
   - ✅ **Use Internal Database URL** - When backend and database are both on Render
   - ❌ **Don't use External Database URL** - Only for connecting from outside Render
   - Internal URL format: `postgresql://user:password@hostname:port/dbname`
   - Internal URL is faster, more secure, and better for free tier

## Step 3: Deploy Backend API

1. In Render Dashboard, click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure the service:
   - **Name**: `ghar-ka-khana-api`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: Free (or choose paid)

4. Add Environment Variables:
   - **DATABASE_URL**: Paste the Internal Database URL from Step 2
   - **SECRET_KEY**: Generate a random secret key (you can use: `openssl rand -hex 32`)
   - **ENVIRONMENT**: `production`
   - **FRONTEND_URL**: Your frontend URL (e.g., `https://your-frontend.onrender.com`)

5. Click "Create Web Service"

## Step 4: Deploy Frontend (Static Site)

### Option A: Deploy as Static Site on Render

1. In Render Dashboard, click "New +" → "Static Site"
2. Connect your GitHub repository
3. Configure:
   - **Name**: `ghar-ka-khana-frontend`
   - **Build Command**: Leave empty (or `echo "No build needed"`)
   - **Publish Directory**: `frontend`
   - **Environment**: Static

4. Add Environment Variable:
   - **REACT_APP_API_URL**: Your backend API URL (e.g., `https://ghar-ka-khana-api.onrender.com`)

5. **Important**: Update `frontend/js/api.js` to use your backend URL:
   ```javascript
   const API_BASE_URL = 'https://your-backend-url.onrender.com';
   ```

6. Click "Create Static Site"

### Option B: Serve Frontend from Backend

If you want to serve the frontend from the same backend:

1. The backend already serves static files from `backend/static/uploads`
2. You can copy the frontend files to be served by FastAPI
3. Update `backend/main.py` to serve the frontend directory

## Step 5: Update Frontend API URLs

After deploying, update the frontend to use your production API:

1. Edit `frontend/js/api.js`
2. Change `API_BASE_URL` to your Render backend URL
3. Commit and push changes

## Step 6: Seed Database

After deployment, run the seed script:

1. Go to your backend service in Render
2. Click "Shell" tab
3. Run:
```bash
python -m backend.seed_data
```

Or use Render's scheduled jobs feature.

## Step 7: Update CORS Settings

The backend CORS is already configured to accept your frontend URL if you set `FRONTEND_URL` environment variable.

## Environment Variables Summary

### Backend Service:
- `DATABASE_URL`: PostgreSQL connection string (from Render PostgreSQL service)
- `SECRET_KEY`: Random secret key for JWT tokens
- `ENVIRONMENT`: `production`
- `FRONTEND_URL`: Your frontend URL (for CORS)

### Frontend Service (if separate):
- `REACT_APP_API_URL`: Your backend API URL

## Troubleshooting

### Database Connection Issues
- Make sure you're using the **Internal Database URL** (not External)
- Check that the database service is running
- Verify DATABASE_URL format: `postgresql://user:password@host:port/dbname`

### CORS Errors
- Ensure `FRONTEND_URL` is set correctly in backend environment variables
- Check that your frontend URL matches exactly (including https/http)

### Static Files Not Loading
- Verify file paths are correct
- Check that `backend/static/uploads` directory exists
- Ensure proper file permissions

### SocketIO Issues
- SocketIO should work on Render, but WebSocket support may vary
- Check Render's WebSocket documentation

## Free Tier Limitations

- Render free tier has some limitations:
  - Services spin down after 15 minutes of inactivity
  - Limited build minutes per month
  - Database has connection limits

## Production Recommendations

1. Use a paid plan for production
2. Set up proper domain names
3. Enable HTTPS (automatic on Render)
4. Set up monitoring and logging
5. Configure backups for database
6. Use environment-specific configurations

## Support

For Render-specific issues, check:
- Render Documentation: https://render.com/docs
- Render Community: https://community.render.com
