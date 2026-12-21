import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

import {
    connectDatabase,
    disconnectDatabase,
} from '../dist/config/database.js';

import {
    runInTransaction,
} from '../dist/dal/transaction.manager.js';

async function verifyDatabase() {
    let collection;

    const collectionName =
        `_verification_${randomUUID()}`;

    try {
        // Connection test
        await connectDatabase();

        const db = mongoose.connection.db;

        assert.ok(db, 'Database connection is unavailable');

        // Ping test
        await db.command({ ping: 1 });

        console.log('[PASS] Database ping');

        // Create an isolated temporary collection
        collection = await db.createCollection(collectionName);

        // Commit test
        console.log('Running commit test...');

        await runInTransaction(async (session) => {
            await collection.insertOne(
                { phase: 'commit', value: 1 },
                { session },
            );

            await collection.insertOne(
                { phase: 'commit', value: 2 },
                { session },
            );
        });

        const committedCount = await collection.countDocuments({
            phase: 'commit',
        });

        assert.equal(
            committedCount,
            2,
            'Both documents must be committed',
        );

        console.log('[PASS] Transaction commit');

        // Rollback test
        console.log('Running rollback test...');

        const rollbackError = new Error('Intentional rollback');

        await assert.rejects(
            () =>
                runInTransaction(async (session) => {
                    await collection.insertOne(
                        { phase: 'rollback', value: 3 },
                        { session },
                    );

                    throw rollbackError;
                }),
            (error) => error === rollbackError,
        );

        const rolledBackCount = await collection.countDocuments({
            phase: 'rollback',
        });

        assert.equal(
            rolledBackCount,
            0,
            'The rolled-back document must not exist',
        );

        const totalCount = await collection.countDocuments();

        assert.equal(totalCount, 2);

        console.log('[PASS] Transaction rollback');
    } finally {
        try {
            if (collection) {
                await collection.drop();

                console.log('[PASS] Temporary collection removed');
            }
        } finally {
            await disconnectDatabase();
        }
    }
}

try {
    await verifyDatabase();

    console.log('All database verification tests passed');
} catch (error) {
    console.error(
        'Database verification failed:',
        error instanceof Error ? error.name : 'UnknownError',
    );

    process.exitCode = 1;
}