# Docker Setup Guide

## Quick Start with Docker

### Option 1: Using Docker Compose (Recommended)

1. **Start all services:**
```bash
docker-compose up --build
```

2. **Access the application:**
- Frontend: http://localhost:8000
- API Docs: http://localhost:8000/docs
- API Health: http://localhost:8000/health

3. **Stop services:**
```bash
docker-compose down
```

### Option 2: Using Docker Only

1. **Build the image:**
```bash
docker build -t ghar-ka-khana .
```

2. **Run the container:**
```bash
docker run -p 8000:8000 \
  -e DATABASE_URL=postgresql://postgres:postgres@host.docker.internal:5432/gharkakhana \
  -e SECRET_KEY=your-secret-key \
  -e ENVIRONMENT=development \
  -e ALLOW_ALL_ORIGINS=true \
  ghar-ka-khana
```

3. **Access the application:**
- Frontend: http://localhost:8000
- API: http://localhost:8000/api

## Environment Variables

Create a `.env` file or set environment variables:

```env
DATABASE_URL=postgresql://postgres:postgres@db:5432/gharkakhana
SECRET_KEY=your-secret-key-change-this
ENVIRONMENT=development
ALLOW_ALL_ORIGINS=true
```

## Database Setup

### Using Docker Compose (PostgreSQL included)

The `docker-compose.yml` includes a PostgreSQL database. Just run:
```bash
docker-compose up
```

### Using External PostgreSQL

1. Update `DATABASE_URL` in `.env` or docker-compose.yml
2. Make sure PostgreSQL is accessible from Docker container

## Seed Database

After starting the services, seed the database:

```bash
# Using docker-compose
docker-compose exec web python -m backend.seed_data

# Using docker run
docker exec -it <container-id> python -m backend.seed_data
```

## Troubleshooting

### Frontend Not Showing

1. **Check if frontend directory is copied:**
```bash
docker exec -it <container-id> ls -la /app/frontend
```

2. **Check logs:**
```bash
docker-compose logs web
```

3. **Verify routes:**
- Visit http://localhost:8000 (should show frontend)
- Visit http://localhost:8000/api (should show API message)
- Visit http://localhost:8000/docs (should show API docs)

### CORS Errors

- Set `ALLOW_ALL_ORIGINS=true` in environment variables
- Check browser console for specific CORS errors

### Database Connection Issues

- Verify DATABASE_URL is correct
- Check if database container is running: `docker-compose ps`
- Check database logs: `docker-compose logs db`

### Port Already in Use

Change the port mapping in docker-compose.yml:
```yaml
ports:
  - "8080:8000"  # Use port 8080 instead
```

## Production Deployment

For production:

1. Remove `--reload` from CMD in Dockerfile
2. Set `ENVIRONMENT=production`
3. Set `ALLOW_ALL_ORIGINS=false`
4. Use proper SECRET_KEY
5. Use external PostgreSQL with proper credentials
