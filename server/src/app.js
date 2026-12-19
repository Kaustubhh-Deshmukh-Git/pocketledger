import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import config from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import entryRoutes from './routes/entry.routes.js';
import budgetRoutes from './routes/budget.routes.js';
import summaryRoutes from './routes/summary.routes.js';
import { authLimiter, apiLimiter } from './middleware/rateLimiters.js';
import { rejectOperatorKeys } from './middleware/rejectOperatorKeys.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

if (config.trustProxy) {
  app.set('trust proxy', config.trustProxy);
}

app.use(helmet());
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(rejectOperatorKeys);

if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      uptime: process.uptime(),
    },
  });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/entries', apiLimiter, entryRoutes);
app.use('/api/budget', apiLimiter, budgetRoutes);
app.use('/api/summary', apiLimiter, summaryRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
