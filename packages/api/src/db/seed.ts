import { pool } from './index';
import { migrate } from './migrate';
import { logger } from '../services/logger';
import { v4 as uuidv4 } from 'uuid';

const LOCATIONS = [
  // ── Residence Halls ──────────────────────────────────────
  { name: 'Andreen Hall',                      lat: 41.50539, lng: -90.55134 },
  { name: 'Erickson Hall',                     lat: 41.50468, lng: -90.55094 },
  { name: 'Westerlin Hall',                    lat: 41.50611, lng: -90.55201 },
  { name: 'Swanson Hall',                      lat: 41.50575, lng: -90.55162 },
  { name: 'Naeseth Hall',                      lat: 41.50441, lng: -90.55073 },
  { name: 'Arbaugh Hall',                      lat: 41.50502, lng: -90.55248 },
  { name: 'Slater Hall',                       lat: 41.50558, lng: -90.55312 },
  { name: 'Augustana Apartments',              lat: 41.50395, lng: -90.55180 },

  // ── Academic Buildings ───────────────────────────────────
  { name: 'Old Main',                          lat: 41.50693, lng: -90.55042 },
  { name: 'Denkmann Memorial Hall',            lat: 41.50658, lng: -90.55109 },
  { name: 'Olin Center',                       lat: 41.50601, lng: -90.54981 },
  { name: 'Tredway Library',                   lat: 41.50672, lng: -90.55163 },
  { name: 'Bergendoff Hall of Fine Arts',      lat: 41.50718, lng: -90.55198 },
  { name: 'Hanson Hall of Science',            lat: 41.50548, lng: -90.54932 },
  { name: 'Carver Center',                     lat: 41.50452, lng: -90.54891 },
  { name: 'Sorensen Hall',                     lat: 41.50623, lng: -90.55047 },
  { name: 'Seminary Hall',                     lat: 41.50761, lng: -90.55132 },
  { name: 'Founders Hall',                     lat: 41.50521, lng: -90.55012 },

  // ── Dining ───────────────────────────────────────────────
  { name: 'Gerber Center (Dining & Union)',    lat: 41.50634, lng: -90.55071 },
  { name: 'The Brew (Coffee Shop)',            lat: 41.50641, lng: -90.55078 },

  // ── Campus Services & Recreation ────────────────────────
  { name: 'Augustana Campus Recreation Center (ACRC)', lat: 41.50401, lng: -90.54971 },
  { name: 'Admissions House',                  lat: 41.50748, lng: -90.55087 },
  { name: 'Brunner Theatre Center',            lat: 41.50589, lng: -90.55231 },
  { name: 'Centennial Hall',                   lat: 41.50711, lng: -90.55061 },
  { name: 'Wilson Center',                     lat: 41.50477, lng: -90.55148 },
  { name: 'Public Safety Office',              lat: 41.50512, lng: -90.55089 },
  { name: 'Campus Health Center',              lat: 41.50531, lng: -90.55102 },
  { name: 'Rock Island Service Center',       lat: 41.50488, lng: -90.55267 },

  // ── Parking & Transit ────────────────────────────────────
  { name: 'Main Parking Lot — 38th Street',   lat: 41.50348, lng: -90.54863 },
  { name: 'South Campus Parking',             lat: 41.50281, lng: -90.54921 },
  { name: 'Slater Hall Parking Lot',          lat: 41.50561, lng: -90.55341 },
  { name: 'Westerlin Parking Lot',            lat: 41.50628, lng: -90.55248 },
  { name: '7th Avenue & 38th Street',         lat: 41.50341, lng: -90.54798 },
];

const seed = async () => {
  logger.info('Running migrations...');
  await migrate();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Clear existing locations and re-seed fresh
    await client.query(`DELETE FROM campus_locations`);
    logger.info('Cleared existing campus locations');

    let inserted = 0;
    for (const loc of LOCATIONS) {
      await client.query(
        `INSERT INTO campus_locations (location_id, location_name, latitude, longitude)
         VALUES ($1, $2, $3, $4)`,
        [uuidv4(), loc.name, loc.lat, loc.lng]
      );
      inserted++;
    }
    logger.info(`Seeded ${inserted} campus locations`);

    // Seed MasterAdmin if not exists
    await client.query(
      `INSERT INTO users (user_id, email, first_name, last_name, role)
       VALUES ($1,'admin@augustana.edu','System','Admin','MasterAdmin')
       ON CONFLICT (email) DO NOTHING`,
      [uuidv4()]
    );

    await client.query('COMMIT');
    logger.info('Seed complete ✓');
  } catch (err) {
    await client.query('ROLLBACK');
    logger.error('Seed failed', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
};

seed().catch(err => { console.error(err); process.exit(1); });
