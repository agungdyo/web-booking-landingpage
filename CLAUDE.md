# Panduan Proyek Coworking Landing Page (EJS + Vanilla JS)

## Perintah Pengembangan (Build & Run)
- Jalankan aplikasi secara lokal: `npm run dev`
- Jalankan via Podman/Docker: `podman-compose up --build` atau `docker-compose up --build`
- Jalankan pengujian: `npm run test`

## Aturan Gaya Koding (Code Style)
- **Arsitektur:** MVC Sederhana (Views: EJS, Public: Vanilla JS, Routes/Controllers: Express.js).
- **Komentar Kode:** Wajib menuliskan komentar berbahasa Indonesia di setiap fungsi utama untuk membantu Junior Programmer.
- **Vanilla JS:** Gunakan standar ES6+, pisahkan logika DOM dari fungsi *fetch* API.
- **Keamanan:** Simpan URL backend (`http://localhost:3000`) di dalam file `.env`.
- **Manajemen Sesi:** Gunakan Redis untuk menyimpan sesi token login, jangan simpan data sensitif di *cookie* client.

## Batasan AI & Pemeliharaan (AI & Junior Dev Constraints)
- Jangan gunakan *framework* JS berat (React/Vue). Tetap gunakan Vanilla JS.
- Buat fungsi yang pendek (maksimal 30 baris per fungsi) agar mudah dipahami oleh model AI murah saat proses *refactoring*.

## Struktur Folder Proyek

```
src/
├── app.js                 # Entry point utama Express
├── config/                # Konfigurasi terpusat
│   ├── index.js           # Export semua config
│   ├── constants.js       # Konstanta API & error messages
│   └── redis.js           # Redis client setup
├── controllers/           # Request handlers (ringan, panggil service)
│   ├── authController.js
│   └── homeController.js
├── middleware/            # Express middleware
│   ├── errorHandler.js    # Global error handler
│   └── sessionMiddleware.js # Auth check middleware
├── routes/                # Route definitions
│   ├── index.js           # Main router
│   └── authRoutes.js      # Auth routes
├── services/              # Business logic (pisahkan dari controller)
│   ├── apiClient.js       # HTTP client wrapper
│   └── authService.js     # Auth logic & API calls
└── views/                 # EJS templates
    ├── layouts/main.ejs   # Layout utama
    ├── partials/         # Komponen reusable (navbar, footer)
    └── pages/            # Halaman spesifik

public/
├── css/
│   ├── main.css          # Styles utama
│   └── components.css    # UI components (button, form, modal)
└── js/
    ├── main.js           # Entry point & global init
    └── modules/          # Modul JS terpisah
        ├── slideshow.js  # Slideshow logic
        ├── auth.js       # Form handling
        ├── booking.js    # Booking logic
        ├── ui.js         # UI utilities (toast, modal)
        └── api.js        # Client-side API calls
```

## API Integration

### Backend API Base URL
- Development: `http://localhost:3000/api/v1`
- Konfigurasi ada di `.env` (BACKEND_API)

### Endpoints yang Digunakan
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/auth/me` | GET | Cek user session saat ini |
| `/auth/login` | POST | Login user |
| `/auth/register` | POST | Register user baru |
| `/auth/logout` | POST | Logout user |
| `/items?tenant_id={id}` | GET | Ambil items berdasarkan tenant |

### User Response Format (dari /auth/me)
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "User Name",
    "role": "tenant_admin",
    "tenantId": "uuid",
    "tenantName": "Nama Tenant"
  }
}
```

### Item Response Format
```json
{
  "success": true,
  "data": [{
    "id": "uuid",
    "tenant_id": "uuid",
    "name": "Nama Item",
    "type": "gedung|ruangan|meeting_room|hot_desk|private_office",
    "description": "Deskripsi",
    "price": 100000,
    "price_type": "per_unit",
    "stock": 10,
    "is_available": true
  }]
}
```

## Catatan Development
- Service layer (`src/services/`) adalah pusat logic integrasi API
- Controller hanya menerima request, memanggil service, dan merender view
- Frontend JS modular per fitur (slideshow, auth, booking)
- Error handling terpusat di `errorHandler.js`
