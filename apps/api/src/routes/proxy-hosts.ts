import { Router } from 'express';
import { db } from '../database/index.js';
import { AuthRequest } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

export const proxyHostRoutes = Router();

// List proxy hosts
proxyHostRoutes.get('/', async (req: AuthRequest, res, next) => {
  try {
    const result = await db.query(`
      SELECT ph.*, c.provider as cert_provider, c.expires_at as cert_expires_at
      FROM proxy_hosts ph
      LEFT JOIN ssl_certificates c ON ph.certificate_id = c.id
      ORDER BY ph.created_at DESC
    `);

    res.json({
      data: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    next(error);
  }
});

// Get proxy host
proxyHostRoutes.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM proxy_hosts WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Proxy host not found' },
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Create proxy host
proxyHostRoutes.post('/', async (req: AuthRequest, res, next) => {
  try {
    const {
      domain_names,
      forward_scheme,
      forward_host,
      forward_port,
      enabled,
      ssl_forced,
      http2_support,
      certificate_id,
      advanced_config,
      meta,
    } = req.body;

    const result = await db.query(
      `INSERT INTO proxy_hosts 
       (domain_names, forward_scheme, forward_host, forward_port, enabled, ssl_forced, http2_support, certificate_id, advanced_config, meta)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        domain_names,
        forward_scheme || 'http',
        forward_host,
        forward_port,
        enabled !== false,
        ssl_forced || false,
        http2_support || false,
        certificate_id,
        advanced_config || '',
        meta || {},
      ]
    );

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, object_type, object_id, metadata, ip_address)
       VALUES ($1, 'proxy_host.create', 'proxy_host', $2, $3, $4)`,
      [req.userId, result.rows[0].id, JSON.stringify({ domain_names }), req.ip]
    );

    // TODO: Generate NGINX config and reload

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Update proxy host
proxyHostRoutes.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const fields = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = $${paramCount}`);
      values.push(value);
      paramCount++;
    }

    values.push(id);

    const result = await db.query(
      `UPDATE proxy_hosts 
       SET ${fields.join(', ')}, updated_at = NOW()
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Proxy host not found' },
      });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, object_type, object_id, ip_address)
       VALUES ($1, 'proxy_host.update', 'proxy_host', $2, $3)`,
      [req.userId, id, req.ip]
    );

    // TODO: Regenerate NGINX config and reload

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Delete proxy host
proxyHostRoutes.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM proxy_hosts WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Proxy host not found' },
      });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, object_type, object_id, ip_address)
       VALUES ($1, 'proxy_host.delete', 'proxy_host', $2, $3)`,
      [req.userId, id, req.ip]
    );

    // TODO: Remove NGINX config and reload

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
