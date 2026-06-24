/**
 * ============================================================
 * SESSIONMIDDLEWARE.JS - Middleware untuk Cek Session
 * ============================================================
 *
 * Middleware yang mengecek apakah user sudah login.
 * Jika belum login, redirect ke halaman login.
 *
 * @module middleware/sessionMiddleware
 */

'use strict';

const { ERROR_MESSAGES } = require('../config/constants');

/**
 * Middleware: Cek apakah user sudah login.
 *
 * Cek session.userId atau session.isAuthenticated.
 * Jika ada, lanjut ke next().
 * Jika tidak, redirect ke halaman login.
 *
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next function
 */
function requireAuth(req, res, next) {
    // Cek apakah ada session user
    const isAuthenticated = req.session?.userId || req.session?.isAuthenticated;

    if (isAuthenticated) {
        // User sudah login, lanjut
        return next();
    }

    // User belum login
    // Simpan URL yang ingin diakses untuk redirect setelah login
    req.session.returnTo = req.originalUrl;

    // Redirect ke halaman login
    return res.redirect('/login');
}

/**
 * Middleware: Cek apakah user BELUM login.
 * Digunakan di halaman login/register.
 * Jika sudah login, redirect ke home.
 *
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next function
 */
function guestOnly(req, res, next) {
    // Cek apakah ada session user
    const isAuthenticated = req.session?.userId || req.session?.isAuthenticated;

    if (!isAuthenticated) {
        // User belum login, lanjut ke halaman login/register
        return next();
    }

    // User sudah login, redirect ke home
    return res.redirect('/');
}

/**
 * Middleware: Attach user data ke request.
 * Untuk kemudahan akses user data di controller/view.
 *
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next function
 */
function attachUser(req, res, next) {
    // Attach user info ke request jika ada session
    if (req.session?.user) {
        res.locals.user = req.session.user;
        res.locals.isAuthenticated = true;
    } else {
        res.locals.user = null;
        res.locals.isAuthenticated = false;
    }
    next();
}

/**
 * Helper: Cek apakah user adalah admin.
 *
 * @param {Request} req - Express request object
 * @returns {boolean} True jika user adalah admin
 */
function isAdmin(req) {
    return req.session?.user?.role === 'admin' ||
           req.session?.user?.role === 'tenant_admin';
}

/**
 * Helper: Cek apakah user adalah tenant.
 *
 * @param {Request} req - Express request object
 * @returns {boolean} True jika user adalah tenant
 */
function isTenant(req) {
    return req.session?.user?.role === 'tenant_admin' ||
           req.session?.user?.role === 'tenant_user';
}

module.exports = {
    requireAuth,
    guestOnly,
    attachUser,
    isAdmin,
    isTenant
};
