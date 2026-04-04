import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../db';
import { logger } from '../services/logger';
import { getIO } from '../sockets';

export const getDrivers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const { rows } = await pool.query(
      `SELECT d.*, u.first_name, u.last_name, u.email
       FROM drivers d JOIN users u ON u.user_id = d.driver_id
       WHERE u.is_active = TRUE AND u.role NOT IN ('Rider','Dispatcher','Admin','MasterAdmin')
       ORDER BY u.first_name`
    );
    res.json({ drivers: rows });
  } catch (err) {
    logger.error('getDrivers error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const shiftCheckIn = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    const { vehicle_identifier } = req.body;
    if (!vehicle_identifier) { res.status(400).json({ error: 'vehicle_identifier is required' }); return; }

    await pool.query(
      `UPDATE drivers SET vehicle_identifier=$1, is_on_shift=TRUE, shift_start_time=NOW(), shift_end_time=NULL, current_ride_id=NULL
       WHERE driver_id=$2`,
      [vehicle_identifier, authReq.user.user_id]
    );
    await pool.query(
      `INSERT INTO driver_shifts (shift_id, driver_id, vehicle_id, check_in_time) VALUES ($1,$2,$3,NOW())`,
      [uuidv4(), authReq.user.user_id, vehicle_identifier]
    );
    getIO().to('dispatchers').emit('driver_status_update', { driver_id: authReq.user.user_id, is_on_shift: true, vehicle_identifier });
    res.json({ success: true, message: 'Shift started. Drive safely!' });
  } catch (err) {
    logger.error('shiftCheckIn error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const shiftCheckOut = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    await pool.query(
      `UPDATE drivers SET is_on_shift=FALSE, shift_end_time=NOW(), current_ride_id=NULL WHERE driver_id=$1`,
      [authReq.user.user_id]
    );
    await pool.query(
      `UPDATE driver_shifts SET check_out_time=NOW(),
       total_duration_sec=EXTRACT(EPOCH FROM (NOW()-check_in_time))::INTEGER
       WHERE driver_id=$1 AND check_out_time IS NULL`,
      [authReq.user.user_id]
    );
    getIO().to('dispatchers').emit('driver_status_update', { driver_id: authReq.user.user_id, is_on_shift: false });
    res.json({ success: true, message: 'Shift ended. Great work!' });
  } catch (err) {
    logger.error('shiftCheckOut error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateLocation = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    const { latitude, longitude } = req.body;
    if (!latitude || !longitude) { res.status(400).json({ error: 'latitude and longitude required' }); return; }

    await pool.query(
      `UPDATE drivers SET current_latitude=$1, current_longitude=$2, last_location_update=NOW() WHERE driver_id=$3`,
      [latitude, longitude, authReq.user.user_id]
    );
    const { rows } = await pool.query(`SELECT current_ride_id FROM drivers WHERE driver_id=$1`, [authReq.user.user_id]);
    const payload = { driver_id: authReq.user.user_id, latitude, longitude, timestamp: new Date().toISOString() };
    if (rows[0]?.current_ride_id) getIO().to(`ride:${rows[0].current_ride_id}`).emit('driver_location', payload);
    getIO().to('dispatchers').emit('driver_location', payload);
    res.json({ success: true });
  } catch (err) {
    logger.error('updateLocation error', err);
    res.status(500).json({ error: 'Server error' });
  }
};
