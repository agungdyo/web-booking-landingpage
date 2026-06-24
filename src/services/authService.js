/**
 * ============================================================
 * AUTHSERVICE.JS - Logic Autentikasi & Integrasi Backend
 * ============================================================
 *
 * Handle komunikasi dengan backend untuk autentikasi.
 * Cek session/user via endpoint /auth/me.
 *
 * @module services/authService
 */

'use strict';

const apiClient = require('./apiClient');
const { API_ENDPOINTS } = require('../config/constants');

/**
 * Format data user dari response API.
 *
 * @param {Object} rawUser - Raw user data dari API
 * @returns {Object} User object yang sudah diformat
 */
function formatUser(rawUser) {
    if (!rawUser) return null;

    return {
        id: rawUser.id,
        email: rawUser.email,
        name: rawUser.name || rawUser.fullName || 'User',
        role: rawUser.role || 'user',
        tenantId: rawUser.tenantId || null,
        tenantName: rawUser.tenantName || null,
        isActive: rawUser.isActive ?? true,
        lastLogin: rawUser.lastLogin || null,
        createdAt: rawUser.createdAt || null
    };
}

/**
 * Cek apakah user saat ini sudah login.
 * Gunakan endpoint /auth/me untuk verifikasi session.
 *
 * @returns {Promise<Object|null>} User object jika login, null jika tidak
 */
async function getCurrentUser() {
    try {
        const response = await apiClient.get(API_ENDPOINTS.AUTH_ME);

        if (response.success && response.data) {
            return formatUser(response.data);
        }

        return null;
    } catch (err) {
        // Jika 401/UNAUTHORIZED, user belum login
        if (err.statusCode === 401) {
            return null;
        }

        // Error lainnya
        console.warn('Auth check failed:', err.message);
        return null;
    }
}

module.exports = {
    getCurrentUser,
    formatUser
};
