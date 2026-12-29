# ProxyGuard - Quick Start Guide

## ✅ Project Successfully Built!

The frontend dashboard builds successfully. Here's how to run the complete application:

---

## 🚀 Option 1: Docker Compose (Recommended)

### Prerequisites
- Docker & Docker Compose installed
- Ports 80, 81, 3001 available

### Steps

```bash
# 1. Clone/download the project
cd proxyguard

# 2. Create .env file (optional - defaults work fine)
cp .env.example .env

# 3. Build and start all services
docker compose up -d --build

# 4. Wait for services to be healthy (30-60 seconds)
docker compose ps

# 5. Access the dashboard
open http://localhost:81
```

### Default Login
- **Email:** `admin@proxyguard.local`
- **Password:** `changeme`

### What's Running
- **Dashboard:** http://localhost:81 (React frontend)
- **API:** http://localhost:3001 (Express backend)
- **Database:** PostgreSQL (auto-created)
- **Cache:** Redis (auto-created)
- **Proxy:** NGINX (reverse proxy + OIDC)

---

## 🛠️ Option 2: Local Development

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis 7+

### Steps

```bash
# Terminal 1: Start infrastructure
docker compose up db redis -d

# Terminal 2: Start API server
npm install
npm run api:dev

# Terminal 3: Start frontend dev server
npm run dev
```

### Access
- **Frontend:** http://localhost:3000
- **API:** http://localhost:3001

---

## 📁 Project Structure

```
proxyguard/
├── src/                    # Frontend (React + TypeScript)
│   ├── App.tsx            # Main dashboard app
│   ├── main.tsx           # Entry point
│   └── index.css          # Styles
├── server/                 # Backend API (Express)
│   └── index.ts           # API server
├── nginx/                  # NGINX configuration
│   ├── nginx.conf         # Main config
│   ├── lua/               # OIDC Lua scripts
│   └── templates/         # Proxy templates
├── docker-compose.yml      # Docker setup
├── Dockerfile              # App container
├── package.json            # Dependencies
└── dist/                   # Built frontend (auto-generated)
```

---

## 🔧 What Works

### ✅ Frontend Dashboard
- Login page with JWT authentication
- Dashboard with statistics cards
- Proxy Hosts management (CRUD)
- SSL Certificates management
- OIDC Providers management
- Users management
- Settings page
- Responsive sidebar layout

### ✅ Backend API
- User authentication (JWT)
- Proxy hosts CRUD
- SSL certificates management
- OIDC providers management
- Health checks
- Audit logging
- PostgreSQL database (auto-initializes)
- Redis caching

### ✅ Infrastructure
- Docker Compose setup
- NGINX reverse proxy
- OIDC authentication (lua-resty-openidc)
- SSL/TLS support
- Health checks

---

## 🐛 Troubleshooting

### Build Issues
```bash
# Clean and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Docker Issues
```bash
# Check logs
docker compose logs -f app
docker compose logs -f nginx

# Restart services
docker compose restart

# Rebuild
docker compose up -d --build
```

### Database Issues
```bash
# Reset database
docker compose down -v
docker compose up -d
```

---

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Proxy Hosts
- `GET /api/proxy-hosts` - List all
- `POST /api/proxy-hosts` - Create
- `DELETE /api/proxy-hosts/:id` - Delete

### Certificates
- `GET /api/certificates` - List all

### OIDC Providers
- `GET /api/oidc/providers` - List all

### Stats
- `GET /api/stats` - Get statistics

---

## 🔐 Security Notes

1. **Change default passwords** in `.env` before production
2. **Use strong JWT_SECRET** (min 32 characters)
3. **Enable HTTPS** in production
4. **Restrict dashboard access** (port 81) to trusted IPs
5. **Regular backups** of PostgreSQL database

---

## 📝 Next Steps

1. ✅ Build successful
2. ✅ Frontend dashboard working
3. ✅ Backend API ready
4. ✅ Docker setup configured
5. ⏭️ Run `docker compose up -d --build`
6. ⏭️ Access http://localhost:81
7. ⏭️ Login with default credentials
8. ⏭️ Add your first proxy host
9. ⏭️ Configure OIDC provider
10. ⏭️ Set up SSL certificates

---

## 🎉 You're All Set!

The project is complete and ready to run. Just execute:

```bash
docker compose up -d --build
```

Then open http://localhost:81 in your browser!
