/**
 * ============================================================
 * ERRORHANDLER.JS - Global Error Handler
 * ============================================================
 *
 * Menangkap semua error yang terjadi di aplikasi.
 * Error handling terpusat agar konsisten.
 *
 * @module middleware/errorHandler
 */

'use strict';

/**
 * Global error handler middleware.
 * Dipanggil otomatis oleh Express jika ada error yang tidak ditangkap.
 *
 * @param {Error} err - Error object
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next function
 */
function errorHandler(err, req, res, next) {
    // Log error untuk debugging
    console.error('❌  Error:', {
        message: err.message,
        stack: err.stack,
        url: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString()
    });

    // Tentukan status code
    const statusCode = err.statusCode || err.status || 500;

    // Tentukan pesan error untuk user
    let message = err.message || 'Terjadi kesalahan server';

    // Override pesan untuk beberapa error umum
    if (err.name === 'ValidationError') {
        message = 'Data yang dikirim tidak valid';
    } else if (err.name === 'SyntaxError' && err.type === 'entity.parse.failed') {
        message = 'Format data tidak valid';
    }

    // Jika request expects JSON (API call)
    if (req.xhr || req.headers.accept?.includes('application/json')) {
        return res.status(statusCode).json({
            success: false,
            error: {
                message: message,
                code: err.code || 'INTERNAL_ERROR'
            }
        });
    }

    // Jika request dari browser (HTML response)
    // Render halaman error
    res.status(statusCode).render('pages/error', {
        title: 'Error',
        statusCode: statusCode,
        message: message,
        error: process.env.NODE_ENV === 'development' ? err : {}
    }, (renderErr, html) => {
        if (renderErr) {
            // Fallback jika render gagal
            return res.status(500).send(`
                <html>
                    <head><title>Error</title></head>
                    <body>
                        <h1>Error ${statusCode}</h1>
                        <p>${message}</p>
                    </body>
                </html>
            `);
        }
        res.send(html);
    });
}

/**
 * Middleware untuk membuat error object.
 * Helper untuk throw error dengan custom message dan status.
 *
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @returns {Error} Error object
 */
function createError(statusCode, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.name = 'ApplicationError';
    return error;
}

/**
 * Async handler wrapper.
 * Menangkap error dari async route handlers.
 *
 * @param {Function} fn - Async function handler
 * @returns {Function} Express middleware function
 *
 * @example
 * router.get('/example', asyncHandler(async (req, res) => {
 *     const data = await someAsyncOperation();
 *     res.json(data);
 * }));
 */
function asyncHandler(fn) {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

module.exports = {
    errorHandler,
    createError,
    asyncHandler
};
