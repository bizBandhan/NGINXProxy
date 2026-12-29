import { Router } from 'express';
import { db } from '../database/index.js';
import { AuthRequest } from '../middleware/auth.js';
import bcrypt from 'bcrypt';

export const userRoutes = Router();

// List users (admin only)
userRoutes.get('/', async (req: AuthRequest, res, next) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Admin access required' },
      });
    }

    const result = await db.query(
      'SELECT id, email, name, role, is_active, last_login_at, created_at FROM users ORDER BY created_at DESC'
    );

    res.json({ data: result.rows });
  } catch (error) {
    next(error);
  }
});

// Create user
userRoutes.post('/', async (req: AuthRequest, res, next) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Admin access required' },
      });
    }

    const { email, name, password, role } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await db.query(
      `INSERT INTO users (email, name, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email, name, role, created_at`,
      [email, name, passwordHash, role || 'user']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Delete user
userRoutes.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Admin access required' },
      });
    }

    const { id } = req.params;

    const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'User not found' },
      });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
