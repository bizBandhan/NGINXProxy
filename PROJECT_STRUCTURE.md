# ProxyGuard - Project Structure Guide

## 🎯 Kya Banaya Hai?

Bhai, ab **poora ProxyGuard application** ban gaya hai! Sirf documentation nahi, actual working code bhi hai.

---

## 📁 Project Structure

```
proxyguard/
│
├── 📄 README.md                          # Main project documentation
├── 📄 docker-compose.yml                 # Complete Docker setup (sab kuch ek saath)
├── 📄 .env.example                       # Environment variables template
├── 📄 package.json                       # Root package (documentation site)
│
├── 📂 docs/                              # Documentation
│   ├── ARCHITECTURE.md                   # System architecture
│   ├── API.md                            # REST API reference
│   ├── CONFIGURATION.md                  # Configuration guide
│   ├── DATABASE.md                       # Database schema
│   ├── DEPLOYMENT.md                     # Production deployment
│   ├── DEVELOPMENT.md                    # Development guide
│   ├── NGINX_TEMPLATES.md               # NGINX config templates
│   └── OIDC.md                           # OIDC setup guide
│
├── 📂 apps/                              # Application code
│   │
│   ├── 📂 api/                           # Backend API (Node.js + Express)
│   │   ├── Dockerfile                    # API container
│   │   ├── package.json                  # API dependencies
│   │   ├── tsconfig.json                 # TypeScript config
│   │   └── src/
│   │       ├── index.ts                  # Express server entry point
│   │       ├── config.ts                 # Configuration management
│   │       ├── database/
│   │       │   ├── index.ts              # PostgreSQL connection + schema
│   │       │   └── redis.ts              # Redis connection
│   │       ├── middleware/
│   │       │   ├── auth.ts               # JWT authentication
│   │       │   └── error-handler.ts      # Error handling
│   │       ├── routes/
│   │       │   ├── auth.ts               # Login/logout endpoints
│   │       │   ├── proxy-hosts.ts        # Proxy host CRUD
│   │       │   ├── certificates.ts       # SSL certificate management
│   │       │   ├── oidc.ts               # OIDC provider management
│   │       │   ├── users.ts              # User management
│   │       │   └── stats.ts              # Statistics endpoint
│   │       └── utils/
│   │           └── logger.ts             # Winston logger
│   │
│   └── 📂 dashboard/                     # Frontend Dashboard (React)
│       ├── Dockerfile                    # Dashboard container
│       ├── package.json                  # Dashboard dependencies
│       ├── vite.config.ts                # Vite build config
│       ├── tailwind.config.js            # Tailwind CSS config
│       ├── tsconfig.json                 # TypeScript config
│       ├── index.html                    # HTML entry point
│       ├── nginx.conf                    # NGINX config for serving
│       └── src/
│           ├── main.tsx                  # React entry point
│           ├── App.tsx                   # Main app with routing
│           ├── index.css                 # Global styles
│           ├── components/
│           │   └── Layout.tsx            # Dashboard layout with sidebar
│           ├── pages/
│           │   ├── LoginPage.tsx         # Login page
│           │   ├── DashboardPage.tsx     # Main dashboard
│           │   ├── ProxyHostsPage.tsx    # Proxy hosts management
│           │   ├── CertificatesPage.tsx  # SSL certificates
│           │   ├── OIDCPage.tsx          # OIDC providers
│           │   ├── UsersPage.tsx         # User management
│           │   └── SettingsPage.tsx      # Settings page
│           ├── services/
│           │   ├── api.ts                # Axios API client
│           │   ├── auth.ts               # Auth service
│           │   ├── proxy-hosts.ts        # Proxy hosts service
│           │   ├── certificates.ts       # Certificates service
│           │   └── oidc.ts               # OIDC service
│           └── stores/
│               └── auth.ts               # Zustand auth store
│
├── 📂 nginx/                             # NGINX + OpenResty (OIDC)
│   ├── Dockerfile                        # OpenResty container
│   ├── docker-entrypoint.sh              # Container startup script
│   ├── nginx.conf                        # Main NGINX configuration
│   ├── templates/
│   │   └── proxy_host.conf.template      # Proxy host template
│   └── lua/
│       └── oidc.lua                      # OIDC authentication (lua-resty-openidc)
│
├── 📂 src/                               # Documentation Website (React)
│   ├── App.tsx                           # Interactive docs site
│   ├── main.tsx                          # Entry point
│   └── index.css                         # Styles
│
├── 📄 CONTRIBUTING.md                    # Contribution guidelines
├── 📄 CHANGELOG.md                       # Version history
├── 📄 SECURITY.md                        # Security policy
├── 📄 LICENSE                            # MIT License
└── 📄 .gitignore                         # Git ignore rules
```

