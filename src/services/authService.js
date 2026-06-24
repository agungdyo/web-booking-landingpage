/**
 * ============================================================
 * AUTHSERVICE.JS - Logic Autentikasi & Integrasi Backend
 * ============================================================
 *
 * Handle semua logic terkait autentikasi:
 * - Login ke backend
 * - Register ke backend
 * - Cek session/user saat ini
 * - Logout
 *
 * Service ini berkomunikasi dengan backend API.
 * Tidak ada logic Express/Routing di sini.
 *
 * @module services/authService
 */

'use strict';

const apiClient = require('./apiClient');
const { API_ENDPOINTS } = require('../config/constants');

/**
 * Format data user dari response API.
 * Standarize struktur user object.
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
        // Panggil endpoint /auth/me
        // Backend akan return user data jika session valid
        // Return null jika session expired/tidak ada
        const response = await apiClient.get(API_ENDPOINTS.AUTH_ME);

        if (response.success && response.data) {
            return formatUser(response.data);
        }

        return null;
    } catch (err) {
        // Jika 401/UNAUTHORIZED, user belum login (bukan error)
        if (err.statusCode === 401) {
            return null;
        }

        // Error lainnya (network, server), return null juga
        console.warn('⚠️  Auth check failed:', err.message);
        return null;
    }
}

/**
 * Login user dengan credentials.
 *
 * @param {Object} credentials - { email, password }
 * @returns {Promise<Object>} { success, user, message }
 */
async function login(credentials) {
    try {
        // Validasi input dasar
        if (!credentials.email || !credentials.password) {
            return {
                success: false,
                message: 'Email dan password harus diisi'
            };
        }

        // Panggil endpoint login
        const response = await apiClient.post(API_ENDPOINTS.AUTH_LOGIN, {
            email: credentials.email,
            password: credentials.password
        });

        if (response.success && response.data) {
            return {
                success: true,
                user: formatUser(response.data),
                message: response.message || 'Login berhasil'
            };
        }

        return {
            success: false,
            message: response.message || 'Login gagal'
        };
    } catch (err) {
        // Handle specific error codes
        if (err.statusCode === 401) {
            return {
                success: false,
                message: 'Email atau password salah'
            };
        }

        if (err.code === 'NETWORK_ERROR') {
            return {
                success: false,
                message: 'Tidak dapat terhubung ke server'
            };
        }

        return {
            success: false,
            message: err.message || 'Login gagal'
        };
    }
}

/**
 * Register user baru.
 *
 * @param {Object} userData - { email, password, name, ... }
 * @returns {Promise<Object>} { success, message }
 */
async function register(userData) {
    try {
        // Validasi input dasar
        if (!userData.email || !userData.password) {
            return {
                success: false,
                message: 'Email dan password harus diisi'
            };
        }

        // Minimal password length
        if (userData.password.length < 6) {
            return {
                success: false,
                message: 'Password minimal 6 karakter'
            };
        }

        // Panggil endpoint register
        const response = await apiClient.post(API_ENDPOINTS.AUTH_REGISTER, userData);

        if (response.success) {
            return {
                success: true,
                message: response.message || 'Registrasi berhasil! Silakan login.'
            };
        }

        return {
            success: false,
            message: response.message || 'Registrasi gagal'
        };
    } catch (err) {
        // Handle specific error codes
        if (err.statusCode === 409 || err.statusCode === 400) {
            return {
                success: false,
                message: 'Email sudah terdaftar'
            };
        }

        if (err.code === 'NETWORK_ERROR') {
            return {
                success: false,
                message: 'Tidak dapat terhubung ke server'
            };
        }

        return {
            success: false,
            message: err.message || 'Registrasi gagal'
        };
    }
}

/**
 * Logout user.
 *
 * @returns {Promise<Object>} { success, message }
 */
async function logout() {
    try {
        const response = await apiClient.post(API_ENDPOINTS.AUTH_LOGOUT, {});

        return {
            success: true,
            message: response.message || 'Logout berhasil'
        };
    } catch (err) {
        // Logout tetap dianggap sukses meskipun API error
        // (user mungkin sudah expired anyway)
        console.warn('⚠️  Logout API failed:', err.message);
        return {
            success: true,
            message: 'Logout berhasil'
        };
    }
}

// ============================================================
// EXPORTS
// ============================================================
module.exports = {
    getCurrentUser,
    login,
    register,
    logout,
    formatUser
};
