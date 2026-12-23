import type {
    ClientSession,
    FilterQuery,
    Types,
} from 'mongoose';

import {
    SystemRole,
    type AccountStatus,
    type GetAdminUsersQuery,
} from '@simotion/shared';

import {
    UserModel,
    type UserRecord,
} from '../../models/user.model.js';

/**
 * Internal user record without sensitive password data.
 */
export type StoredUser = Omit<UserRecord, 'passwordHash'> & {
    _id: Types.ObjectId;
};

/**
 * User record containing the password hash for authentication.
 */
export type StoredUserWithPassword = StoredUser & {
    passwordHash: string;
};

export type CreateUserData = Omit<UserRecord, 'lastLoginAt'> & {
    _id?: Types.ObjectId;
};

/**
 * Escapes special RegExp characters.
 * Returns a literal search pattern.
 */
function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const userRepository = {
    /**
     * Creates a user and returns the stored record without the password hash.
     */
    async create(
        data: CreateUserData,
        session?: ClientSession,
    ): Promise<StoredUser> {
        const user = new UserModel(data);

        await user.save({ session });

        const { passwordHash, ...record } = user.toObject();

        return record;
    },

    /**
     * Returns a user by ID, or null if not found.
     */
    async findById(
        userId: string,
        session?: ClientSession,
    ): Promise<StoredUser | null> {
        return UserModel.findById(userId)
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Finds a user by email.
     * Returns the user without the password hash,
     * or null if the user does not exist.
     */
    async findByEmail(
        email: string,
        session?: ClientSession,
    ): Promise<StoredUser | null> {
        return UserModel.findOne({
            email: email.trim().toLowerCase(),
        })
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Finds a user by username.
     * Returns the user without the password hash,
     * or null if the user does not exist.
     */
    async findByUsername(
        username: string,
        session?: ClientSession,
    ): Promise<StoredUser | null> {
        return UserModel.findOne({
            username: username.trim().toLowerCase(),
        })
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Finds a user by email or username, including the password hash.
     * Used exclusively for authentication.
     */
    async findByIdentifierWithPassword(
        identifier: string,
        session?: ClientSession,
    ): Promise<StoredUserWithPassword | null> {
        return UserModel.findOne({
            $or: [
                { email: identifier },
                { username: identifier },
            ],
        })
            .select('+passwordHash')
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Checks whether an administrator already exists.
     */
    async existsAdmin(
        session?: ClientSession,
    ): Promise<boolean> {
        const result = await UserModel.exists({
            systemRole: SystemRole.ADMIN,
        })
            .session(session ?? null)
            .exec();

        return result !== null;
    },

    /**
    * Ensures that all user collection indexes exist.
    */
    async ensureIndexes(): Promise<void> {
        await UserModel.createIndexes();
    },

    /**
     * Returns users matching the supplied search and account status filters.
     */
    async findAll(
        query: GetAdminUsersQuery = {},
        session?: ClientSession,
    ): Promise<StoredUser[]> {
        const filter: FilterQuery<UserRecord> = {};

        if (query.accountStatus !== undefined) {
            filter.accountStatus = query.accountStatus;
        }

        if (query.search) {
            const pattern = new RegExp(
                escapeRegExp(query.search),
                'i',
            );

            filter.$or = [
                { firstName: pattern },
                { lastName: pattern },
                { username: pattern },
                { email: pattern },
            ];
        }

        return UserModel.find(filter)
            .sort({ email: 1 })
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Updates the last successful login date.
     * Returns the updated user or null if not found.
     */
    async updateLastLoginAt(
        userId: string,
        lastLoginAt: Date,
        session?: ClientSession,
    ): Promise<StoredUser | null> {
        return UserModel.findByIdAndUpdate(
            userId,
            { $set: { lastLoginAt } },
            {
                new: true,
                runValidators: true,
                session,
            },
        )
            .lean()
            .exec();
    },

    /**
     * Updates the account status of a regular user.
     * Returns the updated record or null if not found.
     */
    async updateAccountStatus(
        userId: string,
        accountStatus: AccountStatus,
        session?: ClientSession,
    ): Promise<StoredUser | null> {
        return UserModel.findOneAndUpdate(
            {
                _id: userId,
                systemRole: SystemRole.USER,
            },
            { $set: { accountStatus } },
            {
                new: true,
                runValidators: true,
                session,
            },
        )
            .lean()
            .exec();
    },
};