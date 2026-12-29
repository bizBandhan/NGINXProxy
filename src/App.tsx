import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Server, Key, Globe, BookOpen, Code, Settings,
  Rocket, ChevronRight, Menu, X, ExternalLink, Copy, Check,
  Database, Lock, Layers, Zap, Users, FileText, Terminal,
  ArrowRight, Github, Package, CheckCircle2, AlertTriangle, Info
} from 'lucide-react';

// Documentation content sections
const docs = {
  overview: {
    title: 'Overview',
    icon: BookOpen,
    content: 'overview'
  },
  architecture: {
    title: 'Architecture',
    icon: Layers,
    content: 'architecture'
  },
  oidc: {
    title: 'OIDC Setup',
    icon: Key,
    content: 'oidc'
  },
  configuration: {
    title: 'Configuration',
    icon: Settings,
    content: 'configuration'
  },
  api: {
    title: 'API Reference',
    icon: Code,
    content: 'api'
  },
  deployment: {
    title: 'Deployment',
    icon: Rocket,
    content: 'deployment'
  },
  development: {
    title: 'Development',
    icon: Terminal,
    content: 'development'
  }
};

type DocKey = keyof typeof docs;

function CodeBlock({ code, language = 'bash' }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-4 rounded-xl overflow-hidden bg-[#0d1117] border border-gray-800">
      <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-gray-800">
        <span className="text-xs text-gray-400 font-mono">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm">
        <code className="text-gray-300 font-mono whitespace-pre">{code}</code>
      </pre>
    </div>
  );
}

