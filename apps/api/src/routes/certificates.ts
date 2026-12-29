import { Router } from 'express';
import { db } from '../database/index.js';
import { AuthRequest } from '../middleware/auth.js';

export const certificateRoutes = Router();

// List certificates
certificateRoutes.get('/', async (req: AuthRequest, res, next) => {
  try {
    const result = await db.query('SELECT * FROM ssl_certificates ORDER BY created_at DESC');
    res.json({ data: result.rows });
  } catch (error) {
    next(error);
  }
});

// Create certificate (Let's Encrypt)
certificateRoutes.post('/letsencrypt', async (req: AuthRequest, res, next) => {
  try {
    const { domains, email } = req.body;

    // TODO: Implement actual Let's Encrypt certificate request
    // For now, just create a placeholder record

    const result = await db.query(
      `INSERT INTO ssl_certificates (provider, domains, status)
       VALUES ('letsencrypt', $1, 'pending')
       RETURNING *`,
      [domains]
    );

    // TODO: Queue certificate generation job

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Delete certificate
certificateRoutes.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM ssl_certificates WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Certificate not found' },
      });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
