# API Testing Guide

## Quick Test Commands

### Test Backend API

1. **Health Check:**
```bash
curl http://localhost:8000/health
```

2. **Get Menu Items:**
```bash
curl http://localhost:8000/menu/get
```

3. **Login (Admin):**
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gharkakhana.com","password":"admin123"}'
```

### Test from Browser Console

Open browser console (F12) and run:

```javascript
// Check API Base URL
console.log('API_BASE_URL:', API_BASE_URL);

// Test menu API
menuAPI.getItems().then(items => {
    console.log('Menu items:', items);
}).catch(err => {
    console.error('Error:', err);
});

// Test login
authAPI.login('admin@gharkakhana.com', 'admin123').then(res => {
    console.log('Login success:', res);
    console.log('Role:', res.role);
}).catch(err => {
    console.error('Login error:', err);
});
```

## Common Issues

### Menu Not Showing
1. Check if database is seeded: `python -m backend.seed_data`
2. Check API_BASE_URL in console
3. Check browser network tab for API calls
4. Verify backend is running on port 8000

### Admin Login Not Working
1. Verify credentials: `admin@gharkakhana.com` / `admin123`
2. Check browser console for errors
3. Verify token is saved: `localStorage.getItem('token')`
4. Check role: `localStorage.getItem('userRole')`

### CORS Errors
- Set `ALLOW_ALL_ORIGINS=true` in environment
- Check backend CORS settings
- Verify frontend URL matches CORS origins
