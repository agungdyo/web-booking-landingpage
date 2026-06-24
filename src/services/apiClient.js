/**
 * ============================================================
 * APICLIENT.JS - HTTP Client Wrapper
 * ============================================================
 *
 * Wrapper untuk fetch API dengan error handling terstandarisasi.
 * Semua request ke backend melewati file ini.
 *
 * Kenapa wrapper?
 * - Konsistensi error handling
 * - Centralized logging
 * - Easy to modify/extend
 *
 * @module services/apiClient
 */

'use strict';

// Import dotenv untuk akses config
require('dotenv').config();

/**
 * Base URL untuk backend API.
 */
const BASE_URL = process.env.BACKEND_API || 'http://localhost:3000/api/v1';

/**
 * Custom error class untuk API errors.
 */
class ApiError extends Error {
    constructor(message, statusCode, code) {
        super(message);
        this.name = 'ApiError';
        this.statusCode = statusCode;
        this.code = code;
    }
}

/**
 * Helper untuk parse JSON response.
 * Lebih aman dari pada response.json() langsung.
 *
 * @param {Response} response - Fetch response object
 * @returns {Promise<Object>} Parsed JSON
 * @throws {ApiError} Jika parsing gagal
 */
async function parseResponse(response) {
    try {
        const contentType = response.headers.get('content-type');

        // Jika bukan JSON, throw error
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            throw new ApiError(
                `Expected JSON but got ${contentType || 'unknown'}: ${text.slice(0, 100)}`,
                response.status,
                'INVALID_RESPONSE'
            );
        }

        return await response.json();
    } catch (err) {
        if (err instanceof ApiError) throw err;
        throw new ApiError(`Failed to parse response: ${err.message}`, 500, 'PARSE_ERROR');
    }
}

/**
 * Main request function.
 * Handle semua HTTP methods dengan cara yang konsisten.
 *
 * @param {string} endpoint - API endpoint (tanpa base URL)
 * @param {Object} options - Fetch options
 * @param {string} options.method - HTTP method (GET, POST, PUT, DELETE)
 * @param {Object} options.body - Request body (akan di-JSON.stringify)
 * @param {Object} options.headers - Custom headers
 * @param {boolean} options.credentials - Include cookies (untuk auth)
 * @returns {Promise<Object>} API response data
 * @throws {ApiError} Jika request gagal
 */
async function request(endpoint, options = {}) {
    // Build full URL
    const url = endpoint.startsWith('http')
        ? endpoint
        : `${BASE_URL}${endpoint}`;

    // Default options
    const defaultOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        credentials: 'include' // Include cookies untuk session
    };

    // Merge options
    const mergedOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    };

    // Stringify body jika ada
    if (mergedOptions.body && typeof mergedOptions.body === 'object') {
        mergedOptions.body = JSON.stringify(mergedOptions.body);
    }

    // Log request (development only)
    if (process.env.NODE_ENV === 'development') {
        console.log(`📤  API Request: ${mergedOptions.method} ${url}`);
    }

    try {
        // Make request
        const response = await fetch(url, mergedOptions);

        // Parse response
        const data = await parseResponse(response);

        // Cek apakah response sukses
        // Asumsi: API return { success: true/false }
        if (data.success === false) {
            throw new ApiError(
                data.message || data.error || 'Request failed',
                response.status,
                data.code || 'API_ERROR'
            );
        }

        // Log response sukses (development only)
        if (process.env.NODE_ENV === 'development') {
            console.log(`📥  API Response: ${response.status} ${url}`);
        }

        return data;

    } catch (err) {
        // Jika ini sudah ApiError, rethrow
        if (err instanceof ApiError) throw err;

        // Jika network error (fetch failed)
        if (err.name === 'TypeError' && err.message.includes('fetch')) {
            const apiError = new ApiError(
                'Tidak dapat terhubung ke server. Pastikan backend berjalan.',
                0,
                'NETWORK_ERROR'
            );
            throw apiError;
        }

        // Error lainnya
        throw new ApiError(err.message, 500, 'UNKNOWN_ERROR');
    }
}

// ============================================================
// CONVENIENCE METHODS
// Semua method ini pakai request() di atas
// ============================================================

/**
 * GET request.
 *
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Optional settings
 * @returns {Promise<Object>} API response
 */
async function get(endpoint, options = {}) {
    return request(endpoint, { ...options, method: 'GET' });
}

/**
 * POST request.
 *
 * @param {string} endpoint - API endpoint
 * @param {Object} body - Request body
 * @param {Object} options - Optional settings
 * @returns {Promise<Object>} API response
 */
async function post(endpoint, body, options = {}) {
    return request(endpoint, { ...options, method: 'POST', body });
}

/**
 * PUT request.
 *
 * @param {string} endpoint - API endpoint
 * @param {Object} body - Request body
 * @param {Object} options - Optional settings
 * @returns {Promise<Object>} API response
 */
async function put(endpoint, body, options = {}) {
    return request(endpoint, { ...options, method: 'PUT', body });
}

/**
 * DELETE request.
 *
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Optional settings
 * @returns {Promise<Object>} API response
 */
async function del(endpoint, options = {}) {
    return request(endpoint, { ...options, method: 'DELETE' });
}

// ============================================================
// EXPORTS
// ============================================================
module.exports = {
    // Core function
    request,

    // Convenience methods
    get,
    post,
    put,
    delete: del,

    // Error class
    ApiError,

    // Direct fetch (untuk kasus khusus)
    fetch: (url, options) => request(url, options)
};