---

## 🚀 Kaise Chalana Hai?

### Option 1: Docker Compose (Recommended)

```bash
# 1. Clone the project
git clone <repo-url>
cd proxyguard

# 2. Create .env file
cp .env.example .env
# Edit .env with your passwords

# 3. Build and start everything
docker compose up -d --build

# 4. Access the dashboard
open http://localhost:81
```

### Option 2: Local Development

```bash
# Terminal 1: Start infrastructure
docker compose up db redis -d

# Terminal 2: Start API
cd apps/api
npm install
npm run dev

# Terminal 3: Start Dashboard
cd apps/dashboard
npm install
npm run dev

# Access dashboard at http://localhost:5173
```

---

## 🔧 Components Overview

### 1. Backend API (`apps/api/`)
- **Technology:** Node.js + Express + TypeScript
- **Database:** PostgreSQL (auto-creates tables on startup)
- **Cache:** Redis (sessions, rate limiting)
- **Auth:** JWT tokens
- **Features:**
  - User authentication (login/logout)
  - Proxy host CRUD operations
  - SSL certificate management
  - OIDC provider configuration
  - Audit logging
  - Health checks

### 2. Frontend Dashboard (`apps/dashboard/`)
- **Technology:** React 18 + TypeScript + Tailwind CSS
- **State:** Zustand + React Query
- **Features:**
  - Login page with JWT auth
  - Dashboard with statistics
  - Proxy hosts management (create, edit, delete)
  - SSL certificates management
  - OIDC providers management
  - User management
  - Settings page
  - Responsive sidebar layout

### 3. NGINX Gateway (`nginx/`)
- **Technology:** OpenResty (NGINX + Lua)
- **OIDC:** lua-resty-openidc
- **Features:**
  - Reverse proxy routing
  - SSL/TLS termination
  - OIDC authentication flow
  - Dynamic config generation
  - WebSocket support
  - Health check endpoint

### 4. Documentation Website (`src/`)
- **Technology:** React + Tailwind CSS + Framer Motion
- **Features:**
  - Interactive documentation viewer
  - All docs in one place
  - Syntax-highlighted code blocks
  - Copy-to-clipboard functionality
  - Responsive sidebar navigation

---

## 📋 Default Credentials

| Service | URL | Username | Password |
|---------|-----|----------|----------|
| Dashboard | http://localhost:81 | admin@proxyguard.local | changeme |
| API | http://localhost:3000 | (use JWT token) | — |

> ⚠️ **IMPORTANT:** Change these immediately after first login!

---

## 🔐 OIDC Authentication Flow

```
User → NGINX → Check Session
                ↓ (no session)
            Redirect to OIDC Provider
                ↓
            User authenticates
                ↓
            Callback with auth code
                ↓
            Exchange code for tokens
                ↓
            Create session
                ↓
            Forward to backend app
```

The `nginx/lua/oidc.lua` file handles this entire flow using `lua-resty-openidc`.

---

## 📊 Database Schema

Auto-created tables:
- `users` — Admin users
- `proxy_hosts` — Reverse proxy configurations
- `ssl_certificates` — SSL/TLS certificates
- `oidc_providers` — OIDC identity providers
- `audit_logs` — Audit trail

---

## 🎯 Next Steps

1. **Change default passwords** in `.env`
2. **Configure your domain** in `PG_BASE_URL`
3. **Add OIDC provider** (Keycloak, Auth0, etc.)
4. **Create proxy hosts** for your services
5. **Set up SSL certificates** (Let's Encrypt)
6. **Configure firewall** to allow ports 80, 443, 81

---

## 🐛 Troubleshooting

```bash
# Check all containers
docker compose ps

# View logs
docker compose logs -f api
docker compose logs -f nginx
docker compose logs -f dashboard

# Restart a service
docker compose restart api

# Rebuild after code changes
docker compose up -d --build
```

---

## 📝 Summary

| Component | Status | Location |
|-----------|--------|----------|
| Backend API | ✅ Complete | `apps/api/` |
| Frontend Dashboard | ✅ Complete | `apps/dashboard/` |
| NGINX + OIDC | ✅ Complete | `nginx/` |
| Docker Compose | ✅ Complete | `docker-compose.yml` |
| Documentation | ✅ Complete | `docs/` |
| Documentation Website | ✅ Complete | `src/` |

**Ab sab ready hai! `docker compose up -d --build` karo aur chal jayega!** 🚀
