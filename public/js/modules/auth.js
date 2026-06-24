/**
 * ============================================================
 * AUTH.JS - Client-side Auth Handling
 * ============================================================
 *
 * Handle form interactions untuk login & register.
 * Tidak ada logic server-side, hanya UI enhancement.
 *
 * Fitur:
 * - Client-side validation
 * - Loading states
 * - Error display
 * - Password visibility toggle
 *
 * @module modules/auth
 */

'use strict';

/**
 * Inisialisasi semua form auth di halaman.
 */
function initAuthForms() {
    initLoginForm();
    initRegisterForm();
}

/**
 * Inisialisasi login form.
 */
function initLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;

    form.addEventListener('submit', handleLoginSubmit);
}

/**
 * Handle login form submission.
 */
async function handleLoginSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = document.getElementById('login-btn');
    const email = form.email.value.trim();
    const password = form.password.value;

    // Basic validation
    if (!email || !password) {
        showFormError(form, 'Email dan password harus diisi');
        return;
    }

    // Set loading state
    if (window.UI) {
        window.UI.setButtonLoading(submitBtn, true, 'Login...');
    }
    clearFormError(form);

    // Form akan submit secara normal ke server
    // Server akan handle auth logic
    form.submit();
}

/**
 * Inisialisasi register form.
 */
function initRegisterForm() {
    const form = document.getElementById('register-form');
    if (!form) return;

    // Add custom validation
    form.addEventListener('submit', handleRegisterSubmit);

    // Password match validation on input
    const password = form.querySelector('#password');
    const confirmPassword = form.querySelector('#confirmPassword');

    if (password && confirmPassword) {
        const validateMatch = () => {
            const match = password.value === confirmPassword.value;
            confirmPassword.classList.toggle('is-invalid', !match && confirmPassword.value);
        };

        password.addEventListener('input', validateMatch);
        confirmPassword.addEventListener('input', validateMatch);
    }
}

/**
 * Handle register form submission.
 */
async function handleRegisterSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = document.getElementById('register-btn');
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    // Basic validation
    clearFormError(form);

    if (!name || !email || !password) {
        showFormError(form, 'Semua field harus diisi');
        return;
    }

    if (password.length < 6) {
        showFormError(form, 'Password minimal 6 karakter');
        return;
    }

    if (password !== confirmPassword) {
        showFormError(form, 'Password dan konfirmasi password tidak sama');
        return;
    }

    // Set loading state
    if (window.UI) {
        window.UI.setButtonLoading(submitBtn, true, 'Daftar...');
    }

    // Form akan submit secara normal ke server
    form.submit();
}

/**
 * Tampilkan error message di form.
 *
 * @param {HTMLFormElement} form - Form element
 * @param {string} message - Error message
 */
function showFormError(form, message) {
    clearFormError(form);

    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-error';
    errorDiv.textContent = message;

    form.insertBefore(errorDiv, form.firstChild);
}

/**
 * Hapus error message dari form.
 *
 * @param {HTMLFormElement} form - Form element
 */
function clearFormError(form) {
    const existingError = form.querySelector('.alert-error');
    if (existingError) existingError.remove();
}

/**
 * Get query param dari URL.
 *
 * @param {string} name - Parameter name
 * @returns {string|null} Parameter value
 */
function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

// Init saat DOM ready
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAuthForms);
    } else {
        initAuthForms();
    }

    // Check for registered param in URL
    document.addEventListener('DOMContentLoaded', () => {
        if (getQueryParam('registered') === 'true' && window.UI) {
            window.UI.showToast('Registrasi berhasil! Silakan login.', 'success');
        }
    });
}

module.exports = {
    initAuthForms,
    showFormError,
    clearFormError
};
