/**
 * ============================================================
 * AUTHRESPONSE.JS - Response Handler dari Backend Login
 * ============================================================
 *
 * Handle redirect/response dari backend login page.
 * Backend di localhost:3000/login.html akan melakukan redirect
 * setelah login berhasil.
 *
 * @module utils/authResponse
 */

'use strict';

/**
 * URL Backend Login
 */
const BACKEND_LOGIN_URL = process.env.BACKEND_URL
    ? `${process.env.BACKEND_URL}/login.html`
    : 'http://localhost:3000/login.html';

/**
 * URL Backend Register (jika ada)
 */
const BACKEND_REGISTER_URL = process.env.BACKEND_URL
    ? `${process.env.BACKEND_URL}/register.html`
    : 'http://localhost:3000/register.html';

/**
 * Redirect ke halaman login backend.
 *
 * @param {Response} res - Express response
 */
function redirectToBackendLogin(res) {
    res.redirect(BACKEND_LOGIN_URL);
}

/**
 * Redirect ke halaman register backend.
 *
 * @param {Response} res - Express response
 */
function redirectToBackendRegister(res) {
    res.redirect(BACKEND_REGISTER_URL);
}

/**
 * Handle login success dari backend.
 * Backend akan redirect ke URL ini dengan query param setelah login.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
function handleLoginCallback(req, res) {
    // Cek apakah ada token/session dari backend
    // Jika ada, simpan ke session local dan redirect ke home
    if (req.query.token || req.query.session) {
        // TODO: Validate token dengan backend API
        // Untuk sekarang, redirect ke home
        return res.redirect('/');
    }

    // Jika callback tanpa token, berarti belum login
    // Redirect ke backend login
    res.redirect('/login');
}

/**
 * Helper untuk build redirect URL dengan return parameter.
 *
 * @param {string} backendUrl - URL backend
 * @param {string} returnUrl - URL untuk redirect setelah login
 * @returns {string} Full URL dengan query param
 */
function buildRedirectUrl(backendUrl, returnUrl) {
    const separator = backendUrl.includes('?') ? '&' : '?';
    return `${backendUrl}${separator}return=${encodeURIComponent(returnUrl)}`;
}

module.exports = {
    BACKEND_LOGIN_URL,
    BACKEND_REGISTER_URL,
    redirectToBackendLogin,
    redirectToBackendRegister,
    handleLoginCallback,
    buildRedirectUrl
};
