# Docker Setup Guide

This guide explains how to run the Cat API backend using Docker.

## Prerequisites

- Docker Desktop installed (https://www.docker.com/products/docker-desktop)
- Docker Compose (included with Docker Desktop)

## Quick Start

### Option 1: Using Docker Compose (Recommended)

This will start both the backend API and MongoDB database:

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove volumes (clears database)
docker-compose down -v
```

The API will be available at `http://localhost:3000`

### Option 2: Using Dockerfile Only

If you already have MongoDB running elsewhere:

```bash
# Build the image
docker build -t catapi-backend .

# Run the container
docker run -d \
  -p 3000:3000 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/catapi \
  -e CAT_API_KEY=your_api_key \
  -e JWT_SECRET=your_secret \
  --name catapi-backend \
  catapi-backend

# View logs
docker logs -f catapi-backend

# Stop and remove container
docker stop catapi-backend
docker rm catapi-backend
```

## Environment Variables

The following environment variables can be configured:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment mode | production |
| `MONGODB_URI` | MongoDB connection string | mongodb://mongodb:27017/catapi |
| `CAT_API_URL` | TheCatAPI base URL | https://api.thecatapi.com/v1 |
| `CAT_API_KEY` | TheCatAPI key | (provided) |
| `JWT_SECRET` | JWT signing secret | (change in production!) |
| `JWT_EXPIRES_IN` | JWT expiration time | 24h |

## Docker Compose Services

### MongoDB
- **Container**: catapi-mongodb
- **Port**: 27017
- **Volume**: mongodb_data (persistent storage)

### Backend API
- **Container**: catapi-backend
- **Port**: 3000
- **Health Check**: GET /health endpoint

## Useful Commands

```bash
# Rebuild services after code changes
docker-compose up -d --build

# View container status
docker-compose ps

# Execute commands inside backend container
docker-compose exec backend sh

# View MongoDB logs
docker-compose logs mongodb

# Clean everything (containers, volumes, images)
docker-compose down -v --rmi all

# Check health status
docker-compose ps
```

## Health Checks

Both services include health checks:

- **MongoDB**: Checked every 10s using mongosh ping
- **Backend**: Checked every 30s via GET /health

## Volumes

- `mongodb_data`: Persists MongoDB data across container restarts

## Network

All services communicate via the `catapi-network` bridge network.

## Production Considerations

1. **Change JWT_SECRET**: Set a strong, unique secret
2. **Environment Variables**: Use Docker secrets or environment files
3. **MongoDB Authentication**: Enable authentication in production
4. **Reverse Proxy**: Use Nginx or Traefik in front of the API
5. **SSL/TLS**: Configure HTTPS for production
6. **Resource Limits**: Set memory and CPU limits in docker-compose.yml

Example with resource limits:

```yaml
backend:
  deploy:
    resources:
      limits:
        cpus: '0.5'
        memory: 512M
      reservations:
        cpus: '0.25'
        memory: 256M
```

## Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs backend

# Check if MongoDB is healthy
docker-compose ps
```

### Can't connect to MongoDB
```bash
# Verify network connectivity
docker-compose exec backend ping mongodb

# Check MongoDB logs
docker-compose logs mongodb
```

### Port already in use
```bash
# Change port in docker-compose.yml
ports:
  - "3001:3000"  # Use port 3001 instead
```

## Development with Docker

For development with hot-reload:

```yaml
# Add to docker-compose.yml
volumes:
  - .:/app
  - /app/node_modules
command: npm run dev
```

## Multi-stage Build Benefits

The Dockerfile uses multi-stage builds to:
- Reduce final image size
- Separate build and runtime dependencies
- Improve security by running as non-root user
- Faster builds with layer caching
