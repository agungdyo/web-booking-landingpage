/**
 * ============================================================
 * REDIS.JS - Konfigurasi Redis Client
 * ============================================================
 *
 * Setup dan export Redis client untuk session store.
 * Redis digunakan untuk menyimpan session user secara persistent.
 *
 * @module config/redis
 */

'use strict';

const Redis = require('ioredis');
const RedisStore = require('connect-redis').default;

// Load environment variables
require('dotenv').config();

/**
 * Konfigurasi Redis dari environment.
 */
const redisConfig = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB, 10) || 0
};

/**
 * Inisialisasi Redis client baru.
 * Client ini digunakan oleh connect-redis untuk session store.
 */
const redisClient = new Redis({
    host: redisConfig.host,
    port: redisConfig.port,
    password: redisConfig.password,
    db: redisConfig.db,
    lazyConnect: true,  // Jangan langsung connect saat import
    retryStrategy: (times) => {
        if (times > 3) {
            console.warn('⚠️  Redis: Max retry reached, continuing without Redis');
            return null;
        }
        return Math.min(times * 100, 3000);
    }
});

// Event handlers untuk debugging
redisClient.on('connect', () => {
    console.log('✅  Redis: Connected successfully');
});

redisClient.on('error', (err) => {
    console.warn('⚠️  Redis: Connection error -', err.message);
});

redisClient.on('close', () => {
    console.log('ℹ️   Redis: Connection closed');
});

/**
 * Export Redis client dan store factory.
 * Store factory digunakan oleh express-session.
 */
module.exports = {
    redisClient,
    redisConfig,

    /**
     * Factory function untuk membuat Redis Store.
     * Dipanggil di app.js untuk setup session.
     *
     * @returns {RedisStore} Instance Redis Store untuk session
     */
    createStore: () => new RedisStore({ client: redisClient })
};
