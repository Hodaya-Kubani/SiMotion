import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

/**
 * Hashes a password before storing it in the database.
 *
 * @param password - The validated plain-text password.
 * @returns The bcrypt password hash.
 */
export function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verifies whether a password matches its stored hash.
 *
 * @param password - The password provided by the user.
 * @param passwordHash - The hash stored in the database.
 * @returns True if the password matches, otherwise false.
 */
export function verifyPassword(
    password: string,
    passwordHash: string,
): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
}