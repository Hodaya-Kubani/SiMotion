import { Router } from 'express';

// import { authRouter } from './auth.routes.js';
// import { userRouter } from './user.routes.js';
// import { scenarioRouter } from './scenario.routes.js';

export const apiRouter = Router();

// Health check
apiRouter.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    data: {
      status: 'ok',
      service: 'simotion-server',
    },
  });
});

// // Authentication
// apiRouter.use('/auth', authRouter);

// // User management
// apiRouter.use('/admin/users', userRouter);

// // Scenarios
// apiRouter.use('/scenarios', scenarioRouter);