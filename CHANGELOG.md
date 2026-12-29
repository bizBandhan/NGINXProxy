# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-15

### Added

#### Core Features
- **Reverse Proxy Management** — Full UI for managing proxy hosts with domain routing
- **OIDC Authentication** — Complete OpenID Connect integration with lua-resty-openidc
- **SSL/TLS Management** — Automatic Let's Encrypt certificate provisioning and renewal
- **Access Control** — IP whitelisting/blacklisting with access lists
- **Rate Limiting** — Configurable per-host rate limiting
- **WebSocket Support** — Full WebSocket proxy support with upgrade handling
- **HTTP/2 Support** — HTTP/2 enabled by default for SSL hosts

#### OIDC Features
- **Multi-Provider Support** — Keycloak, Auth0, Okta, Azure AD, Google, GitLab, Authentik, Zitadel
- **Claim-Based Access Control** — Flexible access rules based on OIDC claims
- **Header Injection** — Inject user information as headers to backend services
- **Session Management** — Secure session handling with Redis backend
- **Token Refresh** — Automatic token refresh for long-running sessions
- **PKCE Support** — Proof Key for Code Exchange for enhanced security
- **Single Logout** — SLO support across protected applications

#### Dashboard
- **Modern React UI** — Beautiful, responsive dashboard built with React 18
- **Real-time Updates** — Live status updates and monitoring
- **Audit Logging** — Complete audit trail of all administrative actions
- **User Management** — Role-based access control (RBAC) for dashboard users
- **Statistics Dashboard** — Overview of proxy hosts, certificates, and traffic

#### API
- **RESTful API** — Complete REST API for all operations
- **API Tokens** — Token-based authentication for automation
- **Rate Limiting** — API rate limiting to prevent abuse
- **Comprehensive Documentation** — Full API reference with examples

#### Infrastructure
- **Docker-Native** — Optimized Docker images with multi-stage builds
- **PostgreSQL** — Robust relational database for configuration
- **Redis** — High-performance caching and session storage
- **BullMQ** — Reliable background job processing
- **Health Checks** — Comprehensive health check endpoints
- **Prometheus Metrics** — Built-in metrics endpoint for monitoring

### Security
- TLS 1.3 support with modern cipher suites
- HSTS (HTTP Strict Transport Security)
- OCSP stapling for certificate validation
- Secure cookie flags (HttpOnly, Secure, SameSite)
- Input validation on all API endpoints
- SQL injection prevention with parameterized queries
- XSS protection headers
- CSRF protection for dashboard
- Secret encryption at rest

### Documentation
- Complete user guide with setup instructions
- OIDC provider configuration guides
- API reference documentation
- Architecture documentation
- Deployment guide for production
- Development guide for contributors
- Database schema documentation

## [Unreleased]

### Planned Features
- Kubernetes operator for native K8s deployment
- Multi-node NGINX cluster with config synchronization
- Plugin system for custom authentication backends
- Webhook support for external integrations
- mTLS support for service-to-service communication
- GeoIP-based routing and access control
- Custom error pages
- Request/response transformation
- A/B testing support
- Advanced analytics and reporting

### In Progress
- IPv6 support
- HTTP/3 (QUIC) support
- gRPC proxy support
- Custom NGINX modules support
- Backup/restore UI

---

## Version History

- **1.0.0** (2024-01-15) — Initial stable release
- **0.9.0** (2024-01-01) — Release candidate
- **0.8.0** (2023-12-15) — Beta release
- **0.1.0** (2023-10-01) — Initial development
