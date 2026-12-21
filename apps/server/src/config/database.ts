import mongoose from 'mongoose';

import { env } from './env.js';
import { logger } from '../common/logger/logger.js';

mongoose.connection.on('error', (error: Error) => {
    logger.error(
        { errorName: error.name },
        'MongoDB connection error',
    );
});

export async function connectDatabase(): Promise<void> {
    logger.info('Connecting to MongoDB');

    await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 30_000,
    });

    logger.info('MongoDB connected successfully');
}

export async function disconnectDatabase(): Promise<void> {
    await mongoose.disconnect();

    logger.info('MongoDB disconnected successfully');
}