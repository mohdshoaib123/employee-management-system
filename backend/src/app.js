import cors from 'cors';
import express from 'express';
import { CLIENT_ORIGIN } from './config/env.js';
import {
  globalfErrorHandler,
  notFoundHandler,
} from './middleware/errorMiddleware.js';
import employeeRoutes from './routes/employeeRoutes.js';

export function createApp() {
  const app = express();

  const allowedOrigins = CLIENT_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
    })
  );

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      success: true,
      status: 'ok',
      service: 'bmdu-employee-management-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/employees', employeeRoutes);

  app.use(notFoundHandler);
  app.use(globalfErrorHandler);

  return app;
}
