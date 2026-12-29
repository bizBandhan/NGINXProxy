# Security Policy

## Supported Versions

The following versions of ProxyGuard are currently supported with security updates:

| Version | Supported |
|---------|-----------|
| 1.0.x   | ✅ Yes    |
| < 1.0   | ❌ No     |

## Reporting a Vulnerability

We take security vulnerabilities seriously. If you discover a security issue, please report it responsibly.

### How to Report

**DO NOT** open a public GitHub issue for security vulnerabilities.

Instead, please email: **security@proxyguard.dev**

Include the following information:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### What to Expect

- **Acknowledgment**: We will acknowledge receipt within 48 hours
- **Assessment**: We will assess the severity and impact within 7 days
- **Updates**: We will provide regular updates on the fix progress
- **Disclosure**: We will coordinate disclosure with you before public announcement
- **Credit**: We will credit you in the security advisory (unless you prefer to remain anonymous)

### Security Updates

Security updates are released as soon as possible after a vulnerability is confirmed and a fix is developed. Updates are published:
- As patch releases (e.g., 1.0.1)
- On the GitHub Releases page
- Via the security advisories page

## Security Best Practices

When deploying ProxyGuard, we recommend:

1. **Change Default Credentials** — Immediately change the default admin password
2. **Use Strong Passwords** — Use strong, unique passwords for all services
3. **Enable SSL/TLS** — Always use HTTPS for all proxy hosts
4. **Restrict Dashboard Access** — Limit dashboard access to trusted IPs or use SSH tunneling
5. **Keep Updated** — Regularly update to the latest version
6. **Monitor Logs** — Regularly review audit logs and access logs
7. **Backup Regularly** — Maintain regular backups of your configuration
8. **Network Isolation** — Use Docker networks to isolate services
9. **Rate Limiting** — Enable rate limiting to prevent abuse
10. **OIDC Security** — Use PKCE, validate tokens, and configure appropriate session timeouts

## Security Features

ProxyGuard includes several security features:

- **TLS 1.3** — Modern encryption with forward secrecy
- **HSTS** — HTTP Strict Transport Security
- **Secure Cookies** — HttpOnly, Secure, SameSite flags
- **Input Validation** — All inputs are validated and sanitized
- **SQL Injection Prevention** — Parameterized queries
- **XSS Protection** — Content Security Policy headers
- **CSRF Protection** — Token-based CSRF protection
- **Audit Logging** — Complete audit trail
- **Rate Limiting** — Per-IP and per-user rate limits
- **Secret Encryption** — Sensitive data encrypted at rest

## Dependencies

We regularly update dependencies to patch known vulnerabilities. You can view our dependency security status on GitHub.

## Bug Bounty

We currently do not have a bug bounty program, but we greatly appreciate responsible disclosure and will credit security researchers in our release notes.

## Contact

For security-related questions or concerns:
- Email: security@proxyguard.dev
- PGP Key: Available on request

For general questions:
- GitHub Discussions: https://github.com/your-org/proxyguard/discussions
- Email: support@proxyguard.dev
