# Database Schema

## Overview

ProxyGuard uses PostgreSQL 15 as its primary data store. Below is the complete database schema.

---

## Tables

### proxy_hosts

Main table for reverse proxy configurations.

```sql
CREATE TABLE proxy_hosts (
    id SERIAL PRIMARY KEY,
    domain_names TEXT[] NOT NULL,
    forward_scheme VARCHAR(10) NOT NULL DEFAULT 'http',
    forward_host VARCHAR(255) NOT NULL,
    forward_port INTEGER NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT true,
    ssl_forced BOOLEAN NOT NULL DEFAULT false,
    http2_support BOOLEAN NOT NULL DEFAULT false,
    hsts_enabled BOOLEAN NOT NULL DEFAULT false,
    hsts_subdomains BOOLEAN NOT NULL DEFAULT false,
    block_exploits BOOLEAN NOT NULL DEFAULT true,
    caching_enabled BOOLEAN NOT NULL DEFAULT false,
    cache_duration VARCHAR(10) DEFAULT '1m',
    allow_websocket_upgrade BOOLEAN NOT NULL DEFAULT false,
    certificate_id INTEGER REFERENCES ssl_certificates(id),
    access_list_id INTEGER REFERENCES access_lists(id),
    advanced_config TEXT DEFAULT '',
    meta JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_proxy_hosts_domains ON proxy_hosts USING GIN(domain_names);
CREATE INDEX idx_proxy_hosts_enabled ON proxy_hosts(enabled);
```

### ssl_certificates

Stores SSL/TLS certificate information.

```sql
CREATE TABLE ssl_certificates (
    id SERIAL PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,  -- 'letsencrypt', 'custom', 'none'
    friendly_name VARCHAR(255),
    domains TEXT[] NOT NULL,
    cert_path VARCHAR(512),
    key_path VARCHAR(512),
    expires_at TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL DEFAULT 'active',  -- 'active', 'expired', 'pending', 'error'
    auto_renew BOOLEAN NOT NULL DEFAULT true,
    meta JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ssl_certificates_status ON ssl_certificates(status);
CREATE INDEX idx_ssl_certificates_expires ON ssl_certificates(expires_at);
```

### oidc_providers

Configured OpenID Connect identity providers.

```sql
CREATE TABLE oidc_providers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,  -- 'keycloak', 'auth0', 'okta', 'azure', 'google', 'custom'
    discovery_url VARCHAR(512) NOT NULL,
    client_id VARCHAR(255) NOT NULL,
    client_secret_encrypted TEXT NOT NULL,
    scopes VARCHAR(512) NOT NULL DEFAULT 'openid profile email',
    pkce_enabled BOOLEAN NOT NULL DEFAULT true,
    token_validation VARCHAR(20) NOT NULL DEFAULT 'local',  -- 'local', 'remote', 'both'
    jwks_uri VARCHAR(512),
    userinfo_endpoint VARCHAR(512),
    end_session_endpoint VARCHAR(512),
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    last_tested_at TIMESTAMPTZ,
    meta JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_oidc_providers_status ON oidc_providers(status);
```

### oidc_protected_apps

Maps proxy hosts to OIDC configurations.

```sql
CREATE TABLE oidc_protected_apps (
    id SERIAL PRIMARY KEY,
    proxy_host_id INTEGER NOT NULL REFERENCES proxy_hosts(id) ON DELETE CASCADE,
    provider_id INTEGER NOT NULL REFERENCES oidc_providers(id),
    enabled BOOLEAN NOT NULL DEFAULT true,
    session_timeout INTEGER NOT NULL DEFAULT 3600,
    bypass_urls TEXT[] DEFAULT '{}',
    access_rules JSONB DEFAULT '[]',
    header_mappings JSONB DEFAULT '[]',
    logout_url VARCHAR(255) DEFAULT '/logout',
    post_logout_redirect VARCHAR(255) DEFAULT '/',
    custom_login_page JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(proxy_host_id)
);

CREATE INDEX idx_oidc_apps_proxy_host ON oidc_protected_apps(proxy_host_id);
CREATE INDEX idx_oidc_apps_provider ON oidc_protected_apps(provider_id);
```

