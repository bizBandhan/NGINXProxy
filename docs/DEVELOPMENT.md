# Development Guide

## Local Development Setup

This guide covers setting up ProxyGuard for local development.

---

## Prerequisites

- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 15+ (or use Docker)
- Redis 7+ (or use Docker)
- OpenResty (or use Docker)

---

## Project Structure

```
proxyguard/
├── apps/
│   ├── dashboard/          # React frontend
│   │   ├── src/
│   │   │   ├── components/ # Reusable UI components
│   │   │   ├── pages/      # Page components
│   │   │   ├── hooks/      # Custom React hooks
│   │   │   ├── services/   # API client services
│   │   │   ├── stores/     # State management
│   │   │   ├── types/      # TypeScript types
│   │   │   └── utils/      # Utility functions
│   │   ├── package.json
│   │   └── vite.config.ts
│   │
│   ├── api/                # Backend API server
│   │   ├── src/
│   │   │   ├── controllers/ # Route controllers
│   │   │   ├── services/   # Business logic
│   │   │   ├── models/     # Database models
│   │   │   ├── middleware/  # Express middleware
│   │   │   ├── routes/     # Route definitions
│   │   │   ├── utils/      # Utility functions
│   │   │   └── types/      # TypeScript types
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── worker/             # Background job worker
│       ├── src/
│       │   ├── jobs/       # Job definitions
│       │   └── processors/ # Job processors
│       └── package.json
│
├── nginx/                  # NGINX/OpenResty configuration
│   ├── conf.d/             # Dynamic proxy configs
│   ├── templates/          # Config templates
│   ├── lua/                # Lua scripts (OIDC)
│   │   ├── oidc.lua        # OIDC authentication handler
│   │   ├── session.lua     # Session management
│   │   └── utils.lua       # Utility functions
│   └── Dockerfile
│
├── database/
│   ├── migrations/         # SQL migration files
│   └── seeds/             # Development seed data
│
├── docker/
│   ├── docker-compose.dev.yml
│   └── docker-compose.prod.yml
│
├── docs/                   # Documentation
├── scripts/                # Utility scripts
├── package.json            # Root package.json (workspaces)
├── turbo.json              # Turborepo configuration
└── README.md
```

---

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/your-org/proxyguard.git
cd proxyguard

# Install dependencies (uses npm workspaces)
npm install
```

### 2. Start Infrastructure

```bash
# Start PostgreSQL, Redis, and OpenResty
docker compose -f docker/docker-compose.dev.yml up -d

# Verify services
docker compose -f docker/docker-compose.dev.yml ps
```

### 3. Setup Database

```bash
# Run migrations
npm run db:migrate

# Seed development data
npm run db:seed
```

### 4. Start Development Servers

```bash
# Start all services in development mode
npm run dev

# Or start individually:
npm run dev:dashboard   # Frontend (http://localhost:5173)
npm run dev:api         # Backend API (http://localhost:3000)
npm run dev:worker      # Background worker
```

---

## Development Workflow

### Frontend (Dashboard)

```bash
cd apps/dashboard

# Start dev server with hot reload
npm run dev

# Build for production
npm run build

# Type checking
npm run typecheck

# Linting
npm run lint

# Testing
npm run test
npm run test:watch
```

**Tech Stack:**
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- React Query for server state
- Zustand for client state
- Framer Motion for animations
- React Router for navigation

### Backend (API)

```bash
cd apps/api

# Start with hot reload (tsx watch)
npm run dev

# Build
npm run build

# Type checking
npm run typecheck

# Testing
npm run test
npm run test:watch
```

**Tech Stack:**
- Node.js with TypeScript
- Express.js for HTTP server
- Prisma for database ORM
- Zod for validation
- BullMQ for job queues
- JWT for authentication
- Winston for logging

### Worker

```bash
cd apps/worker

# Start worker
npm run dev
```

**Tech Stack:**
- BullMQ for job processing
- Shared services with API

---

## Database Development

### Running Migrations

```bash
# Create a new migration
npm run db:migrate:create -- --name add_new_feature

# Run pending migrations
npm run db:migrate

# Rollback last migration
npm run db:migrate:rollback

# Reset database (dev only)
npm run db:reset
```

### Migration File Format

```sql
-- migrations/20240101000000_add_new_feature.sql

