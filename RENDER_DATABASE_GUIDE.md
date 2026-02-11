# Render Database URL Guide

## Internal vs External Database URL

### ✅ **Internal Database URL** (Use This!)

**When to use:**
- Backend and database are both on Render
- Same Render account
- Production deployment

**Where to find:**
1. Go to your PostgreSQL service in Render Dashboard
2. Click on **"Connections"** tab
3. Copy **"Internal Database URL"**

**Format:**
```
postgresql://user:password@dpg-xxxxx-a.oregon-postgres.render.com:5432/dbname
```

**Advantages:**
- ✅ Faster connection (internal network)
- ✅ More secure (not exposed to internet)
- ✅ Better for free tier (no external connection limits)
- ✅ No connection timeout issues

---

### ❌ **External Database URL** (Don't Use for Render Deployment)

**When to use:**
- Connecting from local machine
- Connecting from different Render account
- Development/testing from outside Render

**Where to find:**
1. Go to your PostgreSQL service in Render Dashboard
2. Click on **"Connections"** tab
3. Copy **"External Database URL"**

**Format:**
```
postgresql://user:password@dpg-xxxxx-a.oregon-postgres.render.com:5432/dbname
```

**Note:** External URL might have different hostname or require SSL

---

## Quick Checklist

- [ ] Created PostgreSQL database on Render
- [ ] Opened database service → "Connections" tab
- [ ] Copied **Internal Database URL** (NOT External)
- [ ] Added to backend service environment variables as `DATABASE_URL`
- [ ] Verified format: `postgresql://user:password@host:port/dbname`

## Common Mistakes

❌ **Wrong:** Using External Database URL for Render-to-Render connection
✅ **Correct:** Using Internal Database URL

❌ **Wrong:** Using `postgres://` instead of `postgresql://`
✅ **Correct:** Use `postgresql://` (our code handles this automatically)

❌ **Wrong:** Using database URL from different Render account
✅ **Correct:** Use database URL from same Render account

## Still Having Issues?

1. Check database service is running (green status)
2. Verify backend and database are in same Render account
3. Check DATABASE_URL environment variable is set correctly
4. Look at backend logs for connection errors
5. Try regenerating database password if needed
