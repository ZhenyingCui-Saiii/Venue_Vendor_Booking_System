import "dotenv/config";

function required(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }

    return value;
}

function booleanValue(name: string, fallback: boolean): boolean {
    const value = process.env[name];

    if (value === undefined) {
        return fallback;
    }

    return value.toLowerCase() === "true";
}

export const env = {
    nodeEnv: process.env.NODE_ENV ?? "development",
    port: Number(process.env.PORT ?? 3001),

    db: {
        host: required("DB_HOST"),
        port: Number(process.env.DB_PORT ?? 1433),
        username: required("DB_USERNAME"),
        password: required("DB_PASSWORD"),
        database: required("DB_NAME"),
        encrypt: booleanValue("DB_ENCRYPT", false),
        logging: booleanValue("DB_LOGGING", true),
        synchronize: booleanValue("DB_SYNCHRONIZE", true),
    },

    jwt: {
        secret: required("JWT_SECRET"),
        expiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
    },
};
