import { pool } from '../db';
import { logger } from './logger';

const AVERAGE_SPEED_MPH = 15;

export const haversineDistance = (
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number => {
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export interface ETAResult {
  estimated_wait_ms: number;
  suggested_driver_id: string | null;
  distance_miles: number | null;
}

export const calculateETA = async (
  pickupLat: number,
  pickupLon: number
): Promise<ETAResult> => {
  try {
    const { rows } = await pool.query(
      `SELECT d.driver_id, d.current_latitude, d.current_longitude
       FROM drivers d
       WHERE d.is_on_shift = TRUE
         AND d.current_ride_id IS NULL
         AND d.current_latitude IS NOT NULL
         AND d.current_longitude IS NOT NULL`
    );

    if (rows.length === 0) {
      return { estimated_wait_ms: 10 * 60 * 1000, suggested_driver_id: null, distance_miles: null };
    }

    let nearest = rows[0];
    let minDistance = haversineDistance(
      pickupLat, pickupLon,
      parseFloat(rows[0].current_latitude),
      parseFloat(rows[0].current_longitude)
    );

    for (const row of rows.slice(1)) {
      const dist = haversineDistance(
        pickupLat, pickupLon,
        parseFloat(row.current_latitude),
        parseFloat(row.current_longitude)
      );
      if (dist < minDistance) { minDistance = dist; nearest = row; }
    }

    const etaMs = Math.round((minDistance / AVERAGE_SPEED_MPH) * 60 * 60 * 1000);
    const clampedEta = Math.min(Math.max(etaMs, 2 * 60 * 1000), 20 * 60 * 1000);

    return {
      estimated_wait_ms: clampedEta,
      suggested_driver_id: nearest.driver_id,
      distance_miles: Math.round(minDistance * 100) / 100,
    };
  } catch (err) {
    logger.error('ETA calculation error', err);
    return { estimated_wait_ms: 8 * 60 * 1000, suggested_driver_id: null, distance_miles: null };
  }
};
