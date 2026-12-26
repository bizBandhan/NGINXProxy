# System Architecture

## Overview

ProxyGuard follows a modular, containerized architecture designed for scalability, security, and ease of maintenance. The system is composed of several independent services that communicate through well-defined interfaces.

## High-Level Architecture

```
                         ┌─────────────┐
                         │   Browser   │
                         └──────┬──────┘
                                │
                    ┌───────────▼───────────┐
                    │     NGINX Gateway      │
                    │  (OpenResty + OIDC)    │
                    ├───────────────────────┤
                    │ • TLS Termination      │
                    │ • OIDC Auth Flow       │
                    │ • Reverse Proxy        │
                    │ • Rate Limiting        │
                    │ • Access Control       │
                    └─────┬─────────┬───────┘
                          │         │
              ┌───────────▼──┐  ┌──▼───────────┐
              │  Dashboard   │  │  Backend API  │
              │  (Port 81)   │  │  (Port 3000)  │
              │  React SPA   │  │  Express.js   │
              └──────────────┘  └──────┬────────┘
                                       │
                          ┌────────────┼────────────┐
                          │            │            │
                    ┌─────▼─────┐ ┌───▼───┐ ┌─────▼─────┐
                    │ PostgreSQL│ │ Redis │ │  BullMQ   │
                    │  (Data)   │ │(Cache)│ │  (Queue)  │
                    └───────────┘ └───────┘ └───────────┘
```

## Component Details

### 1. NGINX Gateway (OpenResty)

The core proxy layer built on OpenResty (NGINX + Lua).

**Responsibilities:**
- TLS termination and certificate management
- OIDC authentication flow handling
- Reverse proxy routing
- Rate limiting and access control
- Request/response modification
- WebSocket proxying
- Health check endpoints

**Key Modules:**
- `lua-resty-openidc` — OIDC authentication library
- `lua-resty-http` — HTTP client for token validation
- `lua-resty-session` — Session management
- `lua-resty-lock` — Distributed locking for certificate renewal

**Configuration Flow:**
```
User creates proxy host via Dashboard
        │
        ▼
Backend API validates and stores config
        │
        ▼
BullMQ job triggers NGINX config generation
        │
        ▼
Config written to /etc/nginx/conf.d/
        │
        ▼
NGINX graceful reload (nginx -s reload)
```

### 2. Backend API (Node.js + Express)

The REST API server that manages all proxy configurations, users, and authentication.

**Responsibilities:**
- Proxy host CRUD operations
- SSL certificate management
- User and permission management
- OIDC provider configuration
- Audit logging
- Certificate renewal scheduling
- NGINX config generation

**Key Services:**

| Service | Description |
|---------|-------------|
| `ProxyHostService` | Manages proxy host configurations |
| `CertificateService` | Handles SSL/TLS certificates |
| `AuthService` | User authentication and sessions |
| `OIDCService` | OIDC provider management |
| `AuditService` | Audit log management |
| `NginxService` | NGINX config generation and reload |
| `UserService` | User and permission management |

### 3. Dashboard (React SPA)

A modern single-page application for managing the proxy.

**Responsibilities:**
- Proxy host management UI
- Certificate management UI
- OIDC provider configuration
- User management
- Real-time monitoring
- Audit log viewer

**State Management:** React Query for server state, Zustand for UI state

### 4. Database (PostgreSQL)

Stores all persistent configuration data.

**Schema Overview:**

```sql
-- Core tables
proxy_hosts          -- Proxy host configurations
ssl_certificates     -- Certificate records
oidc_providers       -- OIDC provider configurations
oidc_protected_apps  -- Apps protected by OIDC
users                -- Admin users
permissions          -- User permissions
audit_logs           -- Audit trail
access_lists         -- IP access control lists
dead_hosts           -- Archived proxy hosts
redirection_hosts    -- URL redirection rules
settings             -- System settings
```

### 5. Cache & Queue (Redis + BullMQ)

**Redis:**
- Session storage
- Rate limit counters
- Certificate renewal lock
- OIDC state/nonce storage
- NGINX reload coordination

**BullMQ:**
- Certificate renewal jobs
- NGINX config generation jobs
- Health check jobs
- Audit log cleanup jobs

---

## OIDC Authentication Flow

### Authorization Code Flow (with PKCE)

