# Deployment Guide

Comprehensive deployment documentation for the CIO IT Executive Dashboard.

---

## Table of Contents

- [Backend Deployment](#backend-deployment)
  - [Node.js Hosting](#nodejs-hosting)
  - [SQLite Database Provisioning](#sqlite-database-provisioning)
  - [Backend Environment Variables](#backend-environment-variables)
- [Frontend Deployment](#frontend-deployment)
  - [Vercel Deployment](#vercel-deployment)
  - [Frontend Environment Variables](#frontend-environment-variables)
- [Docker Compose Deployment](#docker-compose-deployment)
  - [Self-Hosted Environments](#self-hosted-environments)
  - [Docker Environment Variables](#docker-environment-variables)
  - [Docker Volumes and Persistence](#docker-volumes-and-persistence)
  - [Docker Health Checks](#docker-health-checks)
- [CI/CD Integration](#cicd-integration)
  - [GitHub Actions — Backend](#github-actions--backend)
  - [GitHub Actions — Frontend](#github-actions--frontend)
  - [GitHub Actions — Full Pipeline](#github-actions--full-pipeline)
- [Production Deployment Checklist](#production-deployment-checklist)
- [Environment Variable Reference](#environment-variable-reference)
- [Reverse Proxy Configuration](#reverse-proxy-configuration)
- [Troubleshooting](#troubleshooting)

---

## Backend Deployment

### Node.js Hosting

The backend is a standard Express.js application that can be deployed to any Node.js hosting provider (e.g., AWS EC2, Azure App Service, Google Cloud Run, Railway, Render, DigitalOcean App Platform).

#### Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x
- Persistent file system for SQLite database (or a mounted volume)

#### Steps

1. **Clone the repository and navigate to the backend directory:**

   ```bash
   git clone <repository-url>
   cd cio-it-executive-dashboard/backend
   ```

2. **Install production dependencies:**

   ```bash
   npm ci --omit=dev
   ```

3. **Create the `.env` file from the example:**

   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables** (see [Backend Environment Variables](#backend-environment-variables)):

   ```bash
   # Edit .env with production values
   PORT=3001
   DATABASE_PATH=./data/dashboard.db
   CORS_ORIGIN=https://your-frontend-domain.com
   NODE_ENV=production
   ```

5. **Seed the database** (first-time setup only — the server also auto-seeds on start if the database is empty):

   ```bash
   npm run seed
   ```

6. **Start the server:**

   ```bash
   npm start
   ```

   The server will:
   - Initialize the database schema (if tables do not exist)
   - Seed mock data (if the database is empty)
   - Listen on the configured `PORT` (default: 3001)

7. **Verify the deployment:**

   ```bash
   curl https://your-backend-domain.com/api/health
   ```

   Expected response:

   ```json
   {
     "success": true,
     "data": {
       "status": "ok",
       "timestamp": "2024-12-01T00:00:00.000Z",
       "uptime": 12.345
     }
   }
   ```

#### Process Management

For production, use a process manager to keep the server running:

- **PM2:**

  ```bash
  npm install -g pm2
  pm2 start src/server.js --name cio-dashboard-backend
  pm2 save
  pm2 startup
  ```

- **systemd** (Linux):

  ```ini
  [Unit]
  Description=CIO Dashboard Backend
  After=network.target

  [Service]
  Type=simple
  User=node
  WorkingDirectory=/opt/cio-dashboard/backend
  ExecStart=/usr/bin/node src/server.js
  Restart=on-failure
  RestartSec=10
  Environment=NODE_ENV=production
  Environment=PORT=3001
  Environment=DATABASE_PATH=./data/dashboard.db
  Environment=CORS_ORIGIN=https://your-frontend-domain.com

  [Install]
  WantedBy=multi-user.target
  ```

### SQLite Database Provisioning

The backend uses SQLite via `better-sqlite3` with WAL journal mode and foreign key enforcement.

#### Database Location

- Default path: `./data/dashboard.db` (relative to the backend directory)
- Configurable via the `DATABASE_PATH` environment variable
- The directory is created automatically if it does not exist

#### Database Initialization

The database is automatically initialized on server start:

1. **Schema creation**: All 10 tables are created if they do not exist (`CREATE TABLE IF NOT EXISTS`)
2. **Seed data**: If the `scorecard_metrics` table is empty, the server seeds all tables with mock data

#### Database Backup

For production environments, schedule regular backups of the SQLite database file:

```bash
# Simple file copy (safe with WAL mode)
cp ./data/dashboard.db ./backups/dashboard-$(date +%Y%m%d-%H%M%S).db

# Using SQLite backup command
sqlite3 ./data/dashboard.db ".backup ./backups/dashboard-$(date +%Y%m%d-%H%M%S).db"
```

#### Database Persistence

- **Docker**: Use a named volume (see [Docker Volumes and Persistence](#docker-volumes-and-persistence))
- **Cloud hosting**: Ensure the file system is persistent (not ephemeral). If the hosting provider uses ephemeral storage (e.g., Heroku), consider mounting a persistent volume or migrating to a managed database
- **Kubernetes**: Use a PersistentVolumeClaim (PVC) mounted at the `DATABASE_PATH` directory

### Backend Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3001` | Port the Express server listens on |
| `DATABASE_PATH` | No | `./data/dashboard.db` | Path to the SQLite database file |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Allowed CORS origin (frontend URL) |
| `NODE_ENV` | No | `development` | Node environment (`development`, `production`, `test`) |

**Production notes:**

- Set `CORS_ORIGIN` to the exact frontend domain (e.g., `https://dashboard.example.com`). Do not use `*` in production.
- Set `NODE_ENV=production` for combined Morgan logging and optimized error messages.
- Ensure `PORT` does not conflict with other services on the host.

---

## Frontend Deployment

### Vercel Deployment

The frontend is a Next.js 15 application optimized for deployment on [Vercel](https://vercel.com/).

#### Steps

1. **Connect the repository to Vercel:**

   - Go to [vercel.com/new](https://vercel.com/new)
   - Import the Git repository
   - Set the **Root Directory** to `frontend`
   - Set the **Framework Preset** to `Next.js`

2. **Configure environment variables in the Vercel dashboard:**

   Navigate to **Project Settings → Environment Variables** and add:

   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://your-backend-domain.com/api` |
   | `NEXT_PUBLIC_APP_TITLE` | `CIO IT Executive Dashboard` |

   > **Important:** `NEXT_PUBLIC_API_URL` must point to the deployed backend API URL, including the `/api` path prefix.

3. **Deploy:**

   Vercel will automatically:
   - Install dependencies (`npm ci`)
   - Build the Next.js application (`npm run build`)
   - Deploy the standalone output

4. **Verify the deployment:**

   Open the Vercel deployment URL in your browser. The dashboard should load and fetch data from the backend API.

#### Vercel Configuration

The `frontend/vercel.json` file configures client-side routing:

```json
{
  "rewrites": [
    {
      "source": "/((?!api/).*)",
      "destination": "/"
    }
  ]
}
```

#### API Proxying

In development, Next.js rewrites in `next.config.mjs` proxy `/api/*` requests to the backend. In production on Vercel, the frontend makes direct requests to the backend URL specified by `NEXT_PUBLIC_API_URL`.

Ensure the backend's `CORS_ORIGIN` is set to the Vercel deployment URL.

### Frontend Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:3001/api` | Backend API URL (must include `/api` path) |
| `NEXT_PUBLIC_APP_TITLE` | No | `CIO IT Executive Dashboard` | Dashboard title displayed in the header |

**Production notes:**

- `NEXT_PUBLIC_*` variables are embedded at build time. Changing them requires a rebuild.
- `NEXT_PUBLIC_API_URL` must be an absolute URL accessible from the client browser (not an internal/private URL).

---

## Docker Compose Deployment

### Self-Hosted Environments

Docker Compose is the recommended approach for self-hosted deployments (on-premises servers, VMs, or cloud instances).

#### Prerequisites

- **Docker** >= 20.x
- **Docker Compose** >= 2.x

#### Steps

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd cio-it-executive-dashboard
   ```

2. **Create the root `.env` file** (optional — Docker Compose uses defaults from `docker-compose.yml`):

   ```bash
   cp .env.example .env
   ```

3. **Build and start both services:**

   ```bash
   docker compose up --build -d
   ```

   This will:
   - Build the backend container (Alpine Node.js, seed database, expose port 3001)
   - Build the frontend container (multi-stage build: deps → build → runner, expose port 3000)
   - Create a named volume `sqlite-data` for SQLite persistence
   - Configure health checks and service dependency management

4. **Verify the deployment:**

   ```bash
   # Check service status
   docker compose ps

   # Check backend health
   curl http://localhost:3001/api/health

   # Open frontend
   open http://localhost:3000
   ```

5. **View logs:**

   ```bash
   # All services
   docker compose logs -f

   # Backend only
   docker compose logs -f backend

   # Frontend only
   docker compose logs -f frontend
   ```

6. **Stop services:**

   ```bash
   docker compose down
   ```

7. **Stop services and remove volumes** (deletes database data):

   ```bash
   docker compose down -v
   ```

#### Rebuilding After Code Changes

```bash
docker compose up --build -d
```

#### Updating a Single Service

```bash
# Rebuild and restart only the backend
docker compose up --build -d backend

# Rebuild and restart only the frontend
docker compose up --build -d frontend
```

### Docker Environment Variables

Environment variables are configured in `docker-compose.yml`:

**Backend service:**

| Variable | Value | Description |
|---|---|---|
| `PORT` | `3001` | Express server port |
| `DATABASE_PATH` | `./data/dashboard.db` | SQLite database path (inside container) |
| `CORS_ORIGIN` | `http://localhost:3000` | Frontend URL for CORS |
| `NODE_ENV` | `production` | Node environment |

**Frontend service (build args and runtime):**

| Variable | Value | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://backend:3001/api` | Backend API URL (Docker internal network) |
| `NEXT_PUBLIC_APP_TITLE` | `CIO IT Executive Dashboard` | Dashboard title |

> **Note:** When deploying behind a reverse proxy, update `NEXT_PUBLIC_API_URL` to the public-facing backend URL and `CORS_ORIGIN` to the public-facing frontend URL.

### Docker Volumes and Persistence

The `docker-compose.yml` defines a named volume for SQLite data persistence:

```yaml
volumes:
  sqlite-data:
    driver: local
```

The backend service mounts this volume at `/app/data`:

```yaml
volumes:
  - sqlite-data:/app/data
```

This ensures the SQLite database survives container restarts and rebuilds.

#### Backing Up Docker Volume Data

```bash
# Create a backup of the SQLite database from the Docker volume
docker compose exec backend cp /app/data/dashboard.db /app/data/dashboard-backup.db
docker compose cp backend:/app/data/dashboard-backup.db ./backups/

# Or directly copy the database file
docker compose cp backend:/app/data/dashboard.db ./backups/dashboard-$(date +%Y%m%d-%H%M%S).db
```

### Docker Health Checks

The backend container includes a health check:

```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=15s \
  CMD node -e "fetch('http://localhost:3001/api/health').then(r => { if (!r.ok) process.exit(1) }).catch(() => process.exit(1))"
```

The frontend service depends on the backend being healthy:

```yaml
depends_on:
  backend:
    condition: service_healthy
```

---

## CI/CD Integration

### GitHub Actions — Backend

Create `.github/workflows/backend.yml`:

```yaml
name: Backend CI

on:
  push:
    branches: [main]
    paths:
      - 'backend/**'
  pull_request:
    branches: [main]
    paths:
      - 'backend/**'

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [20.x]

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json

      - name: Install dependencies
        working-directory: backend
        run: npm ci

      - name: Run linter
        working-directory: backend
        run: npx eslint src/ --ext .js

      - name: Run tests
        working-directory: backend
        run: npm test
        env:
          NODE_ENV: test
          DATABASE_PATH: ./data/test-dashboard.db
          PORT: 3001
          CORS_ORIGIN: http://localhost:3000

  build:
    runs-on: ubuntu-latest
    needs: test

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Build Docker image
        working-directory: backend
        run: docker build -t cio-dashboard-backend .
```

### GitHub Actions — Frontend

Create `.github/workflows/frontend.yml`:

```yaml
name: Frontend CI

on:
  push:
    branches: [main]
    paths:
      - 'frontend/**'
  pull_request:
    branches: [main]
    paths:
      - 'frontend/**'

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [20.x]

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json

      - name: Install dependencies
        working-directory: frontend
        run: npm ci

      - name: Run linter
        working-directory: frontend
        run: npm run lint

      - name: Run tests
        working-directory: frontend
        run: npm test
        env:
          NEXT_PUBLIC_API_URL: http://localhost:3001/api
          NEXT_PUBLIC_APP_TITLE: CIO IT Executive Dashboard

  build:
    runs-on: ubuntu-latest
    needs: test

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 20.x
        uses: actions/setup-node@v4
        with:
          node-version: 20.x
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json

      - name: Install dependencies
        working-directory: frontend
        run: npm ci

      - name: Build Next.js application
        working-directory: frontend
        run: npm run build
        env:
          NEXT_PUBLIC_API_URL: http://localhost:3001/api
          NEXT_PUBLIC_APP_TITLE: CIO IT Executive Dashboard
```

### GitHub Actions — Full Pipeline

Create `.github/workflows/deploy.yml` for a combined deployment pipeline:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20.x
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json
      - run: npm ci
        working-directory: backend
      - run: npm test
        working-directory: backend
        env:
          NODE_ENV: test
          DATABASE_PATH: ./data/test-dashboard.db
          PORT: 3001
          CORS_ORIGIN: http://localhost:3000

  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20.x
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci
        working-directory: frontend
      - run: npm test
        working-directory: frontend
        env:
          NEXT_PUBLIC_API_URL: http://localhost:3001/api
          NEXT_PUBLIC_APP_TITLE: CIO IT Executive Dashboard

  deploy-backend:
    runs-on: ubuntu-latest
    needs: [test-backend]
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      # Add your backend deployment steps here:
      # - Docker push to registry
      # - SSH deploy to server
      # - Cloud provider CLI deploy
      # Example for Docker Hub:
      # - name: Login to Docker Hub
      #   uses: docker/login-action@v3
      #   with:
      #     username: ${{ secrets.DOCKER_USERNAME }}
      #     password: ${{ secrets.DOCKER_PASSWORD }}
      # - name: Build and push
      #   uses: docker/build-push-action@v5
      #   with:
      #     context: ./backend
      #     push: true
      #     tags: your-org/cio-dashboard-backend:latest

  deploy-frontend:
    runs-on: ubuntu-latest
    needs: [test-frontend]
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      # Vercel auto-deploys from Git — no manual step needed if connected.
      # For manual Vercel deployment:
      # - name: Deploy to Vercel
      #   uses: amondnet/vercel-action@v25
      #   with:
      #     vercel-token: ${{ secrets.VERCEL_TOKEN }}
      #     vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
      #     vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
      #     working-directory: ./frontend
      #     vercel-args: '--prod'
```

#### Required GitHub Secrets

| Secret | Description |
|---|---|
| `DOCKER_USERNAME` | Docker Hub username (for Docker-based deployments) |
| `DOCKER_PASSWORD` | Docker Hub password or access token |
| `VERCEL_TOKEN` | Vercel personal access token (for manual Vercel deployments) |
| `VERCEL_ORG_ID` | Vercel organization ID |
| `VERCEL_PROJECT_ID` | Vercel project ID |

---

## Production Deployment Checklist

### Pre-Deployment

- [ ] **Environment variables** are configured for both backend and frontend
- [ ] **`NODE_ENV`** is set to `production` for the backend
- [ ] **`CORS_ORIGIN`** is set to the exact frontend production URL (not `*`)
- [ ] **`NEXT_PUBLIC_API_URL`** points to the deployed backend API URL
- [ ] **Database path** is on persistent storage (not ephemeral)
- [ ] **All tests pass** (`npm test` in both `backend/` and `frontend/`)
- [ ] **Linting passes** (`npx eslint src/` in backend, `npm run lint` in frontend)
- [ ] **Dependencies are up to date** and free of critical vulnerabilities (`npm audit`)

### Backend

- [ ] Backend server starts without errors
- [ ] Database schema initializes successfully
- [ ] Database seeds with initial data (first run only)
- [ ] Health check endpoint responds: `GET /api/health` returns `200 OK`
- [ ] All API endpoints return valid JSON with `{ success: true, data: ... }` structure
- [ ] CORS headers are correctly set for the frontend origin
- [ ] Helmet security headers are active (verify with `curl -I`)
- [ ] Process manager (PM2, systemd, or Docker) is configured for auto-restart
- [ ] Graceful shutdown handles `SIGTERM` and `SIGINT` signals
- [ ] Database backup strategy is in place

### Frontend

- [ ] Next.js build completes without errors (`npm run build`)
- [ ] Application loads in the browser without console errors
- [ ] All dashboard widgets render data from the backend API
- [ ] Loading states display correctly while data is fetching
- [ ] Error states display correctly when API is unavailable
- [ ] Responsive layout works on mobile (< 768px), tablet (768px–1023px), and desktop (≥ 1024px)
- [ ] Skip-to-content link is functional for keyboard users
- [ ] RAG indicators show icon + text + color (not color alone)
- [ ] Charts include screen reader data table fallbacks

### Infrastructure

- [ ] HTTPS/TLS is configured for both backend and frontend
- [ ] DNS records point to the correct servers
- [ ] Reverse proxy (if used) correctly routes `/api/*` to the backend
- [ ] Firewall rules allow traffic on required ports (3000, 3001)
- [ ] Monitoring and alerting are configured (uptime checks, error tracking)
- [ ] Log aggregation is configured for both services
- [ ] Database backup schedule is active

### Post-Deployment

- [ ] Verify health check: `curl https://your-backend-domain.com/api/health`
- [ ] Verify frontend loads: open `https://your-frontend-domain.com` in browser
- [ ] Verify all dashboard sections render data
- [ ] Verify no CORS errors in browser console
- [ ] Verify no mixed content warnings (HTTP resources on HTTPS page)
- [ ] Run a quick accessibility check (keyboard navigation, screen reader)

---

## Environment Variable Reference

### Backend (`backend/.env`)

| Variable | Required | Default | Valid Values | Description |
|---|---|---|---|---|
| `PORT` | No | `3001` | `1`–`65535` | Port the Express server listens on |
| `DATABASE_PATH` | No | `./data/dashboard.db` | Any valid file path | Path to the SQLite database file |
| `CORS_ORIGIN` | No | `http://localhost:3000` | URL string | Allowed CORS origin (frontend URL) |
| `NODE_ENV` | No | `development` | `development`, `production`, `test` | Node environment mode |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Scope | Description |
|---|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:3001/api` | Client + Server | Backend API base URL (must include `/api`) |
| `NEXT_PUBLIC_APP_TITLE` | No | `CIO IT Executive Dashboard` | Client + Server | Dashboard title displayed in the header |

### Docker Compose (`docker-compose.yml`)

| Service | Variable | Value | Description |
|---|---|---|---|
| `backend` | `PORT` | `3001` | Express server port |
| `backend` | `DATABASE_PATH` | `./data/dashboard.db` | SQLite path inside container |
| `backend` | `CORS_ORIGIN` | `http://localhost:3000` | Frontend URL for CORS |
| `backend` | `NODE_ENV` | `production` | Node environment |
| `frontend` | `NEXT_PUBLIC_API_URL` | `http://backend:3001/api` | Backend URL (Docker network) |
| `frontend` | `NEXT_PUBLIC_APP_TITLE` | `CIO IT Executive Dashboard` | Dashboard title |

---

## Reverse Proxy Configuration

When deploying behind a reverse proxy (e.g., Nginx, Caddy, Apache), configure routing as follows:

### Nginx Example

```nginx
server {
    listen 80;
    server_name dashboard.example.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name dashboard.example.com;

    ssl_certificate /etc/ssl/certs/dashboard.example.com.crt;
    ssl_certificate_key /etc/ssl/private/dashboard.example.com.key;

    # Frontend (Next.js)
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:3001/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

When using a reverse proxy that serves both frontend and backend on the same domain:

- Set `NEXT_PUBLIC_API_URL` to `/api` (relative path) or `https://dashboard.example.com/api`
- Set `CORS_ORIGIN` to `https://dashboard.example.com`

### Caddy Example

```
dashboard.example.com {
    handle /api/* {
        reverse_proxy localhost:3001
    }

    handle {
        reverse_proxy localhost:3000
    }
}
```

---

## Troubleshooting

### Backend Issues

| Issue | Cause | Solution |
|---|---|---|
| `EADDRINUSE` error on startup | Port already in use | Change `PORT` or stop the conflicting process |
| `SQLITE_CANTOPEN` error | Invalid database path or missing directory | Verify `DATABASE_PATH` and ensure the directory exists |
| CORS errors in browser | `CORS_ORIGIN` mismatch | Set `CORS_ORIGIN` to the exact frontend URL (including protocol) |
| Empty API responses | Database not seeded | Run `npm run seed` or restart the server (auto-seeds if empty) |
| `Invalid PORT value` error | Non-numeric or out-of-range port | Set `PORT` to a number between 1 and 65535 |
| `Invalid NODE_ENV value` error | Unsupported environment name | Set `NODE_ENV` to `development`, `production`, or `test` |

### Frontend Issues

| Issue | Cause | Solution |
|---|---|---|
| Dashboard shows loading indefinitely | Backend unreachable | Verify `NEXT_PUBLIC_API_URL` points to a running backend |
| API fetch errors in console | CORS or network issue | Check backend CORS config and network connectivity |
| Stale data after env var change | `NEXT_PUBLIC_*` vars are build-time | Rebuild the frontend after changing environment variables |
| 404 on page refresh (non-Vercel) | Missing SPA fallback routing | Configure reverse proxy to serve `index.html` for all routes |
| Build fails with module not found | Missing dependencies | Run `npm ci` to install all dependencies |

### Docker Issues

| Issue | Cause | Solution |
|---|---|---|
| Frontend container fails to start | Backend not healthy yet | The `depends_on` condition waits for backend health — check backend logs |
| Database data lost after rebuild | Volume not configured | Ensure `sqlite-data` volume is defined and mounted |
| Container exits immediately | Application crash | Check logs with `docker compose logs backend` |
| Port conflict | Host port already in use | Change the host port mapping in `docker-compose.yml` |
| Build cache issues | Stale Docker layers | Run `docker compose build --no-cache` |