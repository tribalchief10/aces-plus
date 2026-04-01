import { Router } from 'express';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { config } from '../config';
import { googleCallback, getMe, updateFcmToken } from '../controllers/authController';
import { getRides, createRide, assignRide, updateRideStatus, sendMessage, triggerEmergency, getRideLogs } from '../controllers/ridesController';
import { getDrivers, shiftCheckIn, shiftCheckOut, updateLocation } from '../controllers/driversController';
import { getUsers, updateUserRole, toggleUserStatus, getLocations, createLocation, updateCampusLocation, getAnalytics, exportRidesCsv } from '../controllers/adminController';
import { authenticate, requireRole } from '../middleware/auth';

passport.use(new GoogleStrategy(
  { clientID: config.google.clientId, clientSecret: config.google.clientSecret, callbackURL: config.google.callbackUrl },
  (_at, _rt, profile, done) => done(null, profile)
));

const router = Router();

// Auth
router.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/auth/google/callback', passport.authenticate('google', { session: false }), googleCallback);
router.get('/auth/me', authenticate, getMe);
router.patch('/auth/fcm-token', authenticate, updateFcmToken);

// Rides
router.get('/rides', authenticate, getRides);
router.post('/rides', authenticate, requireRole('Rider'), createRide);
router.patch('/rides/:id/assign', authenticate, requireRole('Dispatcher', 'Admin', 'MasterAdmin'), assignRide);
router.patch('/rides/:id/status', authenticate, updateRideStatus);
router.post('/rides/:id/message', authenticate, sendMessage);
router.post('/rides/:id/emergency', authenticate, triggerEmergency);
router.get('/rides/:id/logs', authenticate, requireRole('Dispatcher', 'Admin', 'MasterAdmin'), getRideLogs);

// Drivers
router.get('/drivers', authenticate, requireRole('Dispatcher', 'Admin', 'MasterAdmin'), getDrivers);
router.post('/drivers/shift/checkin', authenticate, requireRole('Driver'), shiftCheckIn);
router.post('/drivers/shift/checkout', authenticate, requireRole('Driver'), shiftCheckOut);
router.patch('/drivers/location', authenticate, requireRole('Driver'), updateLocation);

// Admin
router.get('/admin/users', authenticate, requireRole('Admin', 'MasterAdmin'), getUsers);
router.patch('/admin/users/:id/role', authenticate, requireRole('Admin', 'MasterAdmin'), updateUserRole);
router.patch('/admin/users/:id/status', authenticate, requireRole('Admin', 'MasterAdmin'), toggleUserStatus);
router.get('/admin/locations', authenticate, getLocations);
router.post('/admin/locations', authenticate, requireRole('Admin', 'MasterAdmin'), createLocation);
router.patch('/admin/locations/:id', authenticate, requireRole('Admin', 'MasterAdmin'), updateCampusLocation);
router.get('/admin/analytics', authenticate, requireRole('Dispatcher', 'Admin', 'MasterAdmin'), getAnalytics);
router.get('/admin/export/rides.csv', authenticate, requireRole('Admin', 'MasterAdmin'), exportRidesCsv);

export default router;
