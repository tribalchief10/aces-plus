import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../db';
import { config } from '../config';
import { logger } from '../services/logger';
import { v4 as uuidv4 } from 'uuid';

const AUGUSTANA_DOMAIN = 'augustana.edu';

export const googleCallback = async (req: Request, res: Response): Promise<void> => {
  try {
    const profile = (req as any).user as {
      emails: { value: string }[];
      name: { givenName: string; familyName: string };
      photos?: { value: string }[];
    };
    const email = profile.emails[0].value;
    const avatarUrl = profile.photos?.[0]?.value ?? null;

    if (!email.endsWith(`@${AUGUSTANA_DOMAIN}`) && !email.endsWith('@gmail.com')) {
      res.redirect(`${config.allowedOrigins[0]}/auth/error?reason=invalid_domain`);
      return;
    }

    const { rows } = await pool.query(
      `INSERT INTO users (user_id, email, first_name, last_name, role, avatar_url)
       VALUES ($1, $2, $3, $4, 'Rider', $5)
       ON CONFLICT (email) DO UPDATE
         SET first_name = EXCLUDED.first_name,
             last_name  = EXCLUDED.last_name,
             avatar_url = EXCLUDED.avatar_url,
             updated_at = NOW()
       RETURNING user_id, email, first_name, last_name, role, is_active, avatar_url`,
      [uuidv4(), email, profile.name.givenName, profile.name.familyName, avatarUrl]
    );

    const user = rows[0];
    if (!user.is_active) {
      res.redirect(`${config.allowedOrigins[0]}/auth/error?reason=account_disabled`);
      return;
    }

    const token = jwt.sign(
      { user_id: user.user_id, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    // Send token to whichever frontend matches the role
    const frontendUrl = ['Dispatcher', 'Admin', 'MasterAdmin'].includes(user.role)
      ? config.allowedOrigins[0]
      : config.allowedOrigins[1] || config.allowedOrigins[0];

    res.redirect(`${frontendUrl}/auth/callback?token=${token}&role=${user.role}`);
  } catch (err) {
    logger.error('Google OAuth callback error', err);
    res.redirect(`${config.allowedOrigins[0]}/auth/error?reason=server_error`);
  }
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    const { rows } = await pool.query(
      `SELECT u.user_id, u.email, u.first_name, u.last_name, u.role, u.is_active, u.avatar_url,
              d.vehicle_identifier, d.is_on_shift, d.current_ride_id
       FROM users u
       LEFT JOIN drivers d ON d.driver_id = u.user_id
       WHERE u.user_id = $1`,
      [authReq.user.user_id]
    );
    if (!rows[0]) { res.status(404).json({ error: 'User not found' }); return; }
    res.json({ user: rows[0] });
  } catch (err) {
    logger.error('getMe error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateFcmToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    const { fcm_token } = req.body;
    await pool.query(
      `UPDATE users SET fcm_token = $1, updated_at = NOW() WHERE user_id = $2`,
      [fcm_token, authReq.user.user_id]
    );
    res.json({ success: true });
  } catch (err) {
    logger.error('updateFcmToken error', err);
    res.status(500).json({ error: 'Server error' });
  }
};