```
┌─────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────┐
│ Browser │     │ NGINX/OIDC   │     │ OIDC Provider│     │ Backend  │
└────┬────┘     └──────┬───────┘     └──────┬───────┘     └────┬─────┘
     │                 │                     │                   │
     │  1. Request     │                     │                   │
     │  protected app  │                     │                   │
     │────────────────►│                     │                   │
     │                 │                     │                   │
     │  2. 302 Redirect│                     │                   │
     │  to OIDC        │                     │                   │
     │◄────────────────│                     │                   │
     │                 │                     │                   │
     │  3. Authenticate│                     │                   │
     │────────────────────────────────────────►│                   │
     │                 │                     │                   │
     │  4. Auth Code   │                     │                   │
     │◄────────────────────────────────────────│                   │
     │                 │                     │                   │
     │  5. Callback    │                     │                   │
     │  with code      │                     │                   │
     │────────────────►│                     │                   │
     │                 │  6. Token Exchange  │                   │
     │                 │────────────────────►│                   │
     │                 │                     │                   │
     │                 │  7. ID/Access Token │                   │
     │                 │◄────────────────────│                   │
     │                 │                     │                   │
     │  8. Set Session │                     │                   │
     │  + Redirect     │                     │                   │
     │◄────────────────│                     │                   │
     │                 │                     │                   │
     │  9. Access App  │                     │                   │
     │──────────────────────────────────────────────────────────►│
     │                 │                     │                   │
```

### Token Validation

For each request to a protected app:
1. Check session cookie validity
2. Validate token expiration
3. Optionally validate token against OIDC provider (userinfo endpoint)
4. Check group/role claims against access rules
5. Forward request with optional header injection

---

## Data Flow

### Proxy Host Creation

```
Dashboard ──POST /api/proxy-hosts──► Backend API
                                         │
                                    Validate input
                                         │
                                    Store in PostgreSQL
                                         │
                                    Queue config generation
                                         │
                                    BullMQ Worker
                                         │
                                    Generate NGINX config
                                         │
                                    Write to filesystem
                                         │
                                    Reload NGINX
                                         │
                                    Return success
```

### Certificate Renewal

```
Scheduler (cron) ──► BullMQ: Check expiring certs
                          │
                     For each expiring cert:
                          │
                     Acquire Redis lock
                          │
                     Run certbot renew
                          │
                     Update certificate files
                          │
                     Reload NGINX
                          │
                     Update database
                          │
                     Release Redis lock
```

---

## Security Architecture

### Network Isolation

```
┌─────────────────────────────────────────────┐
│              Docker Network                  │
│                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  nginx   │  │  backend │  │   db     │  │
│  │ (public) │  │(internal)│  │(internal)│  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  │
│       │80,443       │3000         │5432     │
│  ┌────┴─────────────┴─────────────┴────┐   │
│  │         Internal Network             │   │
│  │  ┌──────────┐  ┌──────────────────┐  │   │
│  │  │  redis   │  │   dashboard      │  │   │
│  │  │(internal)│  │   (static files) │  │   │
│  │  │ 6379     │  │   served by nginx│  │   │
│  │  └──────────┘  └──────────────────┘  │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

### Security Layers

1. **Transport Security** — TLS 1.3, HSTS, OCSP stapling
2. **Authentication** — OIDC with PKCE, session encryption
3. **Authorization** — Role-based access control (RBAC)
4. **Input Validation** — Schema validation on all API inputs
5. **Rate Limiting** — Per-IP and per-user rate limits
6. **Audit Logging** — All administrative actions logged
7. **Secrets Management** — Environment variables, Docker secrets

---

## Scalability Considerations

### Horizontal Scaling

- Backend API: Stateless, can scale horizontally behind load balancer
- Dashboard: Static files, served by NGINX
- NGINX: Can run multiple instances with shared config
- PostgreSQL: Use read replicas for read-heavy workloads
- Redis: Use Redis Cluster for distributed caching

### Performance Optimizations

- NGINX config caching in Redis
- Certificate renewal batching
- Async config generation
- Connection pooling for database
- HTTP/2 and HTTP/3 support

---

## Future Architecture Enhancements

- [ ] Multi-node NGINX cluster with config sync
- [ ] Kubernetes operator for native K8s deployment
- [ ] Plugin system for custom authentication backends
- [ ] Webhook support for external integrations
- [ ] mTLS support for service-to-service communication
- [ ] GeoIP-based routing and access control
