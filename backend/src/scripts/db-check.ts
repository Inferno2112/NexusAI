import {
    connectDatabase,
    disconnectDatabase
} from "../db/index.js";

const main = async () => {
    try {
        await connectDatabase();

        console.log("Database health check passed");

    } catch (error) {
        console.error(
            "Database health check failed:",
            error
        );

        process.exitCode = 1;

    } finally {
        await disconnectDatabase();
    }
};

void main();