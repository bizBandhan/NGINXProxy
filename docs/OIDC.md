# OIDC Authentication Guide

## Overview

ProxyGuard integrates OpenID Connect (OIDC) authentication to protect proxied applications. This allows you to add enterprise-grade authentication to any service without modifying the application itself.

## How It Works

ProxyGuard uses `lua-resty-openidc` within OpenResty to handle the OIDC authentication flow at the NGINX layer. When a user accesses a protected application:

1. NGINX intercepts the request
2. If no valid session exists, the user is redirected to the OIDC provider
3. After authentication, NGINX receives the authorization code
4. Tokens are exchanged and validated
5. A session is established and the user is forwarded to the application

## Supported Providers

| Provider | Status | Notes |
|----------|--------|-------|
| Keycloak | ✅ Full Support | Recommended for self-hosted |
| Auth0 | ✅ Full Support | |
| Okta | ✅ Full Support | |
| Azure AD (Entra ID) | ✅ Full Support | Requires v2.0 endpoint |
| Google | ✅ Full Support | |
| GitLab | ✅ Full Support | |
| Authentik | ✅ Full Support | |
| Zitadel | ✅ Full Support | |
| Custom OIDC | ✅ Full Support | Must support OIDC Discovery |

---

## Provider Setup Guides

### Keycloak

#### 1. Create a Realm (or use existing)

```
Realm Settings → General → Create Realm
```

#### 2. Create a Client

```
Clients → Create Client
  Client ID: proxyguard
  Client authentication: ON
  Authorization: ON
  Valid redirect URIs: https://your-proxy-domain.com/*
  Web origins: https://your-proxy-domain.com
```

#### 3. Configure Client Settings

```
Settings:
  Access Type: confidential
  Standard Flow: Enabled
  Direct Access Grants: Enabled
  
  Mappers → Add Builtin:
    - groups (Group Membership)
    - email
    - profile
    - realm roles
```

#### 4. Get Credentials

```
Credentials tab → Copy Client Secret
```

#### 5. Configure in ProxyGuard

```yaml
Provider URL: https://keycloak.example.com/realms/{realm}
Client ID: proxyguard
Client Secret: <copied secret>
Scopes: openid profile email groups
```

---

### Auth0

#### 1. Create an Application

```
Applications → Create Application
  Type: Regular Web Application
  Name: ProxyGuard
```

#### 2. Configure Settings

```
Settings:
  Allowed Callback URLs: https://your-proxy-domain.com/*
  Allowed Logout URLs: https://your-proxy-domain.com/*
  Allowed Web Origins: https://your-proxy-domain.com
```

#### 3. Get Credentials

```
Settings → Basic Information:
  Domain: your-tenant.auth0.com
  Client ID: <client_id>
  Client Secret: <client_secret>
```

#### 4. Configure in ProxyGuard

```yaml
Provider URL: https://your-tenant.auth0.com
Client ID: <client_id>
Client Secret: <client_secret>
Scopes: openid profile email
```

---

### Azure AD (Entra ID)

#### 1. Register Application

```
Azure Portal → Azure AD → App Registrations → New Registration
  Name: ProxyGuard
  Supported account types: Single tenant (or multi-tenant)
  Redirect URI: Web → https://your-proxy-domain.com/*
```

#### 2. Configure API Permissions

```
API Permissions → Add Permission:
  Microsoft Graph:
    - openid (delegated)
    - profile (delegated)
    - email (delegated)
    - GroupMember.Read.All (delegated) — for group-based access
```

#### 3. Create Client Secret

```
Certificates & Secrets → New Client Secret
  Description: ProxyGuard
  Expires: 24 months
```

#### 4. Configure in ProxyGuard

```yaml
Provider URL: https://login.microsoftonline.com/{tenant-id}/v2.0
Client ID: <application-id>
Client Secret: <client-secret>
Scopes: openid profile email
```

---

### Google Identity Platform

#### 1. Create OAuth 2.0 Credentials

```
Google Cloud Console → APIs & Services → Credentials
  Create Credentials → OAuth Client ID
  Application type: Web application
  Authorized redirect URIs: https://your-proxy-domain.com/*
```

#### 2. Configure in ProxyGuard

```yaml
Provider URL: https://accounts.google.com
Client ID: <client-id>.apps.googleusercontent.com
Client Secret: <client-secret>
Scopes: openid profile email
```

---

## Configuration Options

### Per-Application OIDC Settings

When protecting a proxy host with OIDC, you can configure:

