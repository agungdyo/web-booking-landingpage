/**
 * ============================================================
 * HOMECONTROLLER.JS - Controller untuk Halaman Utama
 * ============================================================
 *
 * Handle request untuk halaman home dan booking.
 * Session dicek via backend API.
 *
 * @module controllers/homeController
 */

'use strict';

const authService = require('../services/authService');
const apiClient = require('../services/apiClient');
const { API_ENDPOINTS } = require('../config/constants');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * Render halaman home.
 * Cek apakah user sudah login via backend API.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
const showHome = asyncHandler(async (req, res) => {
    // Cek apakah user sudah login
    let user = null;
    try {
        user = await authService.getCurrentUser();
    } catch (err) {
        console.warn('Home: Auth check failed:', err.message);
    }

    res.render('pages/home', {
        title: 'Coworking Space',
        user: user,
        isAuthenticated: !!user
    });
});

/**
 * Render halaman booking.
 * Memerlukan user sudah login (dicek via backend API).
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
const showBooking = asyncHandler(async (req, res) => {
    // Cek apakah user sudah login
    let user = null;
    try {
        user = await authService.getCurrentUser();
    } catch (err) {
        console.warn('Booking: Auth check failed:', err.message);
    }

    // Jika belum login, redirect ke backend login
    if (!user) {
        return res.redirect('/login?return=/booking');
    }

    // User sudah login
    // Jika punya tenantId, fetch items
    let items = [];
    if (user.tenantId) {
        try {
            const response = await apiClient.get(
                API_ENDPOINTS.ITEMS_BY_TENANT(user.tenantId)
            );
            items = response.data || [];
        } catch (err) {
            console.warn('Booking: Failed to fetch items:', err.message);
            items = [];
        }
    }

    res.render('pages/booking', {
        title: 'Booking - Coworking Space',
        user: user,
        tenantName: user.tenantName || 'Coworking Space',
        items: items
    });
});

/**
 * API: Get items untuk tenant tertentu.
 *
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 */
const getItems = asyncHandler(async (req, res) => {
    const { tenantId } = req.params;

    if (!tenantId) {
        return res.status(400).json({
            success: false,
            message: 'tenantId diperlukan'
        });
    }

    try {
        const response = await apiClient.get(
            API_ENDPOINTS.ITEMS_BY_TENANT(tenantId)
        );

        res.json({
            success: true,
            data: response.data || []
        });
    } catch (err) {
        res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Gagal mengambil data items'
        });
    }
});

// ============================================================
// EXPORTS
// ============================================================
module.exports = {
    showHome,
    showBooking,
    getItems
};
