/**
 * ============================================================
 * AUTHCONTROLLER.JS - Controller untuk Auth Routes
 * ============================================================
 *
 * Handle semua request terkait autentikasi:
 * - GET /login  -> Render halaman login
 * - POST /login -> Proses login
 * - GET /register -> Render halaman register
 * - POST /register -> Proses register
 * - GET /logout -> Proses logout
 *
 * @module controllers/authController
 */

'use strict';

const authService = require('../services/authService');
const { SUCCESS_MESSAGES } = require('../config/constants');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * Render halaman login.
 * Jika user sudah login, redirect ke home.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
const showLogin = (req, res) => {
    res.render('pages/login', {
        title: 'Login',
        error: null,
        oldEmail: null
    });
};

/**
 * Proses login form submission.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
const postLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Panggil auth service untuk login
    const result = await authService.login({ email, password });

    if (!result.success) {
        // Login gagal, render ulang form dengan error
        return res.render('pages/login', {
            title: 'Login',
            error: result.message,
            oldEmail: email
        });
    }

    // Login berhasil, simpan user ke session
    req.session.userId = result.user.id;
    req.session.user = result.user;
    req.session.isAuthenticated = true;

    // Redirect ke halaman sebelumnya atau home
    const returnTo = req.session.returnTo || '/';
    delete req.session.returnTo;

    res.redirect(returnTo);
});

/**
 * Render halaman register.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
const showRegister = (req, res) => {
    res.render('pages/register', {
        title: 'Register',
        error: null,
        oldData: null
    });
};

/**
 * Proses register form submission.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
const postRegister = asyncHandler(async (req, res) => {
    const { name, email, password, confirmPassword } = req.body;

    // Validasi konfirmasi password
    if (password !== confirmPassword) {
        return res.render('pages/register', {
            title: 'Register',
            error: 'Password dan konfirmasi password tidak sama',
            oldData: { name, email }
        });
    }

    // Panggil auth service untuk register
    const result = await authService.register({ name, email, password });

    if (!result.success) {
        // Register gagal
        return res.render('pages/register', {
            title: 'Register',
            error: result.message,
            oldData: { name, email }
        });
    }

    // Register berhasil, redirect ke login
    res.redirect('/login?registered=true');
});

/**
 * Proses logout.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
const logout = asyncHandler(async (req, res) => {
    // Panggil auth service untuk logout (notify backend)
    await authService.logout();

    // Hapus session
    req.session.destroy((err) => {
        if (err) {
            console.error('❌  Session destroy error:', err);
        }

        // Redirect ke home
        res.redirect('/');
    });
});

// ============================================================
// EXPORTS
// ============================================================
module.exports = {
    showLogin,
    postLogin,
    showRegister,
    postRegister,
    logout
};
