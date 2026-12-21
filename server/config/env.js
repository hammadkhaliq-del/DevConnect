export function validateEnv() {
    if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
        console.error(
            "FATAL: JWT_SECRET environment variable is missing. Set it in server/.env before starting the server."
        );
        process.exit(1);
    }
}

export function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || !secret.trim()) {
        throw new Error("JWT_SECRET environment variable is not configured.");
    }
    return secret;
}
