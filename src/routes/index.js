/**
 * ============================================================
 * INDEX.JS - Main Router / Route Aggregator
 * ============================================================
 *
 * File ini menggabungkan semua routes aplikasi.
 * Dipanggil oleh app.js di root level.
 *
 * Struktur routes:
 * - /         -> Home page
 * - /booking  -> Halaman booking (setelah login)
 * - /auth/*   -> Auth routes (login, register, logout)
 * - /api/*    -> Internal API routes
 *
 * @module routes
 */

'use strict';

const express = require('express');
const router = express.Router();

// Import controllers
const homeController = require('../controllers/homeController');

// Import route modules
const authRoutes = require('./authRoutes');

// Import middleware
const { attachUser } = require('../middleware/sessionMiddleware');

// ============================================================
// GLOBAL MIDDLEWARE
// Attach user info ke semua request
// ============================================================
router.use(attachUser);

// ============================================================
// PUBLIC ROUTES
// ============================================================

/**
 * GET /
 * Halaman utama dengan slideshow.
 */
router.get('/', homeController.showHome);

/**
 * GET /booking
 * Halaman booking/pemesanan.
 * Memerlukan login.
 */
router.get('/booking', homeController.showBooking);

// ============================================================
// AUTH ROUTES
// Semua route autentikasi (login, register, logout)
// ============================================================
router.use('/', authRoutes);

// ============================================================
// API ROUTES (Internal)
// ============================================================

/**
 * GET /api/items/:tenantId
 * Get items untuk tenant tertentu.
 */
router.get('/api/items/:tenantId', homeController.getItems);

// ============================================================
// EXPORT ROUTER
// ============================================================
module.exports = router;
