/**
 * ============================================================
 * INDEX.JS - Config Aggregator
 * ============================================================
 *
 * File ini export semua konfigurasi dari satu tempat.
 * Import: const config = require('./config');
 *
 * @module config
 */

'use strict';

// Load environment variables
require('dotenv').config();

/**
 * Konfigurasi aplikasi utama.
 */
const app = {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT, 10) || 3001,
    name: 'Coworking Landing Page',
    version: '1.0.0'
};

/**
 * Konfigurasi backend API.
 */
const api = {
    baseUrl: process.env.BACKEND_URL || 'http://localhost:3000',
    apiUrl: process.env.BACKEND_API || 'http://localhost:3000/api/v1',

    // Helper untuk build full URL
    endpoint: (path) => `${process.env.BACKEND_API || 'http://localhost:3000/api/v1'}${path}`,

    // Default headers untuk semua request
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
};

/**
 * Konfigurasi Redis.
 */
const redis = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    url: process.env.REDIS_URL || 'redis://localhost:6379'
};

/**
 * Konfigurasi session.
 */
const session = {
    name: process.env.SESSION_NAME || 'session_id',
    secret: process.env.SESSION_SECRET || 'change-this-secret-in-production',
    maxAge: parseInt(process.env.SESSION_MAX_AGE, 10) || 86400000, // 24 jam
    secure: process.env.NODE_ENV === 'production'
};

/**
 * Konfigurasi paths.
 */
const paths = {
    public: 'public',
    views: 'views',
    images: 'public/images',
    css: 'public/css',
    js: 'public/js'
};

// ============================================================
// EXPORT SEMUA KONFIGURASI
// ============================================================
module.exports = {
    app,
    api,
    redis,
    session,
    paths,

    // Convenience exports
    isProduction: app.env === 'production',
    isDevelopment: app.env === 'development'
};