-- Up
CREATE TABLE new_feature (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    config JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_new_feature_name ON new_feature(name);

-- Down (for rollback)
-- DROP TABLE IF EXISTS new_feature;
```

### Seed Data

```typescript
// database/seeds/development.ts
import { db } from '../src/database';

async function seed() {
  // Create test OIDC provider
  await db.oidcProviders.create({
    data: {
      name: 'Test Keycloak',
      type: 'keycloak',
      discovery_url: 'http://localhost:8080/realms/test',
      client_id: 'proxyguard-dev',
      client_secret: 'dev-secret',
      scopes: 'openid profile email groups',
    },
  });

  // Create test proxy hosts
  await db.proxyHosts.create({
    data: {
      domain_names: ['app1.localtest.me'],
      forward_scheme: 'http',
      forward_host: 'host.docker.internal',
      forward_port: 3001,
      enabled: true,
    },
  });

  console.log('✅ Development data seeded');
}

seed();
```

---

## NGINX/OpenResty Development

### Local NGINX with OIDC

```bash
# Build and run OpenResty with Lua OIDC module
cd nginx
docker build -t proxyguard-nginx-dev .

# Run with volume mounts for live editing
docker run -d \
  --name proxyguard-nginx-dev \
  -p 80:80 -p 443:443 \
  -v $(pwd)/conf.d:/etc/nginx/conf.d \
  -v $(pwd)/lua:/usr/local/openresty/nginx/lua \
  -v $(pwd)/templates:/etc/nginx/templates \
  proxyguard-nginx-dev
```

### Testing Config Changes

```bash
# Test NGINX configuration
docker exec proxyguard-nginx-dev nginx -t

# Reload NGINX
docker exec proxyguard-nginx-dev nginx -s reload

# View NGINX logs
docker logs -f proxyguard-nginx-dev
```

### Lua Development

```lua
-- nginx/lua/oidc.lua
local openidc = require("resty.openidc")

local _M = {}

function _M.authenticate()
    local opts = {
        redirect_uri = ngx.var.scheme .. "://" .. ngx.var.host .. "/callback",
        scope = "openid profile email",
        token_signing_alg_values_expected = { "RS256" },
        discovery = ngx.var.oidc_discovery_url,
        client_id = ngx.var.oidc_client_id,
        client_secret = ngx.var.oidc_client_secret,
        session = {
            secret = ngx.var.oidc_session_secret,
        }
    }

    local res, err = openidc.authenticate(opts)
    if err then
        ngx.status = 500
        ngx.say("Authentication error: ", err)
        ngx.exit(500)
    end

    if res.user then
        -- Inject headers
        ngx.req.set_header("X-OIDC-User-Email", res.user.email or "")
        ngx.req.set_header("X-OIDC-User-Name", res.user.name or "")
        
        -- Check access rules
        if not _M.check_access(res.user) then
            ngx.status = 403
            ngx.say("Access denied")
            ngx.exit(403)
        end
    end
end

function _M.check_access(user)
    -- Load access rules from Redis
    local rules = _M.get_access_rules(ngx.var.server_name)
    if not rules then return true end
    
    -- Evaluate rules
    for _, rule in ipairs(rules) do
        if not _M.evaluate_rule(rule, user) then
            return false
        end
    end
    return true
end

return _M
```

---

## Testing

### Unit Tests

```bash
# Run all unit tests
npm run test

# Run specific test file
npm run test -- --filter=proxy-host-service

# Run with coverage
npm run test:coverage
```

### Integration Tests

```bash
# Start test infrastructure
npm run test:infra:start

# Run integration tests
npm run test:integration

# Stop test infrastructure
npm run test:infra:stop
```

### E2E Tests

```bash
# Start all services
npm run dev

# Run E2E tests (Playwright)
npm run test:e2e

# Run with UI
npm run test:e2e:ui
```

### API Testing

```bash
# Test OIDC flow
npm run test:oidc

# Test certificate provisioning
npm run test:certificates

# Test proxy routing
npm run test:proxy
```

---

## Code Style

### Linting

```bash
# Lint all packages
npm run lint

# Fix auto-fixable issues
npm run lint:fix
```

### Formatting

```bash
# Format code
npm run format

# Check formatting
npm run format:check
```

### Pre-commit Hooks

Husky is configured with lint-staged:

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,yml}": ["prettier --write"],
    "*.sql": ["prettier --write"]
  }
}
```

---

## Debugging

### VS Code Configuration

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug API",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev:api:debug"],
      "console": "integratedTerminal",
      "skipFiles": ["<node_internals>/**"]
    },
    {
      "name": "Debug Dashboard",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/apps/dashboard/src"
    }
  ]
}
```

### Logging

```bash
# Enable debug logging
export PG_LOG_LEVEL=debug
export OIDC_LOG_LEVEL=debug

# View structured logs
npm run dev:api 2>&1 | jq .
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes with tests
4. Ensure all checks pass: `npm run check`
5. Commit with conventional commits: `git commit -m "feat: add my feature"`
6. Push and create a Pull Request

### Commit Convention

```
feat:     New feature
fix:      Bug fix
docs:     Documentation changes
style:    Code style changes
refactor: Code refactoring
test:     Test changes
chore:    Maintenance tasks
```
