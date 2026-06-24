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

/**
 * Base URL untuk backend API.
 */
const API_BASE_URL = '/api';

/**
 * Default headers untuk semua requests.
 */
const DEFAULT_HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
};

/**
 * Generic API request function.
 *
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} API response
 */
async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    const config = {
        method: options.method || 'GET',
        headers: {
            ...DEFAULT_HEADERS,
            ...options.headers
        },
        credentials: 'include' // Include cookies
    };

    if (options.body && typeof options.body === 'object') {
        config.body = JSON.stringify(options.body);
    }

    try {
        const response = await fetch(url, config);
        const data = await response.json();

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
    delete: del
};
