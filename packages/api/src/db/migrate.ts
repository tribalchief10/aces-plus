import { pool } from './index';
import { logger } from '../services/logger';

export const migrate = async (): Promise<void> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email       VARCHAR(255) UNIQUE NOT NULL,
        first_name  VARCHAR(100) NOT NULL,
        last_name   VARCHAR(100) NOT NULL,
        role        VARCHAR(20) NOT NULL DEFAULT 'Rider'
                    CHECK (role IN ('Rider','Driver','Dispatcher','Admin','MasterAdmin')),
        is_active   BOOLEAN NOT NULL DEFAULT TRUE,
        fcm_token   VARCHAR(512),
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);

    await client.query(`ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS avatar_url TEXT`);
    await client.query(`ALTER TABLE IF EXISTS rides ADD COLUMN IF NOT EXISTS assigned_vehicle VARCHAR(50)`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS drivers (
        driver_id            UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
        vehicle_identifier   VARCHAR(50),
        is_on_shift          BOOLEAN NOT NULL DEFAULT FALSE,
        shift_start_time     TIMESTAMPTZ,
        shift_end_time       TIMESTAMPTZ,
        current_ride_id      UUID UNIQUE,
        current_latitude     DECIMAL(10,8),
        current_longitude    DECIMAL(11,8),
        last_location_update TIMESTAMPTZ
      )`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS campus_locations (
        location_id   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        location_name VARCHAR(150) NOT NULL UNIQUE,
        latitude      DECIMAL(10,8) NOT NULL,
        longitude     DECIMAL(11,8) NOT NULL,
        is_active     BOOLEAN NOT NULL DEFAULT TRUE,
        created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS rides (
        ride_id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        rider_id               UUID NOT NULL REFERENCES users(user_id),
        driver_id              UUID REFERENCES drivers(driver_id),
        pickup_location_id     UUID REFERENCES campus_locations(location_id),
        pickup_address_text    TEXT,
        pickup_latitude        DECIMAL(10,8) NOT NULL,
        pickup_longitude       DECIMAL(11,8) NOT NULL,
        dropoff_location_id    UUID REFERENCES campus_locations(location_id),
        dropoff_address_text   TEXT,
        dropoff_latitude       DECIMAL(10,8) NOT NULL,
        dropoff_longitude      DECIMAL(11,8) NOT NULL,
        requested_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        scheduled_time         TIMESTAMPTZ,
        ride_status            VARCHAR(20) NOT NULL DEFAULT 'REQUESTED'
                               CHECK (ride_status IN ('REQUESTED','ASSIGNED','ON_WAY','ARRIVED','STARTED','COMPLETED','CANCELLED','NO_SHOW')),
        estimated_wait_time_ms INTEGER,
        assignment_time        TIMESTAMPTZ,
        driver_arrival_time    TIMESTAMPTZ,
        ride_start_time        TIMESTAMPTZ,
        ride_completion_time   TIMESTAMPTZ,
        wait_timer_start       TIMESTAMPTZ,
        wait_duration_ms       INTEGER,
        outcome_by             VARCHAR(20),
        cancellation_reason    TEXT,
        is_emergency_active    BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS ride_logs (
        log_id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        ride_id         UUID NOT NULL REFERENCES rides(ride_id) ON DELETE CASCADE,
        actor_id        UUID REFERENCES users(user_id),
        actor_role      VARCHAR(20) NOT NULL,
        event_type      VARCHAR(30) NOT NULL,
        message_content TEXT,
        is_emergency    BOOLEAN NOT NULL DEFAULT FALSE,
        logged_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS driver_shifts (
        shift_id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        driver_id          UUID NOT NULL REFERENCES drivers(driver_id),
        vehicle_id         VARCHAR(50),
        check_in_time      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        check_out_time     TIMESTAMPTZ,
        total_duration_sec INTEGER,
        rides_completed    INTEGER NOT NULL DEFAULT 0
      )`);

    await client.query('COMMIT');
    logger.info('Database migration completed successfully');
  } catch (err) {
    await client.query('ROLLBACK');
    logger.error('Migration failed', err);
    throw err;
  } finally {
    client.release();
  }
};
