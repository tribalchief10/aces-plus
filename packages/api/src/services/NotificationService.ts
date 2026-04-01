import * as admin from 'firebase-admin';
import { config } from '../config';
import { logger } from './logger';

let initialized = false;

const initFirebase = () => {
  if (initialized || !config.firebase.projectId) return;
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: config.firebase.projectId,
        privateKey: config.firebase.privateKey,
        clientEmail: config.firebase.clientEmail,
      }),
    });
    initialized = true;
    logger.info('Firebase Admin initialized');
  } catch (err) {
    logger.warn('Firebase init failed — push notifications disabled');
  }
};

initFirebase();

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export const sendPushNotification = async (
  fcmToken: string,
  payload: NotificationPayload
): Promise<void> => {
  if (!initialized || !fcmToken) return;
  try {
    await admin.messaging().send({
      token: fcmToken,
      notification: { title: payload.title, body: payload.body },
      data: payload.data || {},
    });
  } catch (err) {
    logger.error('Push notification failed', err);
  }
};