function InfoBox({ type = 'info', title, children }: { type?: 'info' | 'warning' | 'success'; title?: string; children: React.ReactNode }) {
  const styles = {
    info: 'bg-blue-500/10 border-blue-500/30 text-blue-200',
    warning: 'bg-amber-500/10 border-amber-500/30 text-amber-200',
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
  };
  const icons = {
    info: Info,
    warning: AlertTriangle,
    success: CheckCircle2
  };
  const Icon = icons[type];

  return (
    <div className={`my-4 p-4 rounded-xl border ${styles[type]}`}>
      <div className="flex items-center gap-2 mb-1">
        <Icon size={16} />
        {title && <span className="font-semibold text-sm">{title}</span>}
      </div>
      <div className="text-sm opacity-90">{children}</div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-2xl font-bold text-white mt-10 mb-4 flex items-center gap-2">{children}</h2>;
}

function SubTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-lg font-semibold text-white mt-6 mb-2">{children}</h3>;
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="my-4 overflow-x-auto rounded-xl border border-gray-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#161b22]">
            {headers.map((h, i) => (
              <th key={i} className="px-4 py-3 text-left text-gray-300 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-gray-800 hover:bg-white/5">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-gray-400">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Documentation page components
function OverviewPage() {
  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Shield size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">ProxyGuard</h1>
            <p className="text-gray-400">NGINX Proxy Manager with OIDC Authentication</p>
          </div>
        </div>
        <p className="text-gray-300 text-lg leading-relaxed">
          A modern, self-hosted reverse proxy management solution that combines the power of NGINX 
          with seamless OpenID Connect (OIDC) authentication. Manage proxy hosts, SSL certificates, 
          and protect your services with enterprise-grade authentication — all from a beautiful dashboard.
        </p>
      </div>

      <SectionTitle>Key Features</SectionTitle>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { icon: Globe, title: 'Reverse Proxy', desc: 'Manage multiple proxy hosts with a clean UI' },
          { icon: Key, title: 'OIDC Authentication', desc: 'Protect any proxied service with OpenID Connect' },
          { icon: Lock, title: 'SSL/TLS Certificates', desc: 'Automatic Let\'s Encrypt certificate provisioning' },
          { icon: Shield, title: 'Access Control', desc: 'IP whitelisting, rate limiting, and RBAC' },
          { icon: Zap, title: 'Monitoring & Logs', desc: 'Real-time traffic monitoring and request logging' },
          { icon: Package, title: 'Docker-Native', desc: 'Built from the ground up for containers' },
          { icon: Code, title: 'REST API', desc: 'Full API for automation and integration' },
          { icon: Server, title: 'Modern Dashboard', desc: 'React-based admin panel with real-time updates' },
        ].map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-4 rounded-xl bg-[#161b22] border border-gray-800 hover:border-blue-500/50 transition-colors"
          >
            <div className="flex items-center gap-3 mb-2">
              <feature.icon size={20} className="text-blue-400" />
              <h3 className="font-semibold text-white">{feature.title}</h3>
            </div>
            <p className="text-sm text-gray-400">{feature.desc}</p>
          </motion.div>
        ))}
      </div>

      <SectionTitle>Quick Start</SectionTitle>
      <CodeBlock language="bash" code={`# Clone the repository
git clone https://github.com/your-org/proxyguard.git
cd proxyguard

# Start the services
docker compose up -d

# Access the dashboard
open http://localhost:81`} />

      <InfoBox type="warning" title="Default Credentials">
        Email: <code className="bg-white/10 px-1 rounded">admin@proxyguard.local</code> | 
        Password: <code className="bg-white/10 px-1 rounded">changeme</code><br/>
        Change these immediately after first login!
      </InfoBox>

      <SectionTitle>Technology Stack</SectionTitle>
      <Table
        headers={['Component', 'Technology']}
        rows={[
          ['Frontend', 'React 18, TypeScript, Tailwind CSS, Framer Motion'],
          ['Backend', 'Node.js, Express.js, TypeScript'],
          ['Proxy', 'NGINX with OpenResty + lua-resty-openidc'],
          ['Database', 'PostgreSQL 15'],
          ['Cache', 'Redis 7'],
          ['Queue', 'BullMQ'],
          ['Containerization', 'Docker, Docker Compose'],
          ['SSL', "Let's Encrypt / Certbot"],
        ]}
      />

      <SectionTitle>Supported OIDC Providers</SectionTitle>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {['Keycloak', 'Auth0', 'Okta', 'Azure AD', 'Google', 'GitLab', 'Authentik', 'Zitadel', 'Custom OIDC'].map((provider) => (
          <div key={provider} className="flex items-center gap-2 p-3 rounded-lg bg-[#161b22] border border-gray-800">
            <CheckCircle2 size={16} className="text-emerald-400" />
            <span className="text-sm text-gray-300">{provider}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArchitecturePage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">System Architecture</h1>
      <p className="text-gray-300 mb-8">
        ProxyGuard follows a modular, containerized architecture designed for scalability, security, and ease of maintenance.
      </p>

      <SectionTitle>High-Level Architecture</SectionTitle>
      <div className="my-6 p-6 rounded-xl bg-[#0d1117] border border-gray-800 font-mono text-sm overflow-x-auto">
        <pre className="text-gray-300">{`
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
└─────────────────────────────────────────────────────────┘`}</pre>
      </div>

      <SectionTitle>Components</SectionTitle>
      
      <SubTitle>1. NGINX Gateway (OpenResty)</SubTitle>
      <p className="text-gray-400 mb-3">The core proxy layer built on OpenResty (NGINX + Lua).</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        {['TLS termination and certificate management', 'OIDC authentication flow handling', 'Reverse proxy routing', 'Rate limiting and access control', 'Request/response modification', 'WebSocket proxying'].map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-gray-300">
            <ChevronRight size={14} className="text-blue-400" />
            {item}
          </div>
        ))}
      </div>

      <SubTitle>2. Backend API (Node.js + Express)</SubTitle>
      <p className="text-gray-400 mb-3">The REST API server that manages all proxy configurations.</p>
      <Table
        headers={['Service', 'Description']}
        rows={[
          ['ProxyHostService', 'Manages proxy host configurations'],
          ['CertificateService', 'Handles SSL/TLS certificates'],
          ['AuthService', 'User authentication and sessions'],
          ['OIDCService', 'OIDC provider management'],
          ['AuditService', 'Audit log management'],
          ['NginxService', 'NGINX config generation and reload'],
        ]}
      />

      <SubTitle>3. Database (PostgreSQL)</SubTitle>
      <p className="text-gray-400 mb-3">Core database tables:</p>
      <CodeBlock language="sql" code={`-- Core tables
proxy_hosts          -- Proxy host configurations
ssl_certificates     -- Certificate records
oidc_providers       -- OIDC provider configurations
oidc_protected_apps  -- Apps protected by OIDC
users                -- Admin users
permissions          -- User permissions
audit_logs           -- Audit trail
access_lists         -- IP access control lists
settings             -- System settings`} />

      <SectionTitle>OIDC Authentication Flow</SectionTitle>
      <div className="my-6 p-6 rounded-xl bg-[#0d1117] border border-gray-800 font-mono text-xs overflow-x-auto">
        <pre className="text-gray-300">{`┌─────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────┐
│ Browser │     │ NGINX/OIDC   │     │ OIDC Provider│     │ Backend  │
└────┬────┘     └──────┬───────┘     └──────┬───────┘     └────┬─────┘
     │  1. Request     │                     │                   │
     │  protected app  │                     │                   │
     │────────────────►│                     │                   │
     │  2. 302 Redirect│                     │                   │
     │◄────────────────│                     │                   │
     │  3. Authenticate                     │                   │
     │──────────────────────────────────────►│                   │
     │  4. Auth Code   │                     │                   │
     │◄──────────────────────────────────────│                   │
     │  5. Callback    │                     │                   │
     │────────────────►│                     │                   │
     │                 │  6. Token Exchange  │                   │
     │                 │────────────────────►│                   │
     │                 │  7. ID/Access Token │                   │
     │                 │◄────────────────────│                   │
     │  8. Set Session │                     │                   │
     │◄────────────────│                     │                   │
     │  9. Access App  │                     │                   │
     │──────────────────────────────────────────────────────────►│`}</pre>
      </div>

      <SectionTitle>Security Architecture</SectionTitle>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: 'Transport Security', desc: 'TLS 1.3, HSTS, OCSP stapling' },
          { title: 'Authentication', desc: 'OIDC with PKCE, session encryption' },
          { title: 'Authorization', desc: 'Role-based access control (RBAC)' },
          { title: 'Input Validation', desc: 'Schema validation on all API inputs' },
          { title: 'Rate Limiting', desc: 'Per-IP and per-user rate limits' },
          { title: 'Audit Logging', desc: 'All administrative actions logged' },
        ].map((item, i) => (
          <div key={i} className="p-4 rounded-xl bg-[#161b22] border border-gray-800">
            <h4 className="font-semibold text-white mb-1">{item.title}</h4>
            <p className="text-sm text-gray-400">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function OIDCPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">OIDC Authentication Guide</h1>
      <p className="text-gray-300 mb-8">
        ProxyGuard integrates OpenID Connect (OIDC) authentication to protect proxied applications. 
        Add enterprise-grade authentication to any service without modifying the application itself.
      </p>

      <SectionTitle>How It Works</SectionTitle>
      <ol className="list-decimal list-inside space-y-2 text-gray-300 mb-6">
        <li>NGINX intercepts the request to a protected application</li>
        <li>If no valid session exists, the user is redirected to the OIDC provider</li>
        <li>After authentication, NGINX receives the authorization code</li>
        <li>Tokens are exchanged and validated</li>
        <li>A session is established and the user is forwarded to the application</li>
      </ol>

      <SectionTitle>Provider Setup: Keycloak</SectionTitle>
      <SubTitle>1. Create a Client</SubTitle>
      <CodeBlock language="yaml" code={`Clients → Create Client
  Client ID: proxyguard
  Client authentication: ON
  Valid redirect URIs: https://your-proxy-domain.com/*
  Web origins: https://your-proxy-domain.com`} />

      <SubTitle>2. Configure in ProxyGuard</SubTitle>
      <CodeBlock language="yaml" code={`Provider URL: https://keycloak.example.com/realms/{realm}
Client ID: proxyguard
Client Secret: <copied secret>
Scopes: openid profile email groups`} />

      <SectionTitle>Provider Setup: Auth0</SectionTitle>
      <CodeBlock language="yaml" code={`# Auth0 Configuration
Settings:
  Allowed Callback URLs: https://your-proxy-domain.com/*
  Allowed Logout URLs: https://your-proxy-domain.com/*
  
# In ProxyGuard
Provider URL: https://your-tenant.auth0.com
Client ID: <client_id>
Client Secret: <client_secret>
Scopes: openid profile email`} />

      <SectionTitle>Provider Setup: Azure AD</SectionTitle>
      <CodeBlock language="yaml" code={`# Azure AD (Entra ID) Configuration
Provider URL: https://login.microsoftonline.com/{tenant-id}/v2.0
Client ID: <application-id>
Client Secret: <client-secret>
Scopes: openid profile email`} />

      <SectionTitle>Per-Application OIDC Settings</SectionTitle>
      <CodeBlock language="yaml" code={`# Basic OIDC Configuration
oidc_provider: keycloak
oidc_scopes: "openid profile email groups"
oidc_session_timeout: 3600

# Access Control
oidc_bypass_urls:
  - "/health"
  - "/api/public/*"

oidc_required_claims:
  - claim: "groups"
    values: ["proxy-users", "admins"]
    operator: "contains_any"

# Header Injection
oidc_headers:
  - header: "X-User-Email"
    claim: "email"
  - header: "X-User-Name"
    claim: "preferred_username"
  - header: "X-User-Groups"
    claim: "groups"
    separator: ","`} />

      <SectionTitle>Access Control Operators</SectionTitle>
      <Table
        headers={['Operator', 'Description', 'Example']}
        rows={[
          ['equals', 'Exact match', '"role": "admin"'],
          ['contains_any', 'Array contains any value', '"groups": ["dev", "ops"]'],
          ['contains_all', 'Array contains all values', '"groups": ["dev", "ops"]'],
          ['starts_with', 'String starts with', '"email": "@company"'],
          ['ends_with', 'String ends with', '"email": "@company.com"'],
          ['regex', 'Regular expression', '"email": ".*@company\\.com$"'],
          ['exists', 'Claim exists', '"department": "*"'],
        ]}
      />

      <SectionTitle>Troubleshooting</SectionTitle>
      <Table
        headers={['Issue', 'Cause', 'Solution']}
        rows={[
          ['Redirect loop', 'Misconfigured redirect URI', 'Check callback URL matches exactly'],
          ['"Invalid state" error', 'Session lost between redirect', 'Check Redis connectivity'],
          ['Token validation fails', 'Clock skew', 'Sync server time (NTP)'],
          ['Groups not populated', 'Missing claim mapper', 'Add groups claim to OIDC provider'],
          ['502 after login', 'Backend unreachable', 'Check upstream service'],
        ]}
      />

      <InfoBox type="info" title="Debug Logging">
        Enable debug logging: <code className="bg-white/10 px-1 rounded">OIDC_LOG_LEVEL=debug</code><br/>
        View logs: <code className="bg-white/10 px-1 rounded">docker compose logs -f nginx | grep oidc</code>
      </InfoBox>
    </div>
  );
}

function ConfigurationPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Configuration Reference</h1>
      <p className="text-gray-300 mb-8">
        Complete reference for all configuration options available in ProxyGuard.
      </p>

      <SectionTitle>Core Environment Variables</SectionTitle>
      <Table
        headers={['Variable', 'Default', 'Description']}
        rows={[
          ['PG_DB_HOST', 'db', 'PostgreSQL hostname'],
          ['PG_DB_PORT', '5432', 'PostgreSQL port'],
          ['PG_DB_NAME', 'proxyguard', 'Database name'],
          ['PG_DB_USER', 'proxyguard', 'Database user'],
          ['PG_DB_PASSWORD', '—', 'Database password (required)'],
          ['PG_REDIS_HOST', 'redis', 'Redis hostname'],
          ['PG_SECRET_KEY', '—', 'Encryption key (required, min 32 chars)'],
          ['PG_ADMIN_EMAIL', 'admin@proxyguard.local', 'Default admin email'],
          ['PG_BASE_URL', 'http://localhost:81', 'Public URL of the dashboard'],
        ]}
      />

      <SectionTitle>SSL/TLS Settings</SectionTitle>
      <Table
        headers={['Variable', 'Default', 'Description']}
        rows={[
          ['PG_SSL_ENABLED', 'true', 'Enable SSL management'],
          ['PG_SSL_AUTO_RENEW', 'true', 'Auto-renew Let\'s Encrypt certs'],
          ['PG_SSL_RENEW_DAYS_BEFORE', '30', 'Days before expiry to renew'],
          ['PG_SSL_STAGING', 'false', 'Use Let\'s Encrypt staging'],
          ['PG_SSL_PROTOCOLS', 'TLSv1.2 TLSv1.3', 'Allowed TLS protocols'],
          ['PG_SSL_HSTS_MAX_AGE', '31536000', 'HSTS max-age'],
        ]}
      />

      <SectionTitle>OIDC Settings</SectionTitle>
      <Table
        headers={['Variable', 'Default', 'Description']}
        rows={[
          ['PG_OIDC_ENABLED', 'true', 'Enable OIDC module'],
          ['PG_OIDC_SESSION_TIMEOUT', '3600', 'Default session timeout'],
          ['PG_OIDC_COOKIE_SECURE', 'true', 'Secure cookie flag'],
          ['PG_OIDC_COOKIE_HTTPONLY', 'true', 'HttpOnly cookie flag'],
          ['PG_OIDC_COOKIE_SAMESITE', 'Lax', 'SameSite cookie attribute'],
          ['PG_OIDC_DISCOVERY_CACHE_TTL', '3600', 'Discovery doc cache (seconds)'],
        ]}
      />

      <SectionTitle>Docker Compose Example</SectionTitle>
      <CodeBlock language="yaml" code={`version: "3.8"

services:
  proxyguard:
    image: proxyguard/proxyguard:latest
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
      - "81:81"
    environment:
      PG_DB_HOST: db
      PG_DB_PASSWORD: \${DB_PASSWORD}
      PG_REDIS_HOST: redis
      PG_SECRET_KEY: \${SECRET_KEY}
      PG_SSL_ENABLED: "true"
      PG_OIDC_ENABLED: "true"
    volumes:
      - nginx_data:/etc/nginx/conf.d
      - ssl_data:/etc/letsencrypt
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: proxyguard
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U proxyguard"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass \${REDIS_PASSWORD}
    volumes:
      - redis_data:/data

volumes:
  nginx_data:
  ssl_data:
  db_data:
  redis_data:`} />

      <SectionTitle>Proxy Host Configuration</SectionTitle>
      <CodeBlock language="json" code={`{
  "domain_names": ["app.example.com"],
  "forward_scheme": "http",
  "forward_host": "192.168.1.100",
  "forward_port": 8080,
  "enabled": true,
  "ssl_forced": true,
  "http2_support": true,
  "certificate_id": 1,
  "allow_websocket_upgrade": true,
  "oidc": {
    "enabled": true,
    "provider_id": 1,
    "scopes": "openid profile email groups",
    "access_rules": [
      {
        "claim": "groups",
        "operator": "contains_any",
        "values": ["app-users", "admins"]
      }
    ],
    "headers": [
      { "header": "X-User-Email", "claim": "email" },
      { "header": "X-User-Name", "claim": "name" }
    ]
  }
}`} />
    </div>
  );
}

function APIPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">API Reference</h1>
      <p className="text-gray-300 mb-8">
        Complete REST API documentation for ProxyGuard. All endpoints require authentication.
      </p>

      <InfoBox type="info" title="Base URL">
        <code className="bg-white/10 px-1 rounded">http://localhost:3000/api</code>
      </InfoBox>

      <SectionTitle>Authentication</SectionTitle>
      <SubTitle>Login</SubTitle>
      <CodeBlock language="bash" code={`curl -X POST http://localhost:3000/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email": "admin@example.com", "password": "password"}'`} />

      <SubTitle>API Token</SubTitle>
      <CodeBlock language="bash" code={`# Use token in requests
curl http://localhost:3000/api/proxy-hosts \\
  -H "Authorization: Bearer pgt_xxxxxxxxxxxx"`} />

      <SectionTitle>Proxy Hosts</SectionTitle>
      <Table
        headers={['Method', 'Endpoint', 'Description']}
        rows={[
          ['GET', '/api/proxy-hosts', 'List all proxy hosts'],
          ['POST', '/api/proxy-hosts', 'Create a new proxy host'],
          ['GET', '/api/proxy-hosts/:id', 'Get a specific proxy host'],
          ['PUT', '/api/proxy-hosts/:id', 'Update a proxy host'],
          ['DELETE', '/api/proxy-hosts/:id', 'Delete a proxy host'],
          ['POST', '/api/proxy-hosts/:id/enable', 'Enable a proxy host'],
          ['POST', '/api/proxy-hosts/:id/disable', 'Disable a proxy host'],
        ]}
      />

      <SectionTitle>SSL Certificates</SectionTitle>
      <Table
        headers={['Method', 'Endpoint', 'Description']}
        rows={[
          ['GET', '/api/certificates', 'List all certificates'],
          ['POST', '/api/certificates/letsencrypt', 'Request Let\'s Encrypt cert'],
          ['POST', '/api/certificates/upload', 'Upload custom certificate'],
          ['POST', '/api/certificates/:id/renew', 'Renew a certificate'],
          ['DELETE', '/api/certificates/:id', 'Delete a certificate'],
        ]}
      />

      <SectionTitle>OIDC Providers</SectionTitle>
      <Table
        headers={['Method', 'Endpoint', 'Description']}
        rows={[
          ['GET', '/api/oidc/providers', 'List OIDC providers'],
          ['POST', '/api/oidc/providers', 'Create OIDC provider'],
          ['POST', '/api/oidc/providers/:id/test', 'Test provider connectivity'],
          ['PUT', '/api/oidc/providers/:id', 'Update OIDC provider'],
          ['DELETE', '/api/oidc/providers/:id', 'Delete OIDC provider'],
        ]}
      />

      <SectionTitle>Example: Create Protected Proxy Host</SectionTitle>
      <CodeBlock language="bash" code={`curl -X POST http://localhost:3000/api/proxy-hosts \\
  -H "Authorization: Bearer pgt_xxxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "domain_names": ["app.example.com"],
    "forward_scheme": "http",
    "forward_host": "192.168.1.100",
    "forward_port": 8080,
    "ssl_forced": true,
    "certificate_id": 1,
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
      ]
    }
  }'`} />

      <SectionTitle>Error Codes</SectionTitle>
      <Table
        headers={['HTTP Status', 'Code', 'Description']}
        rows={[
          ['400', 'VALIDATION_ERROR', 'Invalid request data'],
          ['401', 'UNAUTHORIZED', 'Not authenticated'],
          ['403', 'FORBIDDEN', 'Insufficient permissions'],
          ['404', 'NOT_FOUND', 'Resource not found'],
          ['409', 'CONFLICT', 'Resource already exists'],
          ['429', 'RATE_LIMITED', 'Too many requests'],
          ['500', 'INTERNAL_ERROR', 'Server error'],
        ]}
      />

      <SectionTitle>Rate Limiting</SectionTitle>
      <Table
        headers={['Scope', 'Limit', 'Window']}
        rows={[
          ['Authentication', '10 requests', '1 minute'],
          ['General API', '100 requests', '1 minute'],
          ['Certificate operations', '5 requests', '1 minute'],
        ]}
      />
    </div>
  );
}

function DeploymentPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Deployment Guide</h1>
      <p className="text-gray-300 mb-8">
        Production deployment guide for ProxyGuard with best practices for security and reliability.
      </p>

      <SectionTitle>Prerequisites</SectionTitle>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        {[
          'Docker Engine 24.0+',
          'Docker Compose v2.20+',
          'A domain name with DNS configured',
          'Ports 80, 443, and 81 available',
          'Minimum 2GB RAM, 2 CPU cores',
          '10GB+ disk space',
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-gray-300">
            <CheckCircle2 size={16} className="text-emerald-400" />
            {item}
          </div>
        ))}
      </div>

      <SectionTitle>Step 1: Server Preparation</SectionTitle>
      <CodeBlock language="bash" code={`# Ubuntu/Debian
sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io docker-compose-v2 curl

# Enable Docker
sudo systemctl enable docker
sudo systemctl start docker

# Firewall
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 81/tcp
sudo ufw enable`} />

      <SectionTitle>Step 2: Launch</SectionTitle>
      <CodeBlock language="bash" code={`# Create project directory
mkdir -p /opt/proxyguard && cd /opt/proxyguard

# Create .env file with your secrets
cat > .env << 'EOF'
DB_PASSWORD=your-secure-db-password
REDIS_PASSWORD=your-secure-redis-password
SECRET_KEY=your-32-char-minimum-secret-key
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=your-secure-admin-password
BASE_URL=https://proxy.yourdomain.com
SSL_EMAIL=admin@yourdomain.com
EOF

chmod 600 .env

# Start services
docker compose up -d

# Verify
docker compose ps`} />

      <SectionTitle>SSL Certificate Setup</SectionTitle>
      <SubTitle>Let's Encrypt (Automatic)</SubTitle>
      <ol className="list-decimal list-inside space-y-2 text-gray-300 mb-4">
        <li>Ensure ports 80 and 443 are accessible from the internet</li>
        <li>Point your domain's DNS A record to your server's public IP</li>
        <li>Create a proxy host with your domain</li>
        <li>In the SSL tab, select "Request a new SSL Certificate"</li>
        <li>Enable "Force SSL" and "HTTP/2 Support"</li>
      </ol>

      <SectionTitle>Backup & Restore</SectionTitle>
      <CodeBlock language="bash" code={`#!/bin/bash
# Backup script
BACKUP_DIR="/opt/proxyguard/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Database backup
docker compose exec db pg_dump -U proxyguard proxyguard | gzip > $BACKUP_DIR/db_$TIMESTAMP.sql.gz

# SSL certificates
docker compose run --rm proxyguard tar czf $BACKUP_DIR/ssl_$TIMESTAMP.tar.gz /etc/letsencrypt

# NGINX configs
docker compose run --rm proxyguard tar czf $BACKUP_DIR/nginx_$TIMESTAMP.tar.gz /etc/nginx/conf.d`} />

      <SectionTitle>Security Hardening</SectionTitle>
      <SubTitle>Restrict Dashboard Access</SubTitle>
      <CodeBlock language="yaml" code={`# Bind dashboard to localhost only
ports:
  - "127.0.0.1:81:81"

# Access via SSH tunnel:
# ssh -L 81:localhost:81 user@your-server`} />

      <InfoBox type="warning" title="Production Checklist">
        <ul className="list-disc list-inside space-y-1">
          <li>Change default admin credentials</li>
          <li>Use strong, unique passwords for all services</li>
          <li>Enable SSL/TLS for all proxy hosts</li>
          <li>Restrict dashboard access (SSH tunnel or IP whitelist)</li>
          <li>Set up automated backups</li>
          <li>Configure monitoring and alerting</li>
          <li>Enable audit logging</li>
          <li>Keep Docker images updated</li>
        </ul>
      </InfoBox>

      <SectionTitle>Updating ProxyGuard</SectionTitle>
      <CodeBlock language="bash" code={`cd /opt/proxyguard
docker compose pull
docker compose up -d
docker compose ps`} />
    </div>
  );
}

function DevelopmentPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Development Guide</h1>
      <p className="text-gray-300 mb-8">
        Set up ProxyGuard for local development and contribute to the project.
      </p>

      <SectionTitle>Prerequisites</SectionTitle>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        {['Node.js 20+', 'Docker & Docker Compose', 'PostgreSQL 15+', 'Redis 7+', 'OpenResty', 'Git'].map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-gray-300 p-2 rounded-lg bg-[#161b22] border border-gray-800">
            <CheckCircle2 size={14} className="text-emerald-400" />
            {item}
          </div>
        ))}
      </div>

      <SectionTitle>Quick Start</SectionTitle>
      <CodeBlock language="bash" code={`# Clone and install
git clone https://github.com/your-org/proxyguard.git
cd proxyguard
npm install

# Start infrastructure (PostgreSQL, Redis, OpenResty)
docker compose -f docker/docker-compose.dev.yml up -d

# Setup database
npm run db:migrate
npm run db:seed

# Start all dev servers
npm run dev`} />

      <SectionTitle>Project Structure</SectionTitle>
      <CodeBlock language="text" code={`proxyguard/
├── apps/
│   ├── dashboard/          # React frontend
│   │   ├── src/
│   │   │   ├── components/ # Reusable UI components
│   │   │   ├── pages/      # Page components
│   │   │   ├── hooks/      # Custom React hooks
│   │   │   ├── services/   # API client services
│   │   │   └── stores/     # State management
│   │   └── vite.config.ts
│   ├── api/                # Backend API server
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── models/
│   │   │   └── middleware/
│   │   └── tsconfig.json
│   └── worker/             # Background job worker
├── nginx/                  # NGINX/OpenResty configuration
│   ├── conf.d/
│   ├── templates/
│   └── lua/               # Lua scripts (OIDC)
├── database/
│   ├── migrations/
│   └── seeds/
└── docker/`} />

      <SectionTitle>Development Commands</SectionTitle>
      <Table
        headers={['Command', 'Description']}
        rows={[
          ['npm run dev', 'Start all services in development mode'],
          ['npm run dev:dashboard', 'Frontend only (http://localhost:5173)'],
          ['npm run dev:api', 'Backend API only (http://localhost:3000)'],
          ['npm run dev:worker', 'Background worker only'],
          ['npm run db:migrate', 'Run database migrations'],
          ['npm run db:seed', 'Seed development data'],
          ['npm run db:reset', 'Reset database (dev only)'],
          ['npm run test', 'Run all tests'],
          ['npm run test:coverage', 'Run tests with coverage'],
          ['npm run lint', 'Lint all packages'],
          ['npm run build', 'Build for production'],
        ]}
      />

      <SectionTitle>Contributing</SectionTitle>
      <ol className="list-decimal list-inside space-y-3 text-gray-300 mb-6">
        <li>Fork the repository</li>
        <li>Create a feature branch: <code className="bg-white/10 px-1 rounded text-sm">git checkout -b feature/my-feature</code></li>
        <li>Make your changes with tests</li>
        <li>Ensure all checks pass: <code className="bg-white/10 px-1 rounded text-sm">npm run check</code></li>
        <li>Commit with conventional commits</li>
        <li>Push and create a Pull Request</li>
      </ol>

      <SubTitle>Commit Convention</SubTitle>
      <Table
        headers={['Prefix', 'Description']}
        rows={[
          ['feat:', 'New feature'],
          ['fix:', 'Bug fix'],
          ['docs:', 'Documentation changes'],
          ['style:', 'Code style changes'],
          ['refactor:', 'Code refactoring'],
          ['test:', 'Test changes'],
          ['chore:', 'Maintenance tasks'],
        ]}
      />
    </div>
  );
}

// Page renderer
function renderPage(page: DocKey) {
  switch (page) {
    case 'overview': return <OverviewPage />;
    case 'architecture': return <ArchitecturePage />;
    case 'oidc': return <OIDCPage />;
    case 'configuration': return <ConfigurationPage />;
    case 'api': return <APIPage />;
    case 'deployment': return <DeploymentPage />;
    case 'development': return <DevelopmentPage />;
    default: return <OverviewPage />;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<DocKey>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-gray-100 flex">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 left-0 z-50 h-screen w-72 
        bg-[#0d1117] border-r border-gray-800 
        transform transition-transform duration-300 
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Shield size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">ProxyGuard</h1>
              <p className="text-xs text-gray-500">Documentation v1.0</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-1">
            {(Object.entries(docs) as [DocKey, typeof docs[DocKey]][]).map(([key, doc]) => {
              const Icon = doc.icon;
              const isActive = activePage === key;
              return (
                <button
                  key={key}
                  onClick={() => {
                    setActivePage(key);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                    transition-all duration-200
                    ${isActive
                      ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }
                  `}
                >
                  <Icon size={18} />
                  {doc.title}
                  {isActive && <ChevronRight size={14} className="ml-auto" />}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Github size={14} />
            <span>proxyguard/proxyguard</span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-[#0a0e1a]/80 backdrop-blur-xl border-b border-gray-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-white/5"
              >
                <Menu size={20} />
              </button>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <BookOpen size={16} />
                <span>Docs</span>
                <ChevronRight size={14} />
                <span className="text-white">{docs[activePage].title}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 bg-[#161b22] px-3 py-1.5 rounded-full border border-gray-800">
                v1.0.0
              </span>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="max-w-4xl mx-auto px-6 py-8 lg:px-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderPage(activePage)}
            </motion.div>
          </AnimatePresence>

          {/* Page navigation */}
          <div className="mt-16 pt-8 border-t border-gray-800 flex justify-between">
            {(Object.keys(docs) as DocKey[]).map((key, i) => {
              if (key !== activePage) return null;
              const prevKey = i > 0 ? (Object.keys(docs) as DocKey[])[i - 1] : null;
              const nextKey = i < Object.keys(docs).length - 1 ? (Object.keys(docs) as DocKey[])[i + 1] : null;
              return (
                <div key={key} className="flex w-full justify-between">
                  {prevKey ? (
                    <button
                      onClick={() => setActivePage(prevKey)}
                      className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      <ArrowRight size={14} className="rotate-180" />
                      {docs[prevKey].title}
                    </button>
                  ) : <div />}
                  {nextKey ? (
                    <button
                      onClick={() => setActivePage(nextKey)}
                      className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {docs[nextKey].title}
                      <ArrowRight size={14} />
                    </button>
                  ) : <div />}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
