import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PG_API_PORT || '3000'),
  
  // Database
  db: {
    host: process.env.PG_DB_HOST || 'localhost',
    port: parseInt(process.env.PG_DB_PORT || '5432'),
    database: process.env.PG_DB_NAME || 'proxyguard',
    user: process.env.PG_DB_USER || 'proxyguard',
    password: process.env.PG_DB_PASSWORD || '',
  },
  
  // Redis
  redis: {
    host: process.env.PG_REDIS_HOST || 'localhost',
    port: parseInt(process.env.PG_REDIS_PORT || '6379'),
    password: process.env.PG_REDIS_PASSWORD || '',
  },
  
  // Security
  secretKey: process.env.PG_SECRET_KEY || 'change-this-secret-key',
  jwtExpiresIn: process.env.PG_JWT_EXPIRES_IN || '24h',
  
  // Admin
  adminEmail: process.env.PG_ADMIN_EMAIL || 'admin@proxyguard.local',
  adminPassword: process.env.PG_ADMIN_PASSWORD || 'changeme',
  
  // Base URL
  baseUrl: process.env.PG_BASE_URL || 'http://localhost:81',
  
  // SSL
  ssl: {
    enabled: process.env.PG_SSL_ENABLED === 'true',
    autoRenew: process.env.PG_SSL_AUTO_RENEW === 'true',
    email: process.env.PG_SSL_EMAIL || '',
  },
  
  // OIDC
  oidc: {
    enabled: process.env.PG_OIDC_ENABLED === 'true',
    sessionTimeout: parseInt(process.env.PG_OIDC_SESSION_TIMEOUT || '3600'),
  },
  
  // Logging
  logLevel: process.env.PG_LOG_LEVEL || 'info',
  auditLogEnabled: process.env.PG_AUDIT_LOG_ENABLED === 'true',
};
