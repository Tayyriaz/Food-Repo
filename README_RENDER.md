# Quick Start Guide for Render Deployment

## 🚀 Deploy to Render in 5 Steps

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

### Step 2: Create PostgreSQL Database
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **"New +"** → **"PostgreSQL"**
3. Name: `ghar-ka-khana-db`
4. Click **"Create Database"**
5. **Copy the Internal Database URL** (you'll need it)
   - ✅ Go to your database → **"Connections"** tab
   - ✅ Copy **"Internal Database URL"** (NOT External)
   - ✅ Internal URL is faster and better for Render services

### Step 3: Deploy Backend
1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repo
3. Settings:
   - **Name**: `ghar-ka-khana-api`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
4. Add Environment Variables:
   ```
   DATABASE_URL = <paste-internal-database-url>
   SECRET_KEY = <generate-random-key>
   ENVIRONMENT = production
   FRONTEND_URL = https://your-frontend.onrender.com
   ```
5. Click **"Create Web Service"**
6. **Copy your backend URL** (e.g., `https://ghar-ka-khana-api.onrender.com`)

### Step 4: Deploy Frontend
1. Click **"New +"** → **"Static Site"**
2. Connect your GitHub repo
3. Settings:
   - **Name**: `ghar-ka-khana-frontend`
   - **Build Command**: (leave empty)
   - **Publish Directory**: `frontend`
4. Add Environment Variable:
   ```
   API_BASE_URL = https://ghar-ka-khana-api.onrender.com
   ```
5. Click **"Create Static Site"**

### Step 5: Update Frontend API URL
After frontend deploys, update the API URL:

1. In your frontend service, go to **"Environment"**
2. Add/Update: `API_BASE_URL = https://your-backend-url.onrender.com`
3. Or edit `frontend/index.html` and add:
   ```html
   <meta name="api-base-url" content="https://your-backend-url.onrender.com">
   ```

### Step 6: Seed Database
1. Go to backend service → **"Shell"** tab
2. Run:
   ```bash
   python -m backend.seed_data
   ```

## ✅ Done!

Your app should now be live at:
- Frontend: `https://ghar-ka-khana-frontend.onrender.com`
- Backend API: `https://ghar-ka-khana-api.onrender.com`

## 🔧 Troubleshooting

**Database Connection Error?**
- Use **Internal Database URL** (not External)
- Check DATABASE_URL format: `postgresql://user:pass@host:port/db`

**CORS Errors?**
- Set `FRONTEND_URL` in backend environment variables
- Make sure URLs match exactly (https/http)

**API Not Working?**
- Check `API_BASE_URL` in frontend
- Verify backend is running (check logs)
- Test backend health: `https://your-backend.onrender.com/health`

## 📝 Notes

- Free tier services spin down after 15 min inactivity
- First request after spin-down may be slow
- Consider paid plan for production

For detailed instructions, see `DEPLOYMENT.md`
