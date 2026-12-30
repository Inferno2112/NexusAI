export const AUTH_CONFIG = {
    ACCESS_TOKEN_TTL_SECONDS: 15 * 60,

    REFRESH_TOKEN_TTL_MS:
        7 * 24 * 60 * 60 * 1000,

    ISSUER: "nexusai",

    AUDIENCE: "nexusai-api",

    REFRESH_COOKIE_NAME: "nexusai_refresh",

    BCRYPT_ROUNDS: 12
} as const;