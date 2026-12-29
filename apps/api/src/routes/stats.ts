import { Router } from 'express';
import { db } from '../database/index.js';
import { AuthRequest } from '../middleware/auth.js';

export const statsRoutes = Router();

// Get statistics
statsRoutes.get('/', async (req: AuthRequest, res, next) => {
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
    next(error);
  }
});
