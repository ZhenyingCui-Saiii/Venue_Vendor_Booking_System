import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

export type AuthUser = {
    id: number;
    email: string;
    role: "hirer" | "vendor" | "admin";
};

function isAuthUserPayload(payload: JwtPayload): payload is JwtPayload & AuthUser {
    return (
        typeof payload.id === "number" &&
        typeof payload.email === "string" &&
        ["hirer", "vendor", "admin"].includes(String(payload.role))
    );
}

export function generateToken(user: AuthUser): string {
    const payload: AuthUser = {
        id: user.id,
        email: user.email,
        role: user.role,
    };

    return jwt.sign(payload, env.jwt.secret, {
        expiresIn: env.jwt.expiresIn,
    } as SignOptions);
}

export function verifyToken(token: string): AuthUser {
    const decoded = jwt.verify(token, env.jwt.secret);

    if (typeof decoded === "string" || !isAuthUserPayload(decoded)) {
        throw new Error("Invalid token payload");
    }

    return {
        id: decoded.id, 
        email: decoded.email, 
        role: decoded.role, 
    };
}