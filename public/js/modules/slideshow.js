/**
 * ============================================================
 * SLIDESHOW.JS - Modul Slideshow
 * ============================================================
 *
 * Handle slideshow dengan auto-play dan manual navigation.
 * Max 30 baris per fungsi sesuai CLAUDE.md.
 *
 * Fitur:
 * - Auto-play dengan interval
 * - Manual prev/next buttons
 * - Indicator dots
 * - Responsive touch support
 *
 * @module modules/slideshow
 */

'use strict';

/**
 * Inisialisasi slideshow.
 * Dipanggil saat DOM sudah ready.
 */
function initSlideshow() {
    // Cek apakah slideshow ada di halaman
    const slideshow = document.getElementById('slideshow');
    if (!slideshow) return;

    // Element refs
    const slides = slideshow.querySelectorAll('.slide');
    const prevBtn = document.getElementById('slide-prev');
    const nextBtn = document.getElementById('slide-next');
    const indicators = document.getElementById('slide-indicators');

    if (!slides.length) return;

    // State
    let currentSlide = 0;
    let autoPlayInterval = null;
    const slideCount = slides.length;

    // Fungsi untuk menampilkan slide
    function showSlide(index) {
        // Loop around
        if (index >= slideCount) currentSlide = 0;
        if (index < 0) currentSlide = slideCount - 1;

        // Update slides
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === currentSlide);
        });

        // Update indicators
        if (indicators) {
            const dots = indicators.querySelectorAll('.indicator');
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentSlide);
            });
        }
    }

    // Fungsi untuk next slide
    function nextSlide() {
        currentSlide++;
        showSlide(currentSlide);
    }

    // Fungsi untuk prev slide
    function prevSlide() {
        currentSlide--;
        showSlide(currentSlide);
    }

    // Start auto-play
    function startAutoPlay() {
        stopAutoPlay();
        autoPlayInterval = setInterval(nextSlide, 5000);
    }

    // Stop auto-play
    function stopAutoPlay() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
    }

    // Event listeners
    if (prevBtn) prevBtn.addEventListener('click', () => {
        prevSlide();
        startAutoPlay();
    });

    if (nextBtn) nextBtn.addEventListener('click', () => {
        nextSlide();
        startAutoPlay();
    });

    // Indicator click handlers
    if (indicators) {
        indicators.addEventListener('click', (e) => {
            const dot = e.target.closest('.indicator');
            if (dot) {
                currentSlide = parseInt(dot.dataset.slide) - 1;
                showSlide(currentSlide);
                startAutoPlay();
            }
        });
    }

    // Pause on hover
    slideshow.addEventListener('mouseenter', stopAutoPlay);
    slideshow.addEventListener('mouseleave', startAutoPlay);

    // Touch support
    let touchStartX = 0;
    slideshow.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });

    slideshow.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].clientX;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > 50) {
            if (diff > 0) nextSlide();
            else prevSlide();
            startAutoPlay();
        }
    }, { passive: true });

    // Initialize
    showSlide(0);
    startAutoPlay();
}

// Export dan init saat DOM ready
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSlideshow);
    } else {
        initSlideshow();
    }
}

module.exports = { initSlideshow };
