// middleware/loadUser.js
const apiClient = require('../services/apiClient');

async function loadUser(req, res, next) {
    console.log('📍 loadUser dijalankan');

    try {
        // Ambil token dari cookie bernama 'auth_token'
        const token = req.cookies.auth_token;
        console.log('🔑 Token dari cookie:', token ? 'ada' : 'tidak ada');

        if (!token) {
            console.warn('⚠️ Tidak ada token di cookie auth_token');
            res.locals.user = null;
            res.locals.isAuthenticated = false;
            return next();
        }

        // Panggil /auth/me dengan header Authorization
        const response = await apiClient.get('/auth/me', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('📥 Response /auth/me:', JSON.stringify(response, null, 2));

        if (response.success && response.data) {
            res.locals.user = response.data;
            res.locals.isAuthenticated = true;
            console.log('✅ User berhasil dimuat:', response.data.email);
        } else {
            res.locals.user = null;
            res.locals.isAuthenticated = false;
        }
    } catch (error) {
        console.error('❌ Error loadUser:', error.message);
        if (error.statusCode) console.error('Status Code:', error.statusCode);
        res.locals.user = null;
        res.locals.isAuthenticated = false;
    }

    console.log('📦 isAuthenticated =', res.locals.isAuthenticated);
    console.log('📦 user =', res.locals.user);
    next();
}

module.exports = loadUser;