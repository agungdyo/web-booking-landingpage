// controllers/homeController.js

'use strict';

const apiClient = require('../services/apiClient');
const { API_ENDPOINTS } = require('../config/constants');

/**
 * Render halaman home.
 * Data user diambil dari session (diisi oleh AuthController saat login).
 */
const showHome = (req, res) => {
    const user = req.session.user || null;
    const isAuthenticated = !!user;

    res.render('pages/home', {
        title: 'Coworking Space',
        user: user,
        isAuthenticated: isAuthenticated
    });
};

/**
 * Render halaman booking.
 * Memerlukan user sudah login (cek session).
 */
const showBooking = async (req, res) => {
    const user = req.session.user || null;
    const isAuthenticated = !!user;

    if (!isAuthenticated || !user) {
        return res.redirect('/login?return=/booking');
    }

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
};

/**
 * API: Get items untuk tenant tertentu.
 */
const getItems = async (req, res) => {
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
};

module.exports = {
    showHome,
    showBooking,
    getItems
};