/**
 * ============================================================
 * APP.JS - Entry Point Utama Express Application
 * ============================================================
 *
 * File ini adalah titik masuk utama aplikasi.
 * Bertugas:
 *   - Load semua konfigurasi (dotenv, constants)
 *   - Setup middleware (static files, JSON, session dengan Redis)
 *   - Setup view engine (EJS)
 *   - Mount semua routes
 *   - Setup error handler global
 *
 * @author Junior Developer Team
 * @date 2026-06-24
 */

'use strict';

// ============================================================
// 1. LOAD DEPENDENCIES
// ============================================================
const express = require('express');
const session = require('express-session');
const RedisStore = require('connect-redis').default;
const Redis = require('ioredis');
const path = require('path');

// Load environment variables
require('dotenv').config();

// Load konfigurasi aplikasi
const config = require('./config');
const { errorHandler } = require('./middleware/errorHandler');
const routes = require('./routes');
const loadUser = require('./middleware/loadUser');


// ============================================================
// 2. INISIALISASI APP
// ============================================================
const app = express();

// ============================================================
// 3. SETUP REDIS CLIENT
// ============================================================
/**
 * Inisialisasi client Redis untuk session store.
 * Redis sudah berjalan di localhost:6379 (bookify_redis)
 */
const redisClient = new Redis({
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password || undefined,
    lazyConnect: true,
    retryStrategy: (times) => {
        if (times > 3) {
            console.warn('⚠️  Redis connection failed, using memory store');
            return null; // Stop retry
        }
        return Math.min(times * 100, 3000);
    }
});

// Handle Redis connection events
redisClient.on('error', (err) => {
    console.warn('⚠️  Redis Client Error:', err.message);
});

redisClient.on('connect', () => {
    console.log('✅  Redis client connected');
});

// ============================================================
// 4. SETUP MIDDLEWARE
// ============================================================

// --- View Engine (EJS) ---
// EJS untuk template rendering (server-side)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Static Files ---
// CSS, JS, Images disajikan dari folder public
app.use(express.static(path.join(__dirname, '..', 'public')));

// --- Body Parser ---
// Parse JSON dan URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Session dengan Redis Store ---
// Session disimpan di Redis agar persist antar restart
const sessionConfig = {
    store: new RedisStore({ client: redisClient }),
    name: config.session.name,
    secret: config.session.secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: config.app.env === 'production', // HTTPS only di production
        httpOnly: true,
        maxAge: config.session.maxAge
    }
};

// Mount session middleware
app.use(session(sessionConfig));

// mount user dari api
app.use(loadUser);


// ============================================================
// 5. SETUP ROUTES
// ============================================================
/**
 * Semua routes di-mount ke app.
 * Struktur routes:
 *   /         -> Halaman home (slideshow)
 *   /login    -> Halaman login
 *   /register -> Halaman register
 *   /booking  -> Halaman booking (setelah login)
 *   /logout   -> Logout user
 *   /api/*    -> Internal API routes
 */
app.use('/', routes);

// ============================================================
// 6. GLOBAL ERROR HANDLER
// ============================================================
/**
 * Menangkap semua error yang terjadi di aplikasi.
 * Dipanggil otomatis oleh Express jika ada error yang tidak ditangani.
 */
app.use(errorHandler);

// ============================================================
// 7. 404 HANDLER
// ============================================================
/**
 * Menangani request ke route yang tidak ada.
 */
app.use((req, res, next) => {
    res.status(404).render('pages/404', {
        title: 'Page Not Found',
        message: 'Halaman yang Anda cari tidak ditemukan.'
    });
});

// ============================================================
// 8. START SERVER
// ============================================================
/**
 * Mulai server Express.
 * Prioritas port:
 *   1. process.env.PORT (dari environment)
 *   2. config.app.port (dari config/index.js)
 *   3. 3001 (default fallback)
 */
const PORT = process.env.PORT || config.app.port || 3001;

async function startServer() {
    try {
        // Coba koneksi ke Redis
        await redisClient.connect().catch(() => {
            console.warn('⚠️  Using in-memory session (Redis unavailable)');
        });

        // Start server
        app.listen(PORT, () => {
            console.log('╔════════════════════════════════════════════════╗');
            console.log('║   🏢 Coworking Landing Page Started!            ║');
            console.log('╠════════════════════════════════════════════════╣');
            console.log(`║   📍 URL:  http://localhost:${PORT}                ║`);
            console.log(`║   🌍 Env:  ${config.app.env.padEnd(28)}║`);
            console.log(`║   🔧 API:  ${config.api.baseUrl.padEnd(28)}║`);
            console.log('╚════════════════════════════════════════════════╝');
        });
    } catch (err) {
        console.error('❌  Gagal start server:', err.message);
        process.exit(1);
    }
}

startServer();

// Export app untuk testing
module.exports = app;
