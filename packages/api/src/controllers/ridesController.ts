import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../db';
import { logger } from '../services/logger';
import { calculateETA } from '../services/ETAService';
import { sendPushNotification } from '../services/NotificationService';
import { getIO } from '../sockets';

const emitRideUpdate = (rideId: string, event: string, data: object) => {
  try { getIO().to(`ride:${rideId}`).emit(event, data); } catch {}
};
const emitToDispatchers = (event: string, data: object) => {
  try { getIO().to('dispatchers').emit(event, data); } catch {}
};

export const getRides = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    const { role, user_id } = authReq.user;
    let query = '';
    const params: string[] = [];

    const joinFragment = `
      SELECT r.*,
        u.first_name || ' ' || u.last_name AS rider_name,
        du.first_name || ' ' || du.last_name AS driver_name,
        pl.location_name AS pickup_name,
        dl.location_name AS dropoff_name
      FROM rides r
      LEFT JOIN users u ON u.user_id = r.rider_id
      LEFT JOIN users du ON du.user_id = r.driver_id
      LEFT JOIN campus_locations pl ON pl.location_id = r.pickup_location_id
      LEFT JOIN campus_locations dl ON dl.location_id = r.dropoff_location_id`;

    if (role === 'Rider') {
      query = `${joinFragment} WHERE r.rider_id = $1 ORDER BY r.requested_at DESC LIMIT 20`;
      params.push(user_id);
    } else if (role === 'Driver') {
      query = `${joinFragment} WHERE r.driver_id = $1
               AND r.ride_status NOT IN ('COMPLETED','CANCELLED','NO_SHOW')
               ORDER BY r.requested_at DESC`;
      params.push(user_id);
    } else {
      query = `${joinFragment}
               WHERE r.ride_status NOT IN ('COMPLETED','CANCELLED','NO_SHOW')
               ORDER BY r.requested_at ASC`;
    }

    const { rows } = await pool.query(query, params);
    res.json({ rides: rows });
  } catch (err) {
    logger.error('getRides error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const createRide = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    const {
      pickup_location_id, pickup_address_text, pickup_latitude, pickup_longitude,
      dropoff_location_id, dropoff_address_text, dropoff_latitude, dropoff_longitude,
    } = req.body;

    if (!pickup_latitude || !pickup_longitude || !dropoff_latitude || !dropoff_longitude) {
      res.status(400).json({ error: 'Coordinates are required' });
      return;
    }

    const eta = await calculateETA(parseFloat(pickup_latitude), parseFloat(pickup_longitude));
    const ride_id = uuidv4();

    const { rows } = await pool.query(
      `INSERT INTO rides (
         ride_id, rider_id,
         pickup_location_id, pickup_address_text, pickup_latitude, pickup_longitude,
         dropoff_location_id, dropoff_address_text, dropoff_latitude, dropoff_longitude,
         ride_status, estimated_wait_time_ms
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'REQUESTED',$11) RETURNING *`,
      [
        ride_id, authReq.user.user_id,
        pickup_location_id || null, pickup_address_text || null,
        pickup_latitude, pickup_longitude,
        dropoff_location_id || null, dropoff_address_text || null,
        dropoff_latitude, dropoff_longitude,
        eta.estimated_wait_ms,
      ]
    );

    await pool.query(
      `INSERT INTO ride_logs (log_id, ride_id, actor_id, actor_role, event_type)
       VALUES ($1,$2,$3,'Rider','StatusChange')`,
      [uuidv4(), ride_id, authReq.user.user_id]
    );

    emitToDispatchers('new_ride_request', {
      ride: rows[0],
      suggested_driver_id: eta.suggested_driver_id,
      eta_ms: eta.estimated_wait_ms,
    });

    res.status(201).json({ ride: rows[0], eta_ms: eta.estimated_wait_ms, suggested_driver_id: eta.suggested_driver_id });
  } catch (err) {
    logger.error('createRide error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const VALID_VEHICLES = ['Black Van', 'Blue Van', 'Backup'];

export const assignRide = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { vehicle } = req.body;
    if (!vehicle || !VALID_VEHICLES.includes(vehicle)) {
      res.status(400).json({ error: `vehicle required — must be one of: ${VALID_VEHICLES.join(', ')}` });
      return;
    }

    const authReq = req as any;
    const { rows } = await pool.query(
      `UPDATE rides SET assigned_vehicle=$1, ride_status='ASSIGNED', assignment_time=NOW(), updated_at=NOW()
       WHERE ride_id=$2 AND ride_status='REQUESTED' RETURNING *`,
      [vehicle, id]
    );
    if (!rows[0]) { res.status(404).json({ error: 'Ride not found or already assigned' }); return; }

    await pool.query(
      `INSERT INTO ride_logs (log_id, ride_id, actor_id, actor_role, event_type)
       VALUES ($1,$2,$3,'Dispatcher','StatusChange')`,
      [uuidv4(), id, authReq.user.user_id]
    );

    const { rows: riderToken } = await pool.query(
      `SELECT fcm_token FROM users WHERE user_id=$1`, [rows[0].rider_id]
    );
    if (riderToken[0]?.fcm_token) {
      await sendPushNotification(riderToken[0].fcm_token, {
        title: 'Ride Assigned',
        body: `The ${vehicle} is on its way!`,
        data: { ride_id: id },
      });
    }

    const { rows: updated } = await pool.query(`SELECT r.*,
      u.first_name || ' ' || u.last_name AS rider_name,
      pl.location_name AS pickup_name,
      dl.location_name AS dropoff_name
      FROM rides r
      LEFT JOIN users u ON u.user_id = r.rider_id
      LEFT JOIN campus_locations pl ON pl.location_id = r.pickup_location_id
      LEFT JOIN campus_locations dl ON dl.location_id = r.dropoff_location_id
      WHERE r.ride_id=$1`, [id]);

    emitRideUpdate(id, 'ride_status_update', { ride_id: id, status: 'ASSIGNED', ride: updated[0] });
    emitToDispatchers('ride_updated', { ride_id: id, status: 'ASSIGNED', ride: updated[0] });
    res.json({ ride: updated[0] });
  } catch (err) {
    logger.error('assignRide error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const VALID_TRANSITIONS: Record<string, string> = {
  ASSIGNED: 'ON_WAY', ON_WAY: 'ARRIVED', ARRIVED: 'STARTED', STARTED: 'COMPLETED',
};

export const updateRideStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    const { id } = req.params;
    const { status, reason } = req.body;

    const { rows: current } = await pool.query(`SELECT * FROM rides WHERE ride_id = $1`, [id]);
    if (!current[0]) { res.status(404).json({ error: 'Ride not found' }); return; }
    const ride = current[0];

    const isTerminal = ['NO_SHOW', 'CANCELLED'].includes(status);
    if (!isTerminal && status !== VALID_TRANSITIONS[ride.ride_status]) {
      res.status(400).json({ error: `Invalid transition: ${ride.ride_status} → ${status}` });
      return;
    }

    const timeFields: Record<string, string> = {};
    if (status === 'ARRIVED') { timeFields.driver_arrival_time = 'NOW()'; timeFields.wait_timer_start = 'NOW()'; }
    if (status === 'STARTED') timeFields.ride_start_time = 'NOW()';
    if (['COMPLETED', 'NO_SHOW', 'CANCELLED'].includes(status)) timeFields.ride_completion_time = 'NOW()';

    const extraFields = Object.entries(timeFields).map(([k]) => `${k} = NOW()`).join(', ');
    const setClauses = extraFields ? `, ${extraFields}` : '';

    await pool.query(
      `UPDATE rides SET ride_status=$1, updated_at=NOW()
       ${reason ? `, cancellation_reason='${reason.replace(/'/g, "''")}'` : ''}
       ${setClauses}
       WHERE ride_id=$2`,
      [status, id]
    );

    if (['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(status)) {
      await pool.query(`UPDATE drivers SET current_ride_id=NULL WHERE driver_id=$1`, [ride.driver_id]);
    }

    await pool.query(
      `INSERT INTO ride_logs (log_id, ride_id, actor_id, actor_role, event_type)
       VALUES ($1,$2,$3,$4,'StatusChange')`,
      [uuidv4(), id, authReq.user.user_id, authReq.user.role]
    );

    const notifMap: Record<string, { title: string; body: string }> = {
      ON_WAY:    { title: 'Driver On the Way', body: 'Your driver is heading to you.' },
      ARRIVED:   { title: 'Driver Arrived', body: 'Your driver is here! You have 5 minutes.' },
      COMPLETED: { title: 'Ride Complete', body: 'Thanks for using ACES+!' },
      NO_SHOW:   { title: 'Ride Cancelled', body: 'You were marked as a no-show.' },
    };
    const { rows: rToken } = await pool.query(`SELECT fcm_token FROM users WHERE user_id=$1`, [ride.rider_id]);
    if (rToken[0]?.fcm_token && notifMap[status]) {
      await sendPushNotification(rToken[0].fcm_token, { ...notifMap[status], data: { ride_id: id } });
    }

    const { rows: updated } = await pool.query(`SELECT * FROM rides WHERE ride_id=$1`, [id]);
    emitRideUpdate(id, 'ride_status_update', { ride_id: id, status, ride: updated[0] });
    emitToDispatchers('ride_updated', { ride_id: id, status, ride: updated[0] });
    res.json({ ride: updated[0] });
  } catch (err) {
    logger.error('updateRideStatus error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const sendMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    const { id } = req.params;
    const { message_content } = req.body;
    if (!message_content?.trim()) { res.status(400).json({ error: 'Message cannot be empty' }); return; }

    const { rows } = await pool.query(
      `SELECT * FROM rides WHERE ride_id=$1 AND ride_status IN ('ASSIGNED','ON_WAY','ARRIVED','STARTED')`, [id]
    );
    if (!rows[0]) { res.status(400).json({ error: 'Messaging only available on active rides' }); return; }

    const log_id = uuidv4();
    await pool.query(
      `INSERT INTO ride_logs (log_id, ride_id, actor_id, actor_role, event_type, message_content)
       VALUES ($1,$2,$3,$4,'Message',$5)`,
      [log_id, id, authReq.user.user_id, authReq.user.role, message_content]
    );

    const msg = { log_id, ride_id: id, actor_id: authReq.user.user_id, actor_role: authReq.user.role, message_content, logged_at: new Date().toISOString() };
    emitRideUpdate(id, 'new_message', msg);
    emitToDispatchers('new_message', msg);
    res.status(201).json({ message: msg });
  } catch (err) {
    logger.error('sendMessage error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const triggerEmergency = async (req: Request, res: Response): Promise<void> => {
  try {
    const authReq = req as any;
    const { id } = req.params;
    const { rows } = await pool.query(
      `UPDATE rides SET is_emergency_active=TRUE, updated_at=NOW()
       WHERE ride_id=$1 AND rider_id=$2 RETURNING *`,
      [id, authReq.user.user_id]
    );
    if (!rows[0]) { res.status(404).json({ error: 'Ride not found' }); return; }

    await pool.query(
      `INSERT INTO ride_logs (log_id, ride_id, actor_id, actor_role, event_type, is_emergency)
       VALUES ($1,$2,$3,'Rider','Emergency',TRUE)`,
      [uuidv4(), id, authReq.user.user_id]
    );

    const payload = {
      ride_id: id,
      rider_name: rows[0].rider_name ?? 'Rider',
      pickup_latitude: rows[0].pickup_latitude,
      pickup_longitude: rows[0].pickup_longitude,
      assigned_vehicle: rows[0].assigned_vehicle,
    };
    emitToDispatchers('emergency_alert', payload);
    emitRideUpdate(id, 'emergency_alert', payload);
    res.json({ success: true });
  } catch (err) {
    logger.error('triggerEmergency error', err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getRideLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT rl.*, u.first_name || ' ' || u.last_name AS actor_name
       FROM ride_logs rl LEFT JOIN users u ON u.user_id = rl.actor_id
       WHERE rl.ride_id=$1 ORDER BY rl.logged_at ASC`,
      [id]
    );
    res.json({ logs: rows });
  } catch (err) {
    logger.error('getRideLogs error', err);
    res.status(500).json({ error: 'Server error' });
  }
};
