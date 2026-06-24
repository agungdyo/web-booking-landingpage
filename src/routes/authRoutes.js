/**
 * ============================================================
 * AUTHRoutes.JS - Routes untuk Autentikasi
 * ============================================================
 *
 * Handle redirect ke backend service untuk autentikasi.
 *
 * Flow:
 * - GET /login    -> Render halaman dengan tombol redirect
 * - GET /auth/login -> Redirect ke backend login
 * - GET /register -> Render halaman dengan tombol redirect
 * - GET /auth/register -> Redirect ke backend register
 * - GET /auth/callback -> Handle callback dari backend
 * - GET /logout   -> Clear session
 *
 * @module routes/authRoutes
 */

'use strict';

const express = require('express');
const router = express.Router();

// Import controllers
const authController = require('../controllers/authController');

/**
 * GET /login
 * Tampilkan halaman login dengan tombol redirect ke backend.
 */
router.get('/login', authController.showLogin);

/**
 * GET /auth/login
 * Redirect ke halaman login backend.
 */
router.get('/auth/login', authController.redirectToBackend);

/**
 * GET /register
 * Tampilkan halaman register dengan tombol redirect ke backend.
 */
router.get('/register', authController.showRegister);

/**
 * GET /auth/register
 * Redirect ke halaman register backend.
 */
router.get('/auth/register', authController.redirectToBackend);

/**
 * GET /auth/callback
 * Handle callback setelah login di backend.
 */
router.get('/auth/callback', authController.handleCallback);

/**
 * GET /logout
 * Clear session dan redirect.
 */
router.get('/logout', authController.logout);

// Export router
module.exports = router;
