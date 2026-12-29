import pg from 'pg';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';

const { Pool } = pg;

export const db = new Pool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.database,
  user: config.db.user,
  password: config.db.password,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test connection
db.on('error', (err) => {
  logger.error('Unexpected database error', err);
});

// Initialize database
export async function initDatabase() {
  try {
    // Create tables
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'user',
        is_active BOOLEAN NOT NULL DEFAULT true,
        last_login_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS proxy_hosts (
        id SERIAL PRIMARY KEY,
        domain_names TEXT[] NOT NULL,
        forward_scheme VARCHAR(10) NOT NULL DEFAULT 'http',
        forward_host VARCHAR(255) NOT NULL,
        forward_port INTEGER NOT NULL,
        enabled BOOLEAN NOT NULL DEFAULT true,
        ssl_forced BOOLEAN NOT NULL DEFAULT false,
        http2_support BOOLEAN NOT NULL DEFAULT false,
        certificate_id INTEGER,
        advanced_config TEXT DEFAULT '',
        meta JSONB DEFAULT '{}',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS ssl_certificates (
        id SERIAL PRIMARY KEY,
        provider VARCHAR(50) NOT NULL,
        friendly_name VARCHAR(255),
        domains TEXT[] NOT NULL,
        cert_path VARCHAR(512),
        key_path VARCHAR(512),
        expires_at TIMESTAMPTZ,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS oidc_providers (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
        discovery_url VARCHAR(512) NOT NULL,
        client_id VARCHAR(255) NOT NULL,
        client_secret_encrypted TEXT NOT NULL,
        scopes VARCHAR(512) NOT NULL DEFAULT 'openid profile email',
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        action VARCHAR(100) NOT NULL,
        object_type VARCHAR(100),
        object_id INTEGER,
        metadata JSONB DEFAULT '{}',
        ip_address VARCHAR(45),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Create default admin user if not exists
    const adminExists = await db.query(
      'SELECT id FROM users WHERE email = $1',
      [config.adminEmail]
    );

    if (adminExists.rows.length === 0) {
      const bcrypt = await import('bcrypt');
      const passwordHash = await bcrypt.hash(config.adminPassword, 10);
      
      await db.query(
        `INSERT INTO users (email, name, password_hash, role) 
         VALUES ($1, $2, $3, 'admin')`,
        [config.adminEmail, 'Admin', passwordHash]
      );

      logger.info('Default admin user created');
    }

    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize database', error);
    throw error;
  }
}
