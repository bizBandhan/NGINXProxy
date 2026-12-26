# ProxyGuard

**A modern NGINX-based reverse proxy manager with built-in OpenID Connect (OIDC) authentication.**

![ProxyGuard](https://img.shields.io/badge/version-1.0.0-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Docker](https://img.shields.io/badge/docker-ready-blue)

---

## Overview

ProxyGuard is a self-hosted reverse proxy management solution that combines the power of NGINX with seamless OpenID Connect (OIDC) authentication. It provides a beautiful web-based dashboard to manage proxy hosts, SSL certificates, access control, and authentication flows — all without touching a single config file.

### Key Features

- 🌐 **Reverse Proxy Management** — Manage multiple proxy hosts with a clean UI
- 🔐 **OIDC Authentication** — Protect any proxied service with OpenID Connect
- 📜 **SSL/TLS Certificates** — Automatic Let's Encrypt certificate provisioning
- 🛡️ **Access Control** — IP whitelisting, rate limiting, and user/group-based access
- 📊 **Monitoring & Logs** — Real-time traffic monitoring and request logging
- 🐳 **Docker-Native** — Built from the ground up for containerized deployments
- 🔌 **REST API** — Full API for automation and integration
- 🎨 **Modern Dashboard** — React-based admin panel with real-time updates

---

## Quick Start

### Using Docker Compose

```bash
# Clone the repository
git clone https://github.com/your-org/proxyguard.git
cd proxyguard

# Start the services
docker compose up -d

# Access the dashboard
open http://localhost:81
```

### Default Credentials

| Field    | Value                |
|----------|----------------------|
| Email    | `admin@proxyguard.local` |
| Password | `changeme`           |

> ⚠️ **Important:** Change the default credentials immediately after first login.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    ProxyGuard System                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐ │
│  │   Dashboard   │    │   REST API   │    │  Worker   │ │
│  │  (React SPA)  │◄──►│  (Express)   │◄──►│  (Bull)   │ │
│  └──────────────┘    └──────┬───────┘    └───────────┘ │
│                              │                           │
│                       ┌──────▼───────┐                   │
│                       │   Database   │                   │
│                       │  (PostgreSQL)│                   │
│                       └──────┬───────┘                   │
│                              │                           │
│  ┌───────────────────────────▼────────────────────────┐ │
│  │              NGINX + lua-resty-openidc              │ │
│  │  ┌─────────┐ ┌──────────┐ ┌────────────────────┐  │ │
│  │  │ Proxy   │ │  SSL/TLS │ │  OIDC Auth Module  │  │ │
│  │  │ Manager │ │ Manager  │ │  (lua-resty-oidc)  │  │ │
│  │  └─────────┘ └──────────┘ └────────────────────┘  │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## Documentation

| Document | Description |
|----------|-------------|
| [Architecture](docs/ARCHITECTURE.md) | System architecture and design decisions |
| [Configuration](docs/CONFIGURATION.md) | Full configuration reference |
| [OIDC Setup](docs/OIDC.md) | OpenID Connect provider setup guide |
| [API Reference](docs/API.md) | REST API documentation |
| [Deployment](docs/DEPLOYMENT.md) | Production deployment guide |
| [Development](docs/DEVELOPMENT.md) | Local development setup |

---

## Technology Stack

| Component | Technology |
|-----------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express.js, TypeScript |
| Proxy | NGINX with OpenResty + lua-resty-openidc |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| Queue | BullMQ |
| Containerization | Docker, Docker Compose |
| SSL | Let's Encrypt / Certbot |

---

## Supported OIDC Providers

ProxyGuard supports any standards-compliant OpenID Connect provider:

- ✅ Keycloak
- ✅ Auth0
- ✅ Okta
- ✅ Azure AD (Entra ID)
- ✅ Google Identity Platform
- ✅ GitLab OIDC
- ✅ Authentik
- ✅ Zitadel
- ✅ Custom OIDC providers

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

---

## Security

If you discover a security vulnerability, please email security@proxyguard.dev instead of opening a public issue.
