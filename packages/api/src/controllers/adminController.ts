import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../db';
import { logger } from '../services/logger';

export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const { rows } = await pool.query(
      `SELECT u.user_id, u.email, u.first_name, u.last_name, u.role, u.is_active, u.created_at,
              d.vehicle_identifier, d.is_on_shift
       FROM users u LEFT JOIN drivers d ON d.driver_id = u.user_id
       ORDER BY u.role, u.last_name`
    );
    res.json({ users: rows });
  } catch (err) { logger.error('getUsers error', err); res.status(500).json({ error: 'Server error' }); }
};

export const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const validRoles = ['Rider', 'Dispatcher', 'Admin', 'MasterAdmin'];
    if (!validRoles.includes(role)) { res.status(400).json({ error: 'Invalid role' }); return; }
    await pool.query(`UPDATE users SET role=$1, updated_at=NOW() WHERE user_id=$2`, [role, id]);
    res.json({ success: true });
  } catch (err) { logger.error('updateUserRole error', err); res.status(500).json({ error: 'Server error' }); }
};

export const toggleUserStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `UPDATE users SET is_active=NOT is_active, updated_at=NOW() WHERE user_id=$1 RETURNING is_active`, [id]
    );
    res.json({ success: true, is_active: rows[0].is_active });
  } catch (err) { logger.error('toggleUserStatus error', err); res.status(500).json({ error: 'Server error' }); }
};

export const getLocations = async (_req: Request, res: Response): Promise<void> => {
  try {
    const { rows } = await pool.query(`SELECT * FROM campus_locations ORDER BY location_name`);
    res.json({ locations: rows });
  } catch (err) { logger.error('getLocations error', err); res.status(500).json({ error: 'Server error' }); }
};

export const createLocation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { location_name, latitude, longitude } = req.body;
    if (!location_name || latitude == null || longitude == null) {
      res.status(400).json({ error: 'location_name, latitude, longitude required' }); return;
    }
    const { rows } = await pool.query(
      `INSERT INTO campus_locations (location_id, location_name, latitude, longitude) VALUES ($1,$2,$3,$4) RETURNING *`,
      [uuidv4(), location_name, latitude, longitude]
    );
    res.status(201).json({ location: rows[0] });
  } catch (err) { logger.error('createLocation error', err); res.status(500).json({ error: 'Server error' }); }
};

export const updateCampusLocation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { location_name, latitude, longitude, is_active } = req.body;
    await pool.query(
      `UPDATE campus_locations SET
         location_name=COALESCE($1,location_name),
         latitude=COALESCE($2,latitude),
         longitude=COALESCE($3,longitude),
         is_active=COALESCE($4,is_active)
       WHERE location_id=$5`,
      [location_name, latitude, longitude, is_active, id]
    );
    res.json({ success: true });
  } catch (err) { logger.error('updateCampusLocation error', err); res.status(500).json({ error: 'Server error' }); }
};

