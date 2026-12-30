import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
    PORT: z.coerce.number()
        .int()
        .min(1)
        .max(65535)
        .default(5001),

    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    CLIENT_URL: z.string()
        .url()
        .default("http://localhost:5173"),

    APP_NAME: z.string()
        .trim()
        .min(1, "Application name is required"),


    DATABASE_URL: z.string()
    .url()
    .refine(
        (url) =>
            url.startsWith("postgresql://") ||
            url.startsWith("postgres://"),
        {
            message: "Invalid PostgreSQL connection URL"
        }
    ),

    JWT_ACCESS_SECRET: z.string()
    .min(64, "JWT secret must be at least 64 characters")

});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error(
        "Invalid environment configuration:",
        result.error.issues
    );

    process.exit(1);
}



export const env = result.data;