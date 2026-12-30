import type {
    UserRole
} from "../db/schema/users.schema.js";

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                sessionId: string;
                role: UserRole;
            };
        }
    }
}

export {};