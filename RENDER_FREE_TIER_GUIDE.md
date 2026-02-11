# 🆓 Render Free Tier Deployment Guide

## ⚠️ Free Tier Limitations

### Service Sleep
- **Service sleeps after 15 minutes of inactivity**
- First request after sleep takes 30-60 seconds (cold start)
- Health checks keep service awake

### Resource Limits
- **512 MB RAM**
- **0.5 CPU**
- **Limited bandwidth**

### Database Limits
- **90 days data retention** (free tier)
- **Connection limits**
- **No backups** (manual only)

---

## ✅ Free Tier Optimizations Applied

### 1. Database Connection Pooling
- Reduced pool size: 5 (was 10)
- Reduced max overflow: 10 (was 20)
- Connection recycling: 1 hour
- Keep-alive settings enabled

### 2. Health Check
- `/health` endpoint configured
- Render automatically pings every few minutes
- Keeps service awake

### 3. Startup Optimization
- Non-blocking database initialization
- Fast startup time
- Proper error handling

---

## 🚀 Deployment Steps (Free Tier)

### Step 1: Code Push
```bash
git add .
git commit -m "Optimized for Render free tier"
git push
```

### Step 2: Render Dashboard
1. Go to https://render.com
2. "New +" → "Web Service"
3. Connect repository

### Step 3: Configuration
- **Name:** `ghar-ka-khana-api`
- **Environment:** Docker
- **Dockerfile Path:** `./Dockerfile`
- **Plan:** Free (already selected)

### Step 4: Environment Variables
Render automatically sets from `render.yaml`:
- `DATABASE_URL` (from database)
- `SECRET_KEY` (auto-generated)
- `ENVIRONMENT=production`
- `ALLOW_ALL_ORIGINS=true`

### Step 5: Database
- PostgreSQL (Free tier)
- Auto-created from `render.yaml`
- Name: `ghar-ka-khana-db`

### Step 6: Deploy
- Click "Create Web Service"
- Wait for build (5-10 minutes first time)
- Monitor logs

---

## 📊 Free Tier Best Practices

### 1. Keep Service Awake
**Health Check:**
- Already configured: `/health`
- Render pings automatically
- Service stays awake

**Manual Keep-Alive (Optional):**
- Use external service like UptimeRobot (free)
- Ping your URL every 5 minutes
- Keeps service always awake

### 2. Optimize Startup Time
**Already Optimized:**
- Non-blocking database init
- Fast FastAPI startup
- Minimal dependencies

### 3. Database Connections
**Already Optimized:**
- Smaller connection pool
- Connection recycling
- Keep-alive enabled

### 4. Static Files
- Served efficiently by FastAPI
- No CDN needed for small files
- Cached by browser

---

## ⏱️ Expected Performance

### Cold Start (After Sleep)
- **First request:** 30-60 seconds
- **Subsequent requests:** < 1 second

### Warm Service
- **Response time:** < 500ms
- **Database queries:** < 100ms
- **Static files:** < 50ms

### Health Check
- **Response time:** < 100ms
- **Keeps service awake**

---

## 🔧 Free Tier Specific Settings

### render.yaml Configuration
```yaml
services:
  - type: web
    name: ghar-ka-khana-api
    dockerfilePath: ./Dockerfile
    dockerContext: .
    healthCheckPath: /health  # Keeps service awake
    plan: free
```

### Database Configuration
- Connection pool: 5 (optimized for free tier)
- Max overflow: 10
- Pool recycle: 3600 seconds
- Keep-alive: Enabled

---

## 🐛 Free Tier Troubleshooting

### Issue: Service Sleeping
**Symptoms:**
- First request takes 30-60 seconds
- "Service starting..." message

**Solutions:**
1. Health check is configured (automatic)
2. Use UptimeRobot for keep-alive (optional)
3. Accept cold start (free tier limitation)

### Issue: Slow Response
**Symptoms:**
- Requests taking > 5 seconds

**Solutions:**
1. Check database connection pool
2. Optimize queries
3. Check logs for errors

### Issue: Database Connection Errors
**Symptoms:**
- "Connection refused" errors
- Database timeout

**Solutions:**
1. Check `DATABASE_URL` is set
2. Verify database service is running
3. Check connection pool settings

### Issue: Out of Memory
**Symptoms:**
- Service crashes
- "Out of memory" errors

**Solutions:**
1. Reduce connection pool size (already done)
2. Optimize code
3. Check for memory leaks

---

## 📈 Monitoring Free Tier

### Render Dashboard
- **Logs:** Real-time logs
- **Metrics:** CPU, Memory usage
- **Events:** Deployments, errors

### Health Check
- **URL:** `https://your-app.onrender.com/health`
- **Expected:** `{"status": "healthy"}`
- **Frequency:** Every few minutes (automatic)

### Database Monitoring
- **Render Dashboard:** Database tab
- **Connection count:** Monitor usage
- **Query performance:** Check logs

---

## 💡 Free Tier Tips

### 1. Accept Cold Starts
- First request after sleep is slow
- This is normal for free tier
- Subsequent requests are fast

### 2. Use Health Checks
- Already configured
- Keeps service awake
- Free and automatic

### 3. Optimize Database
- Smaller connection pool (done)
- Connection recycling (done)
- Keep-alive enabled (done)

### 4. Monitor Usage
- Check Render dashboard regularly
- Monitor database connections
- Watch for errors

### 5. Plan for Growth
- Free tier is for testing/development
- Consider paid tier for production
- Scale when needed

---

## ✅ Free Tier Checklist

- [ ] Code optimized for free tier
- [ ] Database connection pool reduced
- [ ] Health check configured
- [ ] Environment variables set
- [ ] Database created
- [ ] Service deployed
- [ ] Health check working
- [ ] Admin user seeded
- [ ] Frontend accessible
- [ ] API endpoints working

---

## 🎯 Summary

**Free Tier Optimizations:**
- ✅ Database pool optimized (5 connections)
- ✅ Health check configured
- ✅ Startup optimized
- ✅ Connection recycling enabled
- ✅ Keep-alive enabled

**Expected Behavior:**
- Cold start: 30-60 seconds (normal)
- Warm service: < 1 second response
- Health checks keep service awake
- Database connections optimized

**Ready for Free Tier Deployment! 🚀**
