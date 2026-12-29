# Configuration Reference

## Environment Variables

### Core Settings

| Variable | Default | Description |
|----------|---------|-------------|
| `PG_DB_HOST` | `db` | PostgreSQL hostname |
| `PG_DB_PORT` | `5432` | PostgreSQL port |
| `PG_DB_NAME` | `proxyguard` | Database name |
| `PG_DB_USER` | `proxyguard` | Database user |
| `PG_DB_PASSWORD` | — | Database password (**required**) |
| `PG_REDIS_HOST` | `redis` | Redis hostname |
| `PG_REDIS_PORT` | `6379` | Redis port |
| `PG_REDIS_PASSWORD` | — | Redis password |
| `PG_ADMIN_EMAIL` | `admin@proxyguard.local` | Default admin email |
| `PG_ADMIN_PASSWORD` | `changeme` | Default admin password |
| `PG_SECRET_KEY` | — | Encryption key (**required**, min 32 chars) |
| `PG_BASE_URL` | `http://localhost:81` | Public URL of the dashboard |

### NGINX Settings

| Variable | Default | Description |
|----------|---------|-------------|
| `PG_NGINX_WORKER_PROCESSES` | `auto` | NGINX worker processes |
| `PG_NGINX_WORKER_CONNECTIONS` | `1024` | Max connections per worker |
| `PG_NGINX_CLIENT_MAX_BODY_SIZE` | `50m` | Max upload size |
| `PG_NGINX_PROXY_BUFFERS` | `8 4k/8k` | Proxy buffer configuration |
| `PG_NGINX_KEEPALIVE_TIMEOUT` | `60` | Keepalive timeout (seconds) |
| `PG_NGINX_DEFAULT_HOST` | `_` | Default server name |

### SSL/TLS Settings

| Variable | Default | Description |
|----------|---------|-------------|
| `PG_SSL_ENABLED` | `true` | Enable SSL management |
| `PG_SSL_AUTO_RENEW` | `true` | Auto-renew Let's Encrypt certs |
| `PG_SSL_RENEW_DAYS_BEFORE` | `30` | Days before expiry to renew |
| `PG_SSL_STAGING` | `false` | Use Let's Encrypt staging |
| `PG_SSL_EMAIL` | — | Let's Encrypt account email |
| `PG_SSL_PROTOCOLS` | `TLSv1.2 TLSv1.3` | Allowed TLS protocols |
| `PG_SSL_CIPHERS` | (modern) | TLS cipher suite |
| `PG_SSL_HSTS_MAX_AGE` | `31536000` | HSTS max-age |

### OIDC Settings

| Variable | Default | Description |
|----------|---------|-------------|
| `PG_OIDC_ENABLED` | `true` | Enable OIDC module |
| `PG_OIDC_SESSION_TIMEOUT` | `3600` | Default session timeout |
| `PG_OIDC_COOKIE_SECURE` | `true` | Secure cookie flag |
| `PG_OIDC_COOKIE_HTTPONLY` | `true` | HttpOnly cookie flag |
| `PG_OIDC_COOKIE_SAMESITE` | `Lax` | SameSite cookie attribute |
| `PG_OIDC_LOG_LEVEL` | `info` | OIDC log level |
| `PG_OIDC_DISCOVERY_CACHE_TTL` | `3600` | Discovery doc cache (seconds) |
| `PG_OIDC_JWKS_CACHE_TTL` | `3600` | JWKS cache (seconds) |

### Rate Limiting

| Variable | Default | Description |
|----------|---------|-------------|
| `PG_RATE_LIMIT_ENABLED` | `true` | Enable rate limiting |
| `PG_RATE_LIMIT_RPS` | `10` | Requests per second |
| `PG_RATE_LIMIT_BURST` | `20` | Burst allowance |
| `PG_RATE_LIMIT_ZONE_SIZE` | `10m` | Rate limit zone size |

### Logging

| Variable | Default | Description |
|----------|---------|-------------|
| `PG_LOG_LEVEL` | `info` | Application log level |
| `PG_LOG_FORMAT` | `json` | Log format (json, text) |
| `PG_ACCESS_LOG_PATH` | `/var/log/nginx/access.log` | NGINX access log |
| `PG_ERROR_LOG_PATH` | `/var/log/nginx/error.log` | NGINX error log |
| `PG_AUDIT_LOG_ENABLED` | `true` | Enable audit logging |

---

## Docker Compose Configuration

### Full Production Example

