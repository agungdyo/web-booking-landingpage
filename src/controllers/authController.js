/**
 * ============================================================
 * AUTHCONTROLLER.JS - Controller untuk Auth Routes
 * ============================================================
 *
 * Handle redirect ke backend service untuk autentikasi.
 * Landing page ini adalah frontend-only, auth dilakukan di backend.
 *
 * Flow:
 * - GET /login -> Redirect ke backend login
 * - GET /register -> Redirect ke backend register
 * - GET /auth/callback -> Handle callback dari backend
 * - GET /logout -> Clear session
 *
 * @module controllers/authController
 */

'use strict';

// URL Backend dari environment
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';
const BACKEND_LOGIN_URL = `${BACKEND_URL}/login.html`;
const BACKEND_REGISTER_URL = `${BACKEND_URL}/register.html`;

/**
 * Render halaman login dengan tombol redirect.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
function showLogin(req, res) {
    res.render('pages/login', {
        title: 'Login',
        error: req.query.error || null
    });
}

/**
 * Redirect ke halaman register.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
function showRegister(req, res) {
    res.render('pages/register', {
        title: 'Register',
        error: req.query.error || null
    });
}

/**
 * Redirect ke halaman login backend.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
function redirectToBackend(req, res) {
    // Simpan return URL
    const returnUrl = req.query.return || '/';
    req.session.returnTo = returnUrl;

    // Redirect sesuai route
    const path = req.path;
    if (path.includes('register')) {
        res.redirect(BACKEND_REGISTER_URL);
    } else {
        res.redirect(BACKEND_LOGIN_URL);
    }
}

/**
 * Handle callback setelah login di backend.
 * Backend redirect ke /auth/callback dengan token.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
async function handleCallback(req, res) {
    try {
        const { token, error } = req.query;
        console.log('📥 Callback - token:', token ? 'ada' : 'tidak ada');
        console.log('📥 Callback - error:', error);

        if (error) {
            console.error('Auth callback error:', error);
            return res.redirect('/login?error=' + encodeURIComponent(error));
        }

        if (token) {
            // Simpan token ke session
            req.session.authToken = token;
            console.log('🔑 Token disimpan di session');


            // Ambil user info dari backend
            const authService = require('../services/authService');
            const user = await authService.getCurrentUser();
            console.log('👤 User dari backend:', user);


            if (user) {
                req.session.userId = user.id;
                req.session.user = user;
                req.session.isAuthenticated = true;
                console.log('✅ User disimpan di session');

            }else{
                console.warn('⚠️ Tidak ada token di callback');
            }
        }

        // Redirect ke return URL atau home
        const returnTo = req.session.returnTo || '/';
        delete req.session.returnTo;
        console.log('🔀 Redirect ke:', returnTo);

        res.redirect(returnTo);
    } catch (err) {
        console.error('Auth callback error:', err);
        res.redirect('/login?error=auth_failed');
    }
}

/**
 * Handle logout.
 * Clear session local.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
function logout(req, res) {
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destroy error:', err);
        }
        res.redirect('/');
    });
}

// ============================================================
// EXPORTS
// ============================================================
module.exports = {
    showLogin,
    showRegister,
    redirectToBackend,
    handleCallback,
    logout
};
