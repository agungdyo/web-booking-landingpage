/**
 * ============================================================
 * AUTH.JS - Client-side Auth Handling
 * ============================================================
 *
 * Handle auth state management dan UI updates.
 * Decode JWT token dan update tampilan.
 *
 * Fitur:
 * - JWT token management
 * - UI state updates (hide/show buttons)
 * - User info display
 *
 * @module modules/auth
 */

'use strict';

// ============================================================
// INISIALISASI AUTH
// ============================================================

/**
 * Inisialisasi auth state di client-side.
 * Cek token dan update UI sesuai state.
 */
function initAuthState() {
    // Cek apakah ada token
    const token = window.API?.getAuthToken();

    if (token) {
        const user = window.API?.getUserFromToken();
        if (user) {
            // User login, update UI
            updateAuthUI(user);
        }
    } else {
        // Guest, pastikan UI dalam state guest
        resetAuthUI();
    }

    // Listen untuk event logout
    window.addEventListener('auth:logout', () => {
        resetAuthUI();
    });
}

/**
 * Update UI sesuai auth state.
 *
 * @param {Object} user - User object dari token
 */
function updateAuthUI(user) {
    // 1. Update Navbar
    updateNavbarAuth(true, user);

    // 2. Update Footer (hide login/register links)
    updateFooterAuth(true, user);

    // 3. Hide body login/register buttons
    hideBodyAuthButtons();
}

/**
 * Reset UI ke state guest (belum login).
 */
function resetAuthUI() {
    // 1. Reset Navbar
    resetNavbarAuth();

    // 2. Reset Footer
    resetFooterAuth();

    // 3. Show body login/register buttons
    showBodyAuthButtons();
}

/**
 * Update navbar sesuai auth state.
 *
 * @param {boolean} isLoggedIn - Apakah user login
 * @param {Object} user - User object
 */
function updateNavbarAuth(isLoggedIn, user) {
    const navbarAuth = document.querySelector('.navbar-auth');
    if (!navbarAuth) return;

    // Hide guest buttons
    const loginBtn = navbarAuth.querySelector('[data-auth="login"]');
    const registerBtn = navbarAuth.querySelector('[data-auth="register"]');

    if (loginBtn) loginBtn.style.display = 'none';
    if (registerBtn) registerBtn.style.display = 'none';

    // Cek apakah user menu sudah ada
    let userMenu = navbarAuth.querySelector('.user-menu');

    if (!userMenu) {
        // Buat user menu element
        userMenu = document.createElement('div');
        userMenu.className = 'user-menu';
        userMenu.innerHTML = `
            <span class="user-greeting">
                Halo, <strong data-user-email></strong>
            </span>
            <a href="/booking" class="btn btn-primary btn-sm">📅 Booking</a>
            <button class="btn btn-outline btn-sm" data-logout-btn>Logout</button>
        `;
        navbarAuth.appendChild(userMenu);

        // Add logout handler
        const logoutBtn = userMenu.querySelector('[data-logout-btn]');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }
    }

    // Update email
    const emailEl = userMenu.querySelector('[data-user-email]');
    if (emailEl && user?.email) {
        emailEl.textContent = user.email;
    }
}

/**
 * Reset navbar ke state guest.
 */
function resetNavbarAuth() {
    const navbarAuth = document.querySelector('.navbar-auth');
    if (!navbarAuth) return;

    // Hapus user menu jika ada
    const userMenu = navbarAuth.querySelector('.user-menu');
    if (userMenu) userMenu.remove();

    // Tampilkan guest buttons
    const loginBtn = navbarAuth.querySelector('[data-auth="login"]');
    const registerBtn = navbarAuth.querySelector('[data-auth="register"]');

    if (loginBtn) loginBtn.style.display = '';
    if (registerBtn) registerBtn.style.display = '';
}

/**
 * Update footer sesuai auth state.
 *
 * @param {boolean} isLoggedIn - Apakah user login
 * @param {Object} user - User object
 */
function updateFooterAuth(isLoggedIn, user) {
    const footer = document.querySelector('.footer');
    if (!footer) return;

    // Hide login dan register links di footer
    const links = footer.querySelectorAll('a[href*="login"], a[href*="register"]');
    links.forEach(link => {
        link.style.display = 'none';
        link.setAttribute('data-hidden-auth', 'true');
    });

    // Tambah info user jika belum ada
    let authInfo = footer.querySelector('.footer-auth-info');
    if (!authInfo) {
        authInfo = document.createElement('div');
        authInfo.className = 'footer-auth-info';
        authInfo.innerHTML = `
            <h4>Akun</h4>
            <ul>
                <li class="user-email-display">📧 <span data-user-email></span></li>
                <li><a href="/booking">Booking</a></li>
                <li><a href="#" data-logout-link>Logout</a></li>
            </ul>
        `;
        const footerLinks = footer.querySelector('.footer-links');
        if (footerLinks) {
            footerLinks.insertAdjacentElement('afterend', authInfo);
        }

        // Add logout handler
        const logoutLink = authInfo.querySelector('[data-logout-link]');
        if (logoutLink) {
            logoutLink.addEventListener('click', (e) => {
                e.preventDefault();
                handleLogout();
            });
        }
    }

    // Update email
    const emailEl = authInfo.querySelector('[data-user-email]');
    if (emailEl && user?.email) {
        emailEl.textContent = user.email;
    }
}