```yaml
version: "3.8"

services:
  proxyguard:
    image: proxyguard/proxyguard:latest
    container_name: proxyguard
    restart: unless-stopped
    ports:
      - "80:80"        # HTTP
      - "443:443"      # HTTPS
      - "81:81"        # Dashboard
    environment:
      # Database
      PG_DB_HOST: db
      PG_DB_PORT: 5432
      PG_DB_NAME: proxyguard
      PG_DB_USER: proxyguard
      PG_DB_PASSWORD: ${DB_PASSWORD}
      
      # Redis
      PG_REDIS_HOST: redis
      PG_REDIS_PORT: 6379
      PG_REDIS_PASSWORD: ${REDIS_PASSWORD}
      
      # Security
      PG_SECRET_KEY: ${SECRET_KEY}
      PG_ADMIN_EMAIL: admin@example.com
      PG_ADMIN_PASSWORD: ${ADMIN_PASSWORD}
      PG_BASE_URL: https://proxy.example.com
      
      # SSL
      PG_SSL_ENABLED: "true"
      PG_SSL_AUTO_RENEW: "true"
      PG_SSL_EMAIL: admin@example.com
      
      # OIDC
      PG_OIDC_ENABLED: "true"
      PG_OIDC_SESSION_TIMEOUT: "7200"
      
      # Logging
      PG_LOG_LEVEL: info
      PG_AUDIT_LOG_ENABLED: "true"
    volumes:
      - nginx_data:/etc/nginx/conf.d
      - ssl_data:/etc/letsencrypt
      - logs:/var/log/nginx
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - proxyguard-net

  db:
    image: postgres:15-alpine
    container_name: proxyguard-db
    restart: unless-stopped
    environment:
      POSTGRES_DB: proxyguard
      POSTGRES_USER: proxyguard
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U proxyguard"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - proxyguard-net

  redis:
    image: redis:7-alpine
    container_name: proxyguard-redis
    restart: unless-stopped
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "${REDIS_PASSWORD}", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - proxyguard-net

volumes:
  nginx_data:
  ssl_data:
  db_data:
  redis_data:
  logs:

networks:
  proxyguard-net:
    driver: bridge
```

---

## Proxy Host Configuration

### HTTP Proxy

```json
{
  "domain_names": ["app.example.com"],
  "forward_scheme": "http",
  "forward_host": "192.168.1.100",
  "forward_port": 8080,
  "enabled": true,
  "ssl_forced": false,
  "http2_support": false,
  "block_exploits": true,
  "caching_enabled": false,
  "allow_websocket_upgrade": true,
  "access_list_id": null,
  "certificate_id": null,
  "custom_locations": [],
  "meta": {
    "description": "My Application"
  }
}
```

### HTTPS Proxy with SSL

```json
{
  "domain_names": ["app.example.com"],
  "forward_scheme": "https",
  "forward_host": "192.168.1.100",
  "forward_port": 8443,
  "enabled": true,
  "ssl_forced": true,
  "http2_support": true,
  "hsts_enabled": true,
  "hsts_subdomains": false,
  "block_exploits": true,
  "caching_enabled": true,
  "cache_duration": "1h",
  "allow_websocket_upgrade": true,
  "certificate_id": 1,
  "custom_locations": [],
  "meta": {
    "description": "Secure Application"
  }
}
```

### Proxy with OIDC Protection

```json
{
  "domain_names": ["protected.example.com"],
  "forward_scheme": "http",
  "forward_host": "192.168.1.100",
  "forward_port": 3000,
  "enabled": true,
  "ssl_forced": true,
  "certificate_id": 1,
  "oidc": {
    "enabled": true,
    "provider_id": 1,
    "scopes": "openid profile email groups",
    "session_timeout": 3600,
    "bypass_urls": ["/health", "/api/public/*"],
    "access_rules": [
      {
        "claim": "groups",
        "operator": "contains_any",
        "values": ["app-users", "admins"]
      }
    ],
    "headers": [
      {
        "header": "X-User-Email",
        "claim": "email"
      },
      {
        "header": "X-User-Name",
        "claim": "name"
      }
    ]
  }
}
```

---

## NGINX Template Variables

When generating NGINX configurations, the following template variables are available:

| Variable | Description |
|----------|-------------|
| `{{SERVER_NAME}}` | Space-separated domain names |
| `{{PROXY_PROTOCOL}}` | Forward scheme (http/https) |
| `{{PROXY_HOST}}` | Upstream hostname |
| `{{PROXY_PORT}}` | Upstream port |
| `{{SSL_CERT_PATH}}` | Path to SSL certificate |
| `{{SSL_KEY_PATH}}` | Path to SSL private key |
| `{{ACCESS_LIST}}` | Access control directives |
| `{{RATE_LIMIT}}` | Rate limiting directives |
| `{{CUSTOM_DIRECTIVES}}` | Custom NGINX directives |
| `{{OIDC_CONFIG}}` | OIDC configuration block |
| `{{WEBSOCKET_CONFIG}}` | WebSocket upgrade config |

---

## Custom NGINX Snippets

You can add custom NGINX configuration to any proxy host:

### Server-Level Snippet

```nginx
# Added inside the server {} block
add_header X-Custom-Header "value";
proxy_set_header X-Request-ID $request_id;
```

### Location-Level Snippet

```nginx
# Added inside the location / {} block
proxy_read_timeout 300s;
proxy_send_timeout 300s;
client_max_body_size 100m;
```

### Before Server Snippet

```nginx
# Added before the server {} block
upstream my_backend {
    server 192.168.1.100:8080;
    server 192.168.1.101:8080 backup;
}
```
