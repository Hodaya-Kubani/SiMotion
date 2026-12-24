import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { httpLogger } from './common/logger/logger.js';
import { apiRouter } from './routes/api.routes.js';
import { notFoundMiddleware, errorMiddleware } from './middleware/error.middleware.js';
import { csrfProtection } from './middleware/csrf.middleware.js';

export const app = express();

// Middlewares
app.use(httpLogger);

app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true,
}));

//app.use(csrfProtection);

app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api', apiRouter);

// Error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);