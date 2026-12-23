import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { Writable } from 'node:stream';

import { Types } from 'mongoose';

import {
    AccountStatus,
    SystemRole,
    registerSchema,
    type RegisterInput,
} from '@simotion/shared';

import {
    connectDatabase,
    disconnectDatabase,
} from '../config/database.js';

import { logger } from '../common/logger/logger.js';
import { hashPassword } from '../common/utils/password.js';
import { userRepository } from '../dal/repositories/user.repository.js';

const BOOTSTRAP_ADMIN_ID = new Types.ObjectId(
    '000000000000000000000001',
);

/**
 * Reads administrator details from an interactive terminal.
 * Hides the password while it is being entered.
 *
 * @returns Validated registration details or null.
 */
async function readAdminDetails(): Promise<RegisterInput | null> {
    let hideOutput = false;

    const output = new Writable({
        write(chunk, _encoding, callback) {
            if (!hideOutput) {
                stdout.write(chunk);
            }

            callback();
        },
    });

    const rl = createInterface({
        input: stdin,
        output,
        terminal: true,
    });

    const controller = new AbortController();

    rl.on('SIGINT', () => controller.abort());

    try {
        const options = { signal: controller.signal };

        const firstName = await rl.question('First name: ', options);
        const lastName = await rl.question('Last name: ', options);
        const username = await rl.question('Username: ', options);
        const email = await rl.question('Email: ', options);

        stdout.write('Password: ');
        hideOutput = true;

        let password: string;

        try {
            password = await rl.question('', options);
        } finally {
            hideOutput = false;
            stdout.write('\n');
        }

        const result = registerSchema.safeParse({
            firstName,
            lastName,
            username,
            email,
            password,
        });

        if (!result.success) {
            logger.error('Invalid administrator details');
            return null;
        }

        return result.data;
    } finally {
        rl.close();
    }
}

/**
 * Creates the initial approved system administrator.
 * Does not create another administrator if one already exists.
 */
async function bootstrapAdmin(): Promise<void> {
    if (!stdin.isTTY || !stdout.isTTY) {
        logger.error('An interactive terminal is required');
        process.exitCode = 1;
        return;
    }

    try {
        await connectDatabase();

        if (await userRepository.existsAdmin()) {
            logger.info('An administrator already exists');
            return;
        }

        await userRepository.ensureIndexes();

        const details = await readAdminDetails();

        if (!details) {
            process.exitCode = 1;
            return;
        }

        const { password, ...userData } = details;

        const passwordHash = await hashPassword(password);

        await userRepository.create({
            ...userData,
            _id: BOOTSTRAP_ADMIN_ID,
            passwordHash,
            systemRole: SystemRole.ADMIN,
            accountStatus: AccountStatus.APPROVED,
        });

        logger.info('Initial administrator created successfully');
    } finally {
        await disconnectDatabase();
    }
}

void bootstrapAdmin().catch((error: unknown) => {
    logger.error(
        {
            errorName:
                error instanceof Error ? error.name : 'UnknownError',
        },
        'Administrator bootstrap failed',
    );

    process.exitCode = 1;
});