### users

Admin users for the ProxyGuard dashboard.

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',  -- 'admin', 'user', 'viewer'
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### permissions

User permissions (RBAC).

```sql
CREATE TABLE permissions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    resource VARCHAR(100) NOT NULL,  -- 'proxy_hosts', 'certificates', 'oidc', 'users', 'settings'
    action VARCHAR(50) NOT NULL,     -- 'read', 'write', 'delete', 'admin'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(user_id, resource, action)
);

CREATE INDEX idx_permissions_user ON permissions(user_id);
```

### access_lists

IP-based access control lists.

```sql
CREATE TABLE access_lists (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    satisfy_any BOOLEAN NOT NULL DEFAULT false,
    pass_auth BOOLEAN NOT NULL DEFAULT false,
    meta JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE access_list_items (
    id SERIAL PRIMARY KEY,
    access_list_id INTEGER NOT NULL REFERENCES access_lists(id) ON DELETE CASCADE,
    address VARCHAR(255) NOT NULL,
    directive VARCHAR(10) NOT NULL DEFAULT 'allow',  -- 'allow', 'deny'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_access_list_items_list ON access_list_items(access_list_id);
```

### audit_logs

Audit trail for all administrative actions.

```sql
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(100) NOT NULL,       -- 'proxy_host.create', 'certificate.delete', etc.
    object_type VARCHAR(100),
    object_id INTEGER,
    metadata JSONB DEFAULT '{}',
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_object ON audit_logs(object_type, object_id);
```

### settings

System-wide settings (key-value store).

```sql
CREATE TABLE settings (
    key VARCHAR(255) PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### redirection_hosts

URL redirection rules.

```sql
CREATE TABLE redirection_hosts (
    id SERIAL PRIMARY KEY,
    domain_names TEXT[] NOT NULL,
    forward_scheme VARCHAR(10) NOT NULL DEFAULT 'https',
    forward_host VARCHAR(255) NOT NULL,
    forward_port INTEGER NOT NULL DEFAULT 443,
    forward_path VARCHAR(512) DEFAULT '/',
    permanent_redirect BOOLEAN NOT NULL DEFAULT false,
    enabled BOOLEAN NOT NULL DEFAULT true,
    ssl_forced BOOLEAN NOT NULL DEFAULT false,
    certificate_id INTEGER REFERENCES ssl_certificates(id),
    meta JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_redirection_hosts_domains ON redirection_hosts USING GIN(domain_names);
```

### dead_hosts

Archived/deleted proxy hosts (soft delete).

```sql
CREATE TABLE dead_hosts (
    id SERIAL PRIMARY KEY,
    original_type VARCHAR(50) NOT NULL,  -- 'proxy_host', 'redirection'
    original_id INTEGER NOT NULL,
    domain_names TEXT[] NOT NULL,
    config JSONB NOT NULL,
    deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_by INTEGER REFERENCES users(id)
);
```

### api_tokens

API authentication tokens.

```sql
CREATE TABLE api_tokens (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    scopes TEXT[] NOT NULL DEFAULT '{}',
    last_used_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_api_tokens_user ON api_tokens(user_id);
CREATE INDEX idx_api_tokens_hash ON api_tokens(token_hash);
```

---

## Relationships Diagram

```
proxy_hosts ──┬── ssl_certificates (certificate_id)
              ├── access_lists (access_list_id)
              └── oidc_protected_apps (1:1)
                    └── oidc_providers (provider_id)

users ──┬── permissions (1:N)
        ├── audit_logs (1:N)
        └── api_tokens (1:N)

access_lists ── access_list_items (1:N)
```

---

## Migrations

Database migrations are managed using SQL files in the `database/migrations/` directory.

```bash
# Create migration
npm run db:migrate:create -- --name add_feature

# Run migrations
npm run db:migrate

# Rollback
npm run db:migrate:rollback
```
