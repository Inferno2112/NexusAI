import { env } from "../../config/env.js";

export const getHealthStatus = () => {
    return {
        status: "healthy",
        service: `${env.APP_NAME} Backend`,
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    };
};