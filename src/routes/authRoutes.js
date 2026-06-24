/**
 * ============================================================
 * AUTHRoutes.JS - Routes untuk Autentikasi
 * ============================================================
 *
 * Semua route terkait autentikasi:
 * - GET  /login    -> Halaman login form
 * - POST /login    -> Proses login
 * - GET  /register -> Halaman register form
 * - POST /register -> Proses register
 * - GET  /logout   -> Logout user
 *
 * @module routes/authRoutes
 */

'use strict';

const express = require('express');
const router = express.Router();

// Import controllers
const authController = require('../controllers/authController');

// Import middleware
const { guestOnly } = require('../middleware/sessionMiddleware');

/**
 * GET /login
 * Tampilkan halaman login.
 * Jika sudah login, redirect ke home.
 */
router.get('/login', guestOnly, authController.showLogin);

/**
 * POST /login
 * Proses login form submission.
 */
router.post('/login', guestOnly, authController.postLogin);

/**
 * GET /register
 * Tampilkan halaman register.
 * Jika sudah login, redirect ke home.
 */
router.get('/register', guestOnly, authController.showRegister);

/**
 * POST /register
 * Proses register form submission.
 */
router.post('/register', guestOnly, authController.postRegister);

/**
 * GET /logout
 * Proses logout dan redirect ke home.
 */
router.get('/logout', authController.logout);

// Export router
module.exports = router;
