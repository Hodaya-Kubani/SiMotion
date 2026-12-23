import type { StoredUser } from '../dal/repositories/user.repository.js';

declare module 'express-serve-static-core' {
    interface Request {
        /**
         * Authenticated user loaded from the database.
         * Available after successful authentication.
         */
        user?: StoredUser;
    }
}