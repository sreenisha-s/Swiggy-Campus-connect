import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import foodRoutes from './routes/foodRoutes.js';
import groupRoutes from './routes/groupRoutes.js';
import lunchRoutes from './routes/lunchRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import mcpRoutes from './routes/mcpRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

const app = express();

app.use(helmet());
const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  if (env.clientUrl === '*') return true;
  if (
    [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'].includes(origin)
  ) {
    return true;
  }
  return /^https:\/\/[a-z0-9-]+\.onrender\.com$/i.test(origin);
};

app.use(
  cors({
    origin: (origin, cb) =>
      isAllowedOrigin(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS')),
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'Swiggy Campus Connect API',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/lunch-slots', lunchRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/mcp', mcpRoutes);
app.use('/api/orders', orderRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
