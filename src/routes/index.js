/**
 * ============================================================
 * INDEX.JS - Main Router / Route Aggregator
 * ============================================================
 *
 * Landing page ini adalah proxy ke backend untuk autentikasi.
 * Login/Register langsung redirect ke backend.
 *
 * Struktur routes:
 * - /          -> Home page (slideshow)
 * - /booking   -> Halaman booking (setelah login)
 * - /login     -> Redirect ke backend login
 * - /register  -> Redirect ke backend register
 * - /logout    -> Clear session
 * - /api/*     -> Internal API routes
 *
 * @module routes
 */

'use strict';

const express = require('express');
const router = express.Router();

// Import controllers
const homeController = require('../controllers/homeController');

// Import middleware
const { attachUser } = require('../middleware/sessionMiddleware');

// Backend URL
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';

// ============================================================
// GLOBAL MIDDLEWARE
// Cek user session untuk semua request
// ============================================================
router.use(attachUser);

// ============================================================
// AUTH ROUTES - Langsung Redirect
// ============================================================

/**
 * GET /login
 * Redirect ke halaman login backend.
 */
router.get('/login', (req, res) => {
    res.redirect(`${BACKEND_URL}/login.html`);
});

/**
 * GET /register
 * Redirect ke halaman register backend.
 */
router.get('/register', (req, res) => {
    res.redirect(`${BACKEND_URL}/register.html`);
});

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
// API ROUTES (Internal)
// ============================================================

/**
 * GET /api/items/:tenantId
 * Get items untuk tenant tertentu.
 */
router.get('/api/items/:tenantId', homeController.getItems);

// ============================================================
// LOGOUT
// ============================================================

/**
 * GET /logout
 * Clear session dan redirect ke home.
 */
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destroy error:', err);
        }
        res.redirect('/');
    });
});

// ============================================================
// EXPORT ROUTER
// ============================================================
module.exports = router;