/**
 * Reset footer ke state guest.
 */
function resetFooterAuth() {
    const footer = document.querySelector('.footer');
    if (!footer) return;

    // Tampilkan kembali login dan register links
    const hiddenLinks = footer.querySelectorAll('[data-hidden-auth="true"]');
    hiddenLinks.forEach(link => {
        link.style.display = '';
        link.removeAttribute('data-hidden-auth');
    });

    // Hapus auth info jika ada
    const authInfo = footer.querySelector('.footer-auth-info');
    if (authInfo) authInfo.remove();
}

/**
 * Hide login/register buttons di body.
 */
function hideBodyAuthButtons() {
    const buttons = document.querySelectorAll(
        '[data-auth="login"], [data-auth="register"], ' +
        '.btn-login, .btn-register, ' +
        'a[href*="login"][data-auth], a[href*="register"][data-auth]'
    );
    buttons.forEach(btn => {
        btn.style.display = 'none';
        btn.setAttribute('data-hidden-auth', 'true');
    });
}

/**
 * Show login/register buttons di body.
 */
function showBodyAuthButtons() {
    const buttons = document.querySelectorAll('[data-hidden-auth="true"]');
    buttons.forEach(btn => {
        btn.style.display = '';
        btn.removeAttribute('data-hidden-auth');
    });
}

/**
 * Handle logout action.
 */
async function handleLogout() {
    try {
        // Call logout API
        if (window.API) {
            await window.API.post('/auth/logout', {});
            window.API.removeAuthToken();
        }

        // Trigger logout event
        window.dispatchEvent(new CustomEvent('auth:logout'));

        // Redirect ke home
        window.location.href = '/';
    } catch (err) {
        console.error('Logout error:', err);
        // Tetap logout lokal meskipun API call gagal
        if (window.API) {
            window.API.removeAuthToken();
        }
        window.dispatchEvent(new CustomEvent('auth:logout'));
        window.location.href = '/';
    }
}

// ============================================================
// INIT
// ============================================================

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

    form.addEventListener('submit', handleLoginFormSubmit);
}

/**
 * Handle login form submission.
 * Simpan token dari response.
 */
async function handleLoginFormSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = document.getElementById('login-btn');
    const email = form.email?.value?.trim();
    const password = form.password?.value;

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

    try {
        const response = await fetch('/api/v1/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Login gagal');
        }

        // Simpan token dari response
        if (data.token && window.API) {
            window.API.setAuthToken(data.token);
        }

        // Trigger auth state update
        const user = window.API?.getUserFromToken();
        if (user) {
            updateAuthUI(user);
        }

        // Show success toast
        if (window.UI) {
            window.UI.showToast('Login berhasil!', 'success');
        }

        // Redirect ke home atau returnTo
        const returnTo = new URLSearchParams(window.location.search).get('returnTo');
        setTimeout(() => {
            window.location.href = returnTo || '/';
        }, 500);

    } catch (err) {
        showFormError(form, err.message || 'Login gagal');
        if (window.UI) {
            window.UI.setButtonLoading(submitBtn, false);
        }
    }
}

/**
 * Inisialisasi register form.
 */
function initRegisterForm() {
    const form = document.getElementById('register-form');
    if (!form) return;

    // Add custom validation
    form.addEventListener('submit', handleRegisterFormSubmit);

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
async function handleRegisterFormSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = document.getElementById('register-btn');
    const name = form.name?.value?.trim();
    const email = form.email?.value?.trim();
    const password = form.password?.value;
    const confirmPassword = form.confirmPassword?.value;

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

    try {
        const response = await fetch('/api/v1/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password }),
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Registrasi gagal');
        }

        // Show success toast
        if (window.UI) {
            window.UI.showToast('Registrasi berhasil! Silakan login.', 'success');
        }

        // Redirect ke login
        setTimeout(() => {
            window.location.href = '/login?registered=true';
        }, 500);

    } catch (err) {
        showFormError(form, err.message || 'Registrasi gagal');
        if (window.UI) {
            window.UI.setButtonLoading(submitBtn, false);
        }
    }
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

// ============================================================
// EXPORT KE GLOBAL SCOPE (BROWSER)
// ============================================================

// Attach functions ke window untuk akses global
window.Auth = {
    initAuthState,
    updateAuthUI,
    resetAuthUI,
    updateNavbarAuth,
    resetNavbarAuth,
    updateFooterAuth,
    resetFooterAuth,
    hideBodyAuthButtons,
    showBodyAuthButtons,
    handleLogout,
    initAuthForms,
    initLoginForm,
    initRegisterForm,
    showFormError,
    clearFormError,
    getQueryParam
};

// Alias untuk kemudahan
window.initAuthState = initAuthState;
