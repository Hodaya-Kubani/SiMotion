import type { User } from "@simotion/shared";

declare global {
    namespace Express {
        interface Request {
            user?: User;
        }
    }
}

export {};