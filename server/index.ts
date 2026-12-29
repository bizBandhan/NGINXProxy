import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Pool } from 'pg';
import { createClient } from 'redis';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Database connection
const db = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'proxyguard',
  user: process.env.DB_USER || 'proxyguard',
  password: process.env.DB_PASSWORD || 'postgres',
});

// Redis connection
const redis = createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
  password: process.env.REDIS_PASSWORD || undefined,
});

redis.on('error', (err) => console.error('Redis error:', err));

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Initialize database
async function initDatabase() {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS proxy_hosts (
        id SERIAL PRIMARY KEY,
        domain_names TEXT[] NOT NULL,
        forward_scheme VARCHAR(10) DEFAULT 'http',
        forward_host VARCHAR(255) NOT NULL,
        forward_port INTEGER NOT NULL,
        enabled BOOLEAN DEFAULT true,
        ssl_forced BOOLEAN DEFAULT false,
        certificate_id INTEGER,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS ssl_certificates (
        id SERIAL PRIMARY KEY,
        provider VARCHAR(50) NOT NULL,
        domains TEXT[] NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        expires_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS oidc_providers (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
        discovery_url VARCHAR(512) NOT NULL,
        client_id VARCHAR(255) NOT NULL,
        client_secret TEXT NOT NULL,
        scopes VARCHAR(512) DEFAULT 'openid profile email',
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create default admin user if not exists
    const adminExists = await db.query('SELECT id FROM users WHERE email = $1', ['admin@proxyguard.local']);
    if (adminExists.rows.length === 0) {
      const passwordHash = await bcrypt.hash('changeme', 10);
      await db.query(
        'INSERT INTO users (email, name, password_hash, role) VALUES ($1, $2, $3, $4)',
        ['admin@proxyguard.local', 'Admin', passwordHash, 'admin']
      );
      console.log('✅ Default admin user created');
    }

    console.log('✅ Database initialized');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
  }
}

// Auth middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'No token provided' } });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid token' } });
  }
}

// Health check
app.get('/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    await redis.ping();
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: error.message });
  }
});

// Auth routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Email and password required' } });
    }

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' } });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' } });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Login failed' } });
  }
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const result = await db.query('SELECT id, email, name, role FROM users WHERE id = $1', [req.user.userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to get user' } });
  }
});

// Proxy hosts routes
app.get('/api/proxy-hosts', authMiddleware, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM proxy_hosts ORDER BY created_at DESC');
    res.json({ data: result.rows, total: result.rows.length });
  } catch (error) {
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to get proxy hosts' } });
  }
});

app.post('/api/proxy-hosts', authMiddleware, async (req, res) => {
  try {
    const { domain_names, forward_scheme, forward_host, forward_port, enabled, ssl_forced, certificate_id } = req.body;

    const result = await db.query(
      `INSERT INTO proxy_hosts (domain_names, forward_scheme, forward_host, forward_port, enabled, ssl_forced, certificate_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [domain_names, forward_scheme || 'http', forward_host, forward_port, enabled !== false, ssl_forced || false, certificate_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create proxy host error:', error);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to create proxy host' } });
  }
});

app.delete('/api/proxy-hosts/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM proxy_hosts WHERE id = $1', [id]);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to delete proxy host' } });
  }
});

// Certificates routes
app.get('/api/certificates', authMiddleware, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM ssl_certificates ORDER BY created_at DESC');
    res.json({ data: result.rows, total: result.rows.length });
  } catch (error) {
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to get certificates' } });
  }
});

// OIDC providers routes
app.get('/api/oidc/providers', authMiddleware, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM oidc_providers ORDER BY created_at DESC');
    res.json({ data: result.rows, total: result.rows.length });
  } catch (error) {
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to get OIDC providers' } });
  }
});

// Stats route
app.get('/api/stats', authMiddleware, async (req, res) => {
  try {
    const proxyHosts = await db.query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE enabled = true) as enabled FROM proxy_hosts');
    const certificates = await db.query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'active\') as active FROM ssl_certificates');
    const oidcProviders = await db.query('SELECT COUNT(*) as total FROM oidc_providers');

    res.json({
      proxy_hosts: {
        total: parseInt(proxyHosts.rows[0].total),
        enabled: parseInt(proxyHosts.rows[0].enabled),
      },
      certificates: {
        total: parseInt(certificates.rows[0].total),
        active: parseInt(certificates.rows[0].active),
      },
      oidc: {
        providers: parseInt(oidcProviders.rows[0].total),
      },
    });
  } catch (error) {
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to get stats' } });
  }
});

// Start server
async function start() {
  try {
    await redis.connect();
    console.log('✅ Redis connected');

    await initDatabase();

    app.listen(PORT, () => {
      console.log(`🚀 ProxyGuard API server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

start();
