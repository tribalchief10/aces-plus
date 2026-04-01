import express from 'express';
import http from 'http';
import cors from 'cors';
import passport from 'passport';
import { config } from './config';
import { connectDB } from './db';
import { migrate } from './db/migrate';
import { initSockets } from './sockets';
import routes from './routes';
import { logger } from './services/logger';

const app = express();
const httpServer = http.createServer(app);

app.use(cors({ origin: config.allowedOrigins, credentials: true }));
app.use(express.json());
app.use(passport.initialize());
app.use('/api', routes);
app.get('/health', (_req, res) => res.json({ status: 'ok', env: config.nodeEnv }));

const start = async () => {
  try {
    await connectDB();
    await migrate();
    initSockets(httpServer);
    httpServer.listen(config.port, () => {
      logger.info(`ACES+ API running on http://localhost:${config.port}`);
    });
  } catch (err) {
    logger.error('Failed to start server', err);
    process.exit(1);
  }
};

start();
