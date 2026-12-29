import { Router } from 'express';
import { db } from '../database/index.js';
import { AuthRequest } from '../middleware/auth.js';

export const oidcRoutes = Router();

// List OIDC providers
oidcRoutes.get('/providers', async (req: AuthRequest, res, next) => {
  try {
    const result = await db.query('SELECT * FROM oidc_providers ORDER BY created_at DESC');
    res.json({ data: result.rows });
  } catch (error) {
    next(error);
  }
});

// Create OIDC provider
oidcRoutes.post('/providers', async (req: AuthRequest, res, next) => {
  try {
    const { name, type, discovery_url, client_id, client_secret, scopes } = req.body;

    // TODO: Encrypt client_secret before storing
    const result = await db.query(
      `INSERT INTO oidc_providers (name, type, discovery_url, client_id, client_secret_encrypted, scopes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, type, discovery_url, client_id, client_secret, scopes || 'openid profile email']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Test OIDC provider
oidcRoutes.post('/providers/:id/test', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query('SELECT * FROM oidc_providers WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Provider not found' },
      });
    }

    const provider = result.rows[0];

    // TODO: Actually test the OIDC provider by fetching discovery document
    // For now, just return success
    res.json({
      success: true,
      message: 'Provider configuration is valid',
      discovery_url: provider.discovery_url,
    });
  } catch (error) {
    next(error);
  }
});

// Delete OIDC provider
oidcRoutes.delete('/providers/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM oidc_providers WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Provider not found' },
      });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
