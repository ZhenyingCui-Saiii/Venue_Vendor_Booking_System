import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

// Check password strength
export function isStrongPassword(password: string): boolean {
  return /^(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*]).{6,}$/.test(password);
}

// Hashes password for storing in database/localStorage
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
    password: string,
    passwordHash: string,
): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
}
