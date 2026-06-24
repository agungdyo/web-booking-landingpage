/**
 * ============================================================
 * MAIN.JS - Entry Point Utama Client-side JavaScript
 * ============================================================
 *
 * File ini di-load di semua halaman.
 * Initialize semua global components dan utilities.
 *
 * @module main
 */

'use strict';

/**
 * Inisialisasi aplikasi saat DOM ready.
 */
function initApp() {
    // Initialize mobile navbar toggle
    initMobileNavbar();

    // Initialize smooth scroll untuk anchor links
    initSmoothScroll();

    // Initialize all UI components
    initComponents();

    // Initialize auth state dari JWT token
    initAuthState();

    console.log('✅  App initialized');
}

/**
 * Initialize mobile navbar toggle.
 */
function initMobileNavbar() {
    const toggle = document.getElementById('navbar-toggle');
    const menu = document.querySelector('.navbar-menu');

    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
        menu.classList.toggle('active');
        toggle.classList.toggle('active');
    });

    // Close menu saat click di luar
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.navbar')) {
            menu.classList.remove('active');
            toggle.classList.remove('active');
        }
    });
}

/**
 * Initialize smooth scroll untuk internal links.
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

/**
 * Initialize reusable UI components.
 */
function initComponents() {
    // Add loading state handling
    document.querySelectorAll('[data-loading]').forEach(el => {
        el.addEventListener('click', () => {
            el.classList.add('loading');
            el.disabled = true;
        });
    });

    // Auto-dismiss alerts
    document.querySelectorAll('.alert').forEach(alert => {
        setTimeout(() => {
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 300);
        }, 5000);
    });
}

/**
 * Get user info dari session (jika ada).
 *
 * @returns {Object|null} User object atau null
 */
function getCurrentUser() {
    // User info diload dari server via EJS
    // Ini untuk akses client-side jika diperlukan
    return window.USER_DATA || null;
}

/**
 * Check apakah user sudah login.
 *
 * @returns {boolean} True jika login
 */
function isLoggedIn() {
    return !!getCurrentUser();
}

// ============================================================
// INITIALIZE SAAT DOM READY
// ============================================================
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
}

// ============================================================
// EXPORT GLOBAL FUNCTIONS
// ============================================================
window.App = {
    initApp,
    getCurrentUser,
    isLoggedIn
};
