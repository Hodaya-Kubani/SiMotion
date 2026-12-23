import { Schema, model } from 'mongoose';

import {
    AccountStatus,
    SystemRole,
    firstNameSchema,
    lastNameSchema,
    emailSchema,
    usernameSchema,
    type User,
} from '@simotion/shared';

/**
 * Internal database representation of a user.
 * Extends the shared public user fields with
 * server-only data and MongoDB date representation.
 */
export type UserRecord = Omit<User, 'id' | 'lastLoginAt'> & {
    passwordHash: string;
    lastLoginAt: Date | null;
};

/**
 * Defines the structure, validation rules,
 * defaults and indexes of the users collection.
 */
const userSchema = new Schema<UserRecord>(
    {
        firstName: {
            type: String,
            required: true,
            trim: true,
            validate: (value: string) =>
                firstNameSchema.safeParse(value).success,
        },

        lastName: {
            type: String,
            required: true,
            trim: true,
            validate: (value: string) =>
                lastNameSchema.safeParse(value).success,
        },

        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            validate: (value: string) =>
                usernameSchema.safeParse(value).success,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            validate: (value: string) =>
                emailSchema.safeParse(value).success,
        },

        passwordHash: {
            type: String,
            required: true,
            select: false,
        },

        systemRole: {
            type: String,
            enum: Object.values(SystemRole),
            required: true,
            default: SystemRole.USER,
        },

        accountStatus: {
            type: String,
            enum: Object.values(AccountStatus),
            required: true,
            default: AccountStatus.PENDING,
        },

        lastLoginAt: {
            type: Date,
            default: null,
        },
    },
    {
        collection: 'users',

        toJSON: {
            transform: (_doc, ret) => {
                const { passwordHash, __v, ...safeUser } = ret;

                return safeUser;
            },
        },
    },
);

export const UserModel = model<UserRecord>(
    'User',
    userSchema,
);