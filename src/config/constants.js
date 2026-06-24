/**
 * ============================================================
 * CONSTANTS.JS - Konstanta Aplikasi
 * ============================================================
 *
 * Berisi semua konstanta yang digunakan di aplikasi.
 * Mudah diubah di satu tempat, propagate ke seluruh app.
 *
 * @module config/constants
 */

'use strict';

/**
 * Konstanta untuk konfigurasi API backend.
 * Semua endpoint API centralize di sini.
 */
const API_ENDPOINTS = {
    // Endpoint autentikasi
    AUTH_ME: '/auth/me',
    AUTH_LOGIN: '/auth/login',
    AUTH_REGISTER: '/auth/register',
    AUTH_LOGOUT: '/auth/logout',

    // Endpoint untuk booking/coworking items
    ITEMS: '/items',
    ITEM_BY_ID: (id) => `/items/${id}`,
    ITEMS_BY_TENANT: (tenantId) => `/items?tenant_id=${tenantId}`,
    TENANT_BY_ID: (id) => `/tenants/${id}`
};

/**
 * Konstanta untuk tipe item coworking.
 */
const ITEM_TYPES = {
    GEDUNG: 'gedung',
    RUANGAN: 'ruangan',
    MEETING_ROOM: 'meeting_room',
    HOT_DESK: 'hot_desk',
    PRIVATE_OFFICE: 'private_office'
};

/**
 * Konstanta untuk tipe harga.
 */
const PRICE_TYPES = {
    PER_HOUR: 'per_hour',
    PER_DAY: 'per_day',
    PER_WEEK: 'per_week',
    PER_MONTH: 'per_month',
    PER_UNIT: 'per_unit'
};

/**
 * Konstanta HTTP status codes yang sering digunakan.
 */
const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_ERROR: 500
};

/**
 * Konstanta untuk session keys di Redis.
 */
const SESSION_KEYS = {
    USER: 'user',
    IS_AUTHENTICATED: 'isAuthenticated',
    TENANT_ID: 'tenantId'
};

/**
 * Konstanta untuk error messages.
 */
const ERROR_MESSAGES = {
    SESSION_EXPIRED: 'Session Anda telah berakhir. Silakan login kembali.',
    UNAUTHORIZED: 'Anda harus login untuk mengakses halaman ini.',
    NETWORK_ERROR: 'Terjadi kesalahan koneksi. Silakan coba lagi.',
    SERVER_ERROR: 'Terjadi kesalahan server. Silakan coba lagi nanti.',
    INVALID_CREDENTIALS: 'Email atau password salah.',
    REGISTRATION_FAILED: 'Registrasi gagal. Silakan coba lagi.'
};

/**
 * Konstanta untuk success messages.
 */
const SUCCESS_MESSAGES = {
    LOGIN_SUCCESS: 'Login berhasil! Selamat datang.',
    REGISTER_SUCCESS: 'Registrasi berhasil! Silakan login.',
    LOGOUT_SUCCESS: 'Logout berhasil. Sampai jumpa!',
    BOOKING_SUCCESS: 'Pemesanan berhasil! Kami akan menghubungi Anda.'
};

module.exports = {
    API_ENDPOINTS,
    ITEM_TYPES,
    PRICE_TYPES,
    HTTP_STATUS,
    SESSION_KEYS,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES
};
