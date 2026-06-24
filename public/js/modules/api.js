/**
 * ============================================================
 * API.JS - Client-side API Client
 * ============================================================
 *
 * Wrapper untuk fetch API calls dari client-side.
 * Handle semua HTTP requests ke backend.
 *
 * @module modules/api
 */

'use strict';

// ============================================================
// KONFIGURASI
// ============================================================
const API_BASE_URL = '/api/v1';
const AUTH_TOKEN_KEY = 'auth_token';

/**
 * Default headers untuk semua requests.
 */
const DEFAULT_HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
};

// ============================================================
// AUTH TOKEN MANAGEMENT
// ============================================================

/**
 * Simpan auth token ke localStorage.
 *
 * @param {string} token - JWT token
 */
function setAuthToken(token) {
    if (token) {
        localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
}

/**
 * Ambil auth token dari localStorage.
 *
 * @returns {string|null} JWT token atau null
 */
function getAuthToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY);
}

/**
 * Hapus auth token dari localStorage.
 */
function removeAuthToken() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
}

/**
 * Decode JWT token dan return payload.
 *
 * @param {string} token - JWT token
 * @returns {Object|null} Decoded payload atau null
 */
function decodeJWT(token) {
    if (!token) return null;

    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (e) {
        console.error('Failed to decode JWT:', e);
        return null;
    }
}

/**
 * Ambil user info dari JWT token.
 *
 * @returns {Object|null} User object atau null
 */
function getUserFromToken() {
    const token = getAuthToken();
    if (!token) return null;

    const payload = decodeJWT(token);
    if (!payload) return null;

    // Cek apakah token sudah expired
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
        console.log('Token expired, removing...');
        removeAuthToken();
        return null;
    }

    return {
        id: payload.id,
        email: payload.email,
        role: payload.role,
        tenantId: payload.tenantId
    };
}

/**
 * Cek apakah user sedang login.
 *
 * @returns {boolean} True jika login
 */
function isAuthenticated() {
    return !!getAuthToken();
}

// ============================================================
// API REQUEST
// ============================================================

/**
 * Generic API request function.
 *
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} API response
 */
async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    // Ambil token dari localStorage
    const token = getAuthToken();

    const config = {
        method: options.method || 'GET',
        headers: {
            ...DEFAULT_HEADERS,
            ...options.headers
        },
        credentials: 'include' // Include cookies
    };

    // Tambahkan Authorization header jika ada token
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }

    if (options.body && typeof options.body === 'object') {
        config.body = JSON.stringify(options.body);
    }

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        // Handle 401 Unauthorized
        if (response.status === 401) {
            removeAuthToken();
            // Trigger event untuk update UI
            window.dispatchEvent(new CustomEvent('auth:logout'));
        }

        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    } catch (err) {
        if (err.message === 'Failed to fetch') {
            throw new Error('Tidak dapat terhubung ke server');
        }
        throw err;
    }
}

/**
 * GET request.
 *
 * @param {string} endpoint - API endpoint
 * @returns {Promise<Object>} API response
 */
async function get(endpoint) {
    return request(endpoint, { method: 'GET' });
}

/**
 * POST request.
 *
 * @param {string} endpoint - API endpoint
 * @param {Object} body - Request body
 * @returns {Promise<Object>} API response
 */
async function post(endpoint, body) {
    return request(endpoint, {
        method: 'POST',
        body
    });
}

/**
 * PUT request.
 *
 * @param {string} endpoint - API endpoint
 * @param {Object} body - Request body
 * @returns {Promise<Object>} API response
 */
async function put(endpoint, body) {
    return request(endpoint, {
        method: 'PUT',
        body
    });
}

/**
 * DELETE request.
 *
 * @param {string} endpoint - API endpoint
 * @returns {Promise<Object>} API response
 */
async function del(endpoint) {
    return request(endpoint, { method: 'DELETE' });
}

// Export API client
window.API = {
    request,
    get,
    post,
    put,
    delete: del,
    // Auth utilities
    setAuthToken,
    getAuthToken,
    removeAuthToken,
    decodeJWT,
    getUserFromToken,
    isAuthenticated,
    AUTH_TOKEN_KEY
};
