/**
 * ============================================================
 * UI.JS - Utility Functions untuk UI
 * ============================================================
 *
 * Helper functions untuk manipulasi UI:
 * - Toast notifications
 * - Modal management
 * - Loading states
 *
 * @module modules/ui
 */

'use strict';

/**
 * Tampilkan toast notification.
 *
 * @param {string} message - Pesan yang ditampilkan
 * @param {string} type - Tipe: success, error, warning, info
 * @param {number} duration - Durasi tampil dalam ms (default 3000)
 */
function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="toast-message">${escapeHtml(message)}</span>
        <button class="toast-close" aria-label="Close">&times;</button>
    `;

    // Add to container
    container.appendChild(toast);

    // Close button handler
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => removeToast(toast));

    // Auto remove after duration
    if (duration > 0) {
        setTimeout(() => removeToast(toast), duration);
    }

    return toast;
}

/**
 * Hapus toast dari DOM.
 *
 * @param {HTMLElement} toast - Toast element
 */
function removeToast(toast) {
    if (!toast || !toast.parentNode) return;
    toast.style.animation = 'toastSlideIn 0.3s ease reverse';
    setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
}

/**
 * Open modal dengan id tertentu.
 *
 * @param {string} modalId - ID modal element
 */
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

/**
 * Close modal dengan id tertentu.
 *
 * @param {string} modalId - ID modal element
 */
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
}

/**
 * Set loading state pada button.
 *
 * @param {HTMLElement} button - Button element
 * @param {boolean} isLoading - Loading state
 * @param {string} originalText - Text asli button
 */
function setButtonLoading(button, isLoading, originalText) {
    if (!button) return;

    if (isLoading) {
        button.dataset.originalText = button.textContent;
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.textContent = button.dataset.originalText || originalText || 'Submit';
        button.classList.remove('loading');
        button.disabled = false;
    }
}

/**
 * Escape HTML untuk mencegah XSS.
 *
 * @param {string} text - Text yang akan di-escape
 * @returns {string} Text yang sudah di-escape
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Format tanggal ke format Indonesia.
 *
 * @param {string|Date} date - Tanggal
 * @returns {string} Tanggal yang sudah diformat
 */
function formatDate(date) {
    const d = new Date(date);
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return d.toLocaleDateString('id-ID', options);
}

/**
 * Format angka ke format Indonesia (dengan titik sebagai ribuan).
 *
 * @param {number} num - Angka
 * @returns {string} Angka yang sudah diformat
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Export semua fungsi
window.UI = {
    showToast,
    openModal,
    closeModal,
    setButtonLoading,
    escapeHtml,
    formatDate,
    formatNumber
};
