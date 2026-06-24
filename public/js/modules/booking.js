/**
 * ============================================================
 * BOOKING.JS - Booking Page Logic
 * ============================================================
 *
 * Handle semua interaksi di halaman booking:
 * - Item cards click
 * - Modal open/close
 * - Booking form submission
 *
 * @module modules/booking
 */

'use strict';

/**
 * State untuk halaman booking.
 */
const bookingState = {
    currentItem: null,
    items: []
};

/**
 * Inisialisasi halaman booking.
 */
function initBookingPage() {
    const bookingSection = document.querySelector('.booking-section');
    if (!bookingSection) return;

    initItemCards();
    initBookingModal();
    initBookingForm();
}

/**
 * Inisialisasi click handler untuk item cards.
 */
function initItemCards() {
    document.addEventListener('click', (e) => {
        const bookBtn = e.target.closest('.item-book-btn');
        if (!bookBtn) return;

        const itemId = bookBtn.dataset.itemId;
        const itemCard = bookBtn.closest('.item-card');
        if (!itemCard) return;

        // Ambil data item dari card
        const item = {
            id: itemId,
            name: itemCard.querySelector('.item-name')?.textContent || '',
            price: itemCard.querySelector('.item-price')?.textContent || ''
        };

        openBookingModal(item);
    });
}

/**
 * Inisialisasi modal booking.
 */
function initBookingModal() {
    const modal = document.getElementById('booking-modal');
    const closeBtn = document.getElementById('modal-close');
    const backdrop = document.querySelector('.modal-backdrop');

    if (!modal) return;

    // Close button
    if (closeBtn) {
        closeBtn.addEventListener('click', closeBookingModal);
    }

    // Backdrop click
    if (backdrop) {
        backdrop.addEventListener('click', closeBookingModal);
    }

    // Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) {
            closeBookingModal();
        }
    });
}

/**
 * Open booking modal dengan data item.
 *
 * @param {Object} item - Data item
 */
function openBookingModal(item) {
    const modal = document.getElementById('booking-modal');
    if (!modal) return;

    // Simpan state
    bookingState.currentItem = item;

    // Update modal content
    const nameEl = document.getElementById('modal-item-name');
    const priceEl = document.getElementById('modal-item-price');
    const itemIdInput = document.getElementById('booking-item-id');

    if (nameEl) nameEl.textContent = item.name;
    if (priceEl) priceEl.textContent = item.price;
    if (itemIdInput) itemIdInput.value = item.id;

    // Set minimum date ke hari ini
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        dateInput.value = today;
    }

    // Open modal
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

/**
 * Close booking modal.
 */
function closeBookingModal() {
    const modal = document.getElementById('booking-modal');
    if (!modal) return;

    modal.classList.remove('open');
    document.body.style.overflow = '';

    // Reset form
    const form = document.getElementById('booking-form');
    if (form) form.reset();

    bookingState.currentItem = null;
}

/**
 * Inisialisasi booking form submission.
 */
function initBookingForm() {
    const form = document.getElementById('booking-form');
    if (!form) return;

    form.addEventListener('submit', handleBookingSubmit);
}

/**
 * Handle booking form submission.
 *
 * @param {Event} e - Submit event
 */
async function handleBookingSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const itemId = document.getElementById('booking-item-id')?.value;
    const date = document.getElementById('booking-date')?.value;
    const quantity = document.getElementById('booking-quantity')?.value;
    const notes = document.getElementById('booking-notes')?.value;

    if (!itemId || !date || !quantity) {
        window.UI?.showToast('Mohon lengkapi semua field', 'error');
        return;
    }

    // Set loading
    if (window.UI) {
        window.UI.setButtonLoading(submitBtn, true, 'Mengirim...');
    }

    // TODO: Kirim ke backend API
    // Untuk sekarang, tampilkan success dan close modal
    setTimeout(() => {
        if (window.UI) {
            window.UI.showToast('Permintaan pemesanan berhasil dikirim!', 'success');
            window.UI.setButtonLoading(submitBtn, false);
        }
        closeBookingModal();
    }, 1000);
}

// Init saat DOM ready
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBookingPage);
    } else {
        initBookingPage();
    }
}

module.exports = {
    initBookingPage,
    openBookingModal,
    closeBookingModal
};