export const getAnalytics = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalRides,
      avgWait,
      statusBreakdown,
      topPickups,
      ridesLast7Days,
      peakHours,
      vanUtilization,
      topDropoffs,
    ] = await Promise.all([
      // Total ride count
      pool.query(`SELECT COUNT(*) AS total FROM rides`),

      // Average wait time in minutes
      pool.query(
        `SELECT ROUND(AVG(estimated_wait_time_ms) / 60000.0, 1) AS avg_wait_min
         FROM rides
         WHERE estimated_wait_time_ms IS NOT NULL`
      ),

      // Count per ride_status
      pool.query(
        `SELECT ride_status, COUNT(*) AS count
         FROM rides
         GROUP BY ride_status`
      ),

      // Top 5 pickup locations
      pool.query(
        `SELECT cl.location_name, COUNT(*) AS count
         FROM rides r
         JOIN campus_locations cl ON cl.location_id = r.pickup_location_id
         GROUP BY cl.location_name
         ORDER BY count DESC
         LIMIT 5`
      ),

      // Rides per day for the last 7 days
      pool.query(
        `SELECT TO_CHAR(DATE_TRUNC('day', requested_at), 'YYYY-MM-DD') AS date,
                COUNT(*) AS count
         FROM rides
         WHERE requested_at >= NOW() - INTERVAL '7 days'
         GROUP BY DATE_TRUNC('day', requested_at)
         ORDER BY DATE_TRUNC('day', requested_at) ASC`
      ),

      // Top 5 hours of day by ride count
      pool.query(
        `SELECT EXTRACT(HOUR FROM requested_at)::int AS hour,
                COUNT(*) AS count
         FROM rides
         GROUP BY EXTRACT(HOUR FROM requested_at)
         ORDER BY count DESC
         LIMIT 5`
      ),

      // Completed rides per assigned_vehicle (van utilization)
      pool.query(
        `SELECT assigned_vehicle AS van, COUNT(*) AS count
         FROM rides
         WHERE ride_status = 'COMPLETED'
           AND assigned_vehicle IS NOT NULL
         GROUP BY assigned_vehicle
         ORDER BY count DESC`
      ),

      // Top 5 dropoff locations
      pool.query(
        `SELECT cl.location_name, COUNT(*) AS count
         FROM rides r
         JOIN campus_locations cl ON cl.location_id = r.dropoff_location_id
         GROUP BY cl.location_name
         ORDER BY count DESC
         LIMIT 5`
      ),
    ]);

    const total = parseInt(totalRides.rows[0].total) || 0;

    // Derive completion_rate and cancellation_rate from the status breakdown
    const statusMap: Record<string, number> = {};
    for (const row of statusBreakdown.rows) {
      statusMap[row.ride_status] = parseInt(row.count);
    }
    const completedCount = statusMap['COMPLETED'] ?? 0;
    const cancelledCount = (statusMap['CANCELLED'] ?? 0) + (statusMap['NO_SHOW'] ?? 0);
    const completionRate  = total > 0 ? parseFloat(((completedCount  / total) * 100).toFixed(1)) : 0;
    const cancellationRate = total > 0 ? parseFloat(((cancelledCount / total) * 100).toFixed(1)) : 0;

    res.json({
      total_rides: total,
      avg_wait_min: parseFloat(avgWait.rows[0].avg_wait_min) || 0,
      status_breakdown: statusBreakdown.rows,
      top_pickups: topPickups.rows,
      rides_last_7_days: ridesLast7Days.rows.map(r => ({ date: r.date, count: parseInt(r.count) })),
      peak_hours: peakHours.rows.map(r => ({ hour: r.hour, count: parseInt(r.count) })),
      completion_rate: completionRate,
      cancellation_rate: cancellationRate,
      van_utilization: vanUtilization.rows.map(r => ({ van: r.van, count: parseInt(r.count) })),
      top_dropoffs: topDropoffs.rows,
    });
  } catch (err) { logger.error('getAnalytics error', err); res.status(500).json({ error: 'Server error' }); }
};

export const exportRidesCsv = async (_req: Request, res: Response): Promise<void> => {
  try {
    const { rows } = await pool.query(
      `SELECT r.ride_id, r.ride_status, u.email AS rider_email, du.email AS driver_email,
              pl.location_name AS pickup, dl.location_name AS dropoff,
              r.requested_at, r.assignment_time, r.driver_arrival_time,
              r.ride_start_time, r.ride_completion_time,
              ROUND(r.estimated_wait_time_ms/60000.0,1) AS eta_min,
              r.outcome_by, r.cancellation_reason
       FROM rides r
       LEFT JOIN users u ON u.user_id = r.rider_id
       LEFT JOIN users du ON du.user_id = r.driver_id
       LEFT JOIN campus_locations pl ON pl.location_id = r.pickup_location_id
       LEFT JOIN campus_locations dl ON dl.location_id = r.dropoff_location_id
       ORDER BY r.requested_at DESC`
    );
    if (!rows.length) { res.status(204).end(); return; }
    const headers = Object.keys(rows[0]).join(',');
    const csvRows = rows.map(r => Object.values(r).map(v => `"${v ?? ''}"`).join(','));
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="aces_rides_export.csv"');
    res.send([headers, ...csvRows].join('\n'));
  } catch (err) { logger.error('exportRidesCsv error', err); res.status(500).json({ error: 'Server error' }); }
};