```yaml
# Basic OIDC Configuration
oidc_provider: keycloak          # Reference to configured provider
oidc_scopes: "openid profile email groups"
oidc_session_cookie: "proxyguard_session"
oidc_session_timeout: 3600       # Session timeout in seconds

# Access Control
oidc_bypass_urls:                # URLs that skip authentication
  - "/health"
  - "/api/public/*"
  - "/webhooks/*"

oidc_required_claims:            # Required claims for access
  - claim: "groups"
    values: ["proxy-users", "admins"]
    operator: "contains_any"     # contains_any, contains_all, equals

# Header Injection
oidc_headers:                    # Inject claims as headers
  - header: "X-User-Email"
    claim: "email"
  - header: "X-User-Name"
    claim: "preferred_username"
  - header: "X-User-Groups"
    claim: "groups"
    separator: ","

# Token Handling
oidc_token_forwarding: false     # Forward access token to backend
oidc_logout_url: "/logout"       # Custom logout path
oidc_post_logout_redirect: "/"   # Redirect after logout
```

### Global OIDC Settings

```yaml
# Global defaults (can be overridden per-app)
global_oidc:
  default_session_timeout: 3600
  refresh_token_enabled: true
  token_validation: "local"      # local, remote, both
  discovery_cache_ttl: 3600      # Cache OIDC discovery document
  jwks_cache_ttl: 3600           # Cache JWKS keys
  cookie_secure: true
  cookie_httponly: true
  cookie_samesite: "Lax"
  cookie_domain: ""              # Leave empty for current domain
```

---

## Access Control

### Claim-Based Access Control

ProxyGuard supports flexible claim-based access rules:

```yaml
# Example: Allow only users in specific groups
access_rules:
  - claim: "groups"
    operator: "contains_any"
    values: ["admin", "developers"]

# Example: Require specific email domain
access_rules:
  - claim: "email"
    operator: "ends_with"
    values: ["@company.com"]

# Example: Multiple conditions (AND logic)
access_rules:
  - claim: "groups"
    operator: "contains_any"
    values: ["developers"]
  - claim: "email_verified"
    operator: "equals"
    values: [true]
```

### Supported Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `equals` | Exact match | `"role": "admin"` |
| `contains_any` | Claim array contains any value | `"groups": ["dev", "ops"]` |
| `contains_all` | Claim array contains all values | `"groups": ["dev", "ops"]` |
| `starts_with` | String starts with | `"email": "@company"` |
| `ends_with` | String ends with | `"email": "@company.com"` |
| `regex` | Regular expression match | `"email": ".*@company\\.com$"` |
| `exists` | Claim exists (any value) | `"department": "*" ` |

---

## Advanced Features

### Token Refresh

ProxyGuard handles token refresh transparently:

```
Session Cookie Valid?
    │
    ├── Yes → Check access_token expiry
    │           │
    │           ├── Not expired → Forward request
    │           │
    │           └── Expired → Use refresh_token
    │                           │
    │                           ├── Success → Update session
    │                           │
    │                           └── Failed → Redirect to login
    │
    └── No → Redirect to OIDC login
```

### Multi-Provider Support

You can configure multiple OIDC providers and assign different providers to different proxy hosts:

```yaml
providers:
  - name: corporate
    type: keycloak
    discovery_url: https://keycloak.corp.com/realms/main
    client_id: proxyguard-corp
    client_secret: ${CORP_SECRET}
    
  - name: partner
    type: auth0
    discovery_url: https://partner.auth0.com
    client_id: proxyguard-partner
    client_secret: ${PARTNER_SECRET}
```

### Single Sign-Out (SLO)

Configure single logout across all protected applications:

```yaml
oidc_single_logout: true
oidc_end_session_endpoint: https://provider.com/protocol/openid-connect/logout
oidc_post_logout_redirect_uri: https://proxyguard.com/logged-out
```

### Custom Login Page

You can customize the login redirect page shown before redirecting to the OIDC provider:

```yaml
oidc_custom_login:
  enabled: true
  title: "Sign in to access this application"
  description: "You will be redirected to our identity provider"
  logo_url: "/assets/logo.png"
  background_color: "#1a1a2e"
```

---

## Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Redirect loop | Misconfigured redirect URI | Check callback URL matches exactly |
| "Invalid state" error | Session lost between redirect | Check Redis connectivity |
| Token validation fails | Clock skew | Sync server time (NTP) |
| Groups not populated | Missing claim mapper | Add groups claim to OIDC provider |
| 502 after login | Backend unreachable | Check upstream service |

### Debug Logging

Enable debug logging for OIDC:

```bash
# In docker-compose.yml
environment:
  - OIDC_LOG_LEVEL=debug
  - NGINX_LOG_LEVEL=debug
```

View logs:

```bash
docker compose logs -f nginx | grep oidc
```

### Testing OIDC Flow

```bash
# Test discovery endpoint
curl https://your-provider.com/.well-known/openid-configuration

# Test token exchange
curl -X POST https://your-provider.com/token \
  -d "grant_type=authorization_code" \
  -d "code=YOUR_CODE" \
  -d "redirect_uri=https://your-proxy.com/callback" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET"
```
