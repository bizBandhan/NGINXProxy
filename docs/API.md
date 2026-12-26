# API Reference

## Base URL

```
http://localhost:3000/api
```

All API requests require authentication via session cookie or API token.

## Authentication

### Session-Based (Dashboard)

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "password"}'

# Response includes Set-Cookie header
# Use cookie in subsequent requests
```

### API Token

```bash
# Generate token via dashboard or API
curl -X POST http://localhost:3000/api/tokens \
  -H "Authorization: Bearer <session_token>" \
  -d '{"name": "CI/CD Token", "scopes": ["proxy_hosts:read", "proxy_hosts:write"]}'

# Use token in requests
curl http://localhost:3000/api/proxy-hosts \
  -H "Authorization: Bearer pgt_xxxxxxxxxxxx"
```

---

## Endpoints

### Authentication

#### POST /api/auth/login

Login and obtain a session.

**Request:**
```json
{
  "email": "admin@example.com",
  "password": "password"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "name": "Admin",
    "role": "admin",
    "created_at": "2024-01-01T00:00:00Z"
  },
  "expires_at": "2024-01-02T00:00:00Z"
}
```

#### POST /api/auth/logout

Logout and invalidate session.

**Response (204):** No content

#### GET /api/auth/me

Get current user info.

**Response (200):**
```json
{
  "id": 1,
  "email": "admin@example.com",
  "name": "Admin",
  "role": "admin",
  "permissions": ["*"],
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

### Proxy Hosts

#### GET /api/proxy-hosts

List all proxy hosts.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |
| `search` | string | Search by domain name |
| `enabled` | boolean | Filter by enabled status |
| `sort` | string | Sort field (domain_names, created_at) |
| `order` | string | Sort order (asc, desc) |

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "domain_names": ["app.example.com"],
      "forward_scheme": "http",
      "forward_host": "192.168.1.100",
      "forward_port": 8080,
      "enabled": true,
      "ssl_forced": true,
      "http2_support": true,
      "certificate_id": 1,
      "certificate": {
        "id": 1,
        "provider": "letsencrypt",
        "domains": ["app.example.com"],
        "expires_at": "2024-06-01T00:00:00Z"
      },
      "oidc": {
        "enabled": true,
        "provider_id": 1
      },
      "meta": {
        "description": "My Application"
      },
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "pages": 1
  }
}
```

#### POST /api/proxy-hosts

Create a new proxy host.

**Request:**
```json
{
  "domain_names": ["app.example.com"],
  "forward_scheme": "http",
  "forward_host": "192.168.1.100",
  "forward_port": 8080,
  "enabled": true,
  "ssl_forced": true,
  "http2_support": true,
  "certificate_id": 1,
  "allow_websocket_upgrade": true,
  "block_exploits": true,
  "caching_enabled": false,
  "access_list_id": null,
  "oidc": {
    "enabled": true,
    "provider_id": 1,
    "scopes": "openid profile email",
    "access_rules": [
      {
        "claim": "groups",
        "operator": "contains_any",
        "values": ["app-users"]
      }
    ],
    "headers": [
      {
        "header": "X-User-Email",
        "claim": "email"
      }
    ]
  },
  "custom_locations": [
    {
      "path": "/api",
      "forward_scheme": "http",
      "forward_host": "192.168.1.100",
      "forward_port": 3001
    }
  ],
  "advanced_config": "",
  "meta": {
    "description": "My Application"
  }
}
```

**Response (201):**
```json
{
  "id": 1,
  "domain_names": ["app.example.com"],
  "forward_scheme": "http",
  "forward_host": "192.168.1.100",
  "forward_port": 8080,
  "enabled": true,
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### GET /api/proxy-hosts/:id

Get a specific proxy host.

**Response (200):** Full proxy host object (see above)

#### PUT /api/proxy-hosts/:id

Update a proxy host.

**Request:** Same as POST, partial updates supported.

**Response (200):** Updated proxy host object

#### DELETE /api/proxy-hosts/:id

Delete a proxy host.

**Response (204):** No content

#### POST /api/proxy-hosts/:id/enable

Enable a proxy host.

**Response (200):**
```json
{ "enabled": true }
```

#### POST /api/proxy-hosts/:id/disable

Disable a proxy host.

**Response (200):**
```json
{ "enabled": false }
```

---

### SSL Certificates

#### GET /api/certificates

List all certificates.

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "provider": "letsencrypt",
      "domains": ["app.example.com", "api.example.com"],
      "expires_at": "2024-06-01T00:00:00Z",
      "status": "active",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### POST /api/certificates/letsencrypt

Request a new Let's Encrypt certificate.

**Request:**
```json
{
  "domains": ["app.example.com"],
  "email": "admin@example.com",
  "agree_tos": true
}
```

**Response (201):**
```json
{
  "id": 2,
  "provider": "letsencrypt",
  "domains": ["app.example.com"],
  "status": "pending",
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### POST /api/certificates/upload

Upload a custom certificate.

**Request (multipart/form-data):**
```
certificate: <file>
certificate_key: <file>
domains: "app.example.com"
```

**Response (201):** Certificate object

#### POST /api/certificates/:id/renew

Renew a certificate.

**Response (200):**
```json
{
  "status": "renewing",
  "message": "Certificate renewal has been queued"
}
```

#### DELETE /api/certificates/:id

Delete a certificate.

**Response (204):** No content

---

### OIDC Providers

#### GET /api/oidc/providers

List configured OIDC providers.

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Corporate Keycloak",
      "type": "keycloak",
      "discovery_url": "https://keycloak.example.com/realms/main",
      "client_id": "proxyguard",
      "scopes": "openid profile email groups",
      "status": "active",
      "protected_apps_count": 3,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### POST /api/oidc/providers

Create a new OIDC provider.

**Request:**
```json
{
  "name": "Corporate Keycloak",
  "type": "keycloak",
  "discovery_url": "https://keycloak.example.com/realms/main",
  "client_id": "proxyguard",
  "client_secret": "secret-value",
  "scopes": "openid profile email groups",
  "pkce_enabled": true,
  "token_validation": "local",
  "user_info_endpoint": null,
  "jwks_uri": null
}
```

**Response (201):** Provider object

#### POST /api/oidc/providers/:id/test

Test OIDC provider connectivity.

**Response (200):**
```json
{
  "success": true,
  "discovery": {
    "issuer": "https://keycloak.example.com/realms/main",
    "authorization_endpoint": "https://keycloak.example.com/realms/main/protocol/openid-connect/auth",
    "token_endpoint": "https://keycloak.example.com/realms/main/protocol/openid-connect/token",
    "jwks_uri": "https://keycloak.example.com/realms/main/protocol/openid-connect/certs"
  },
  "response_time_ms": 145
}
```

#### PUT /api/oidc/providers/:id

Update an OIDC provider.

#### DELETE /api/oidc/providers/:id

Delete an OIDC provider.

---

### Access Lists

#### GET /api/access-lists

List all access lists.

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Office IPs",
      "satisfy_any": false,
      "items": [
        { "address": "10.0.0.0/8", "directive": "allow" },
        { "address": "192.168.1.0/24", "directive": "allow" },
        { "address": "0.0.0.0/0", "directive": "deny" }
      ],
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### POST /api/access-lists

Create a new access list.

**Request:**
```json
{
  "name": "Office IPs",
  "satisfy_any": false,
  "items": [
    { "address": "10.0.0.0/8", "directive": "allow" },
    { "address": "0.0.0.0/0", "directive": "deny" }
  ],
  "pass_auth": false,
  "users": []
}
```

---

### Users

#### GET /api/users

List all users (admin only).

#### POST /api/users

Create a new user.

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "secure-password",
  "role": "user",
  "permissions": ["proxy_hosts:read", "certificates:read"]
}
```

#### PUT /api/users/:id

Update a user.

#### DELETE /api/users/:id

Delete a user.

---

### Audit Logs

#### GET /api/audit-logs

Get audit logs.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | number | Page number |
| `limit` | number | Items per page |
| `action` | string | Filter by action type |
| `user_id` | number | Filter by user |
| `from` | string | Start date (ISO 8601) |
| `to` | string | End date (ISO 8601) |

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "user_email": "admin@example.com",
      "action": "proxy_host.create",
      "object_type": "proxy_host",
      "object_id": 1,
      "metadata": {
        "domain_names": ["app.example.com"]
      },
      "ip_address": "10.0.0.1",
      "user_agent": "Mozilla/5.0...",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

### Settings

#### GET /api/settings

Get system settings.

#### PUT /api/settings

Update system settings.

**Request:**
```json
{
  "default_certificate_id": 1,
  "pip_allowed": false,
  "cache_enabled": true,
  "nginx_proxy_buffering": true
}
```

---

### Statistics

#### GET /api/stats

Get proxy statistics.

**Response (200):**
```json
{
  "proxy_hosts": {
    "total": 15,
    "enabled": 12,
    "disabled": 3
  },
  "certificates": {
    "total": 8,
    "expiring_soon": 2,
    "expired": 0
  },
  "oidc": {
    "providers": 2,
    "protected_apps": 5,
    "active_sessions": 23
  },
  "traffic": {
    "requests_today": 15420,
    "bandwidth_today": "2.4 GB"
  }
}
```

---

## Error Responses

All errors follow a consistent format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid domain name format",
    "details": [
      {
        "field": "domain_names[0]",
        "message": "Must be a valid hostname"
      }
    ]
  }
}
```

### Error Codes

| HTTP Status | Code | Description |
|-------------|------|-------------|
| 400 | `VALIDATION_ERROR` | Invalid request data |
| 401 | `UNAUTHORIZED` | Not authenticated |
| 403 | `FORBIDDEN` | Insufficient permissions |
| 404 | `NOT_FOUND` | Resource not found |
| 409 | `CONFLICT` | Resource already exists |
| 422 | `UNPROCESSABLE` | Business logic error |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Server error |

---

## Rate Limiting

API requests are rate-limited:

| Scope | Limit | Window |
|-------|-------|--------|
| Authentication | 10 requests | 1 minute |
| General API | 100 requests | 1 minute |
| Certificate operations | 5 requests | 1 minute |

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1704067200
```
