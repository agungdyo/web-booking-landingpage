# 🏢 Coworking Landing Page

Landing page untuk pemesanan ruang coworking space dengan Express.js + EJS.

## 📋 Fitur

- **Homepage** dengan slideshow foto coworking
- **Login/Register** dengan integrasi backend API
- **Booking System** untuk memesan ruang kerja
- **Session Management** dengan Redis
- **Responsive Design** untuk mobile & desktop

## 🛠️ Tech Stack

- **Backend**: Express.js 4.x
- **View Engine**: EJS
- **Session Store**: Redis (via ioredis)
- **Frontend**: Vanilla JavaScript (ES6+)
- **Styling**: CSS Custom Properties
- **Container**: Podman/Docker

## 📁 Struktur Proyek

```
web-booking-landingpage/
├── src/
│   ├── app.js              # Entry point utama
│   ├── config/             # Konfigurasi aplikasi
│   │   ├── index.js        # Config aggregator
│   │   ├── constants.js     # Konstanta API, error messages
│   │   └── redis.js        # Redis client setup
│   ├── controllers/         # Request handlers
│   │   ├── authController.js
│   │   └── homeController.js
│   ├── middleware/         # Express middleware
│   │   ├── errorHandler.js
│   │   └── sessionMiddleware.js
│   ├── routes/             # Route definitions
│   │   ├── index.js
│   │   └── authRoutes.js
│   ├── services/           # Business logic & API calls
│   │   ├── apiClient.js
│   │   └── authService.js
│   └── views/              # EJS templates
│       ├── layouts/
│       ├── partials/
│       └── pages/
├── public/                # Static files
│   ├── css/
│   ├── js/
│   └── images/
├── .env                   # Environment variables
├── docker-compose.yml     # Docker setup
└── Dockerfile
```

## 🚀 Cara Menjalankan

### Development (Local)

1. Install dependencies:
   ```bash
   npm install
   ```

2. Pastikan Redis berjalan di `localhost:6379`

3. Jalankan server:
   ```bash
   npm run dev
   ```

4. Buka browser: http://localhost:3001

### Docker

1. Jalankan dengan Docker Compose:
   ```bash
   docker-compose up --build
   ```

2. Atau dengan Podman:
   ```bash
   podman-compose up --build
   ```

## 🔧 Konfigurasi

Salin `.env.example` ke `.env` dan sesuaikan:

```env
PORT=3001
BACKEND_URL=http://localhost:3000
BACKEND_API=http://localhost:3000/api/v1
REDIS_HOST=localhost
REDIS_PORT=6379
SESSION_SECRET=your-secret-key
```

## 📝 API Endpoints

### Backend API (External)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/auth/me` | Get current user |
| POST | `/api/v1/auth/login` | Login user |
| POST | `/api/v1/auth/register` | Register user |
| POST | `/api/v1/auth/logout` | Logout user |
| GET | `/api/v1/items?tenant_id={id}` | Get items by tenant |

### Internal Routes (This App)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Homepage |
| GET | `/login` | Login page |
| POST | `/login` | Process login |
| GET | `/register` | Register page |
| POST | `/register` | Process register |
| GET | `/logout` | Logout |
| GET | `/booking` | Booking page |

## 📂 Aturan Pengembangan

- **Modularitas**: Setiap file/module memiliki tanggung jawab tunggal
- **Komentar**: Semua fungsi utama ditulis komentar bahasa Indonesia
- **Maksimal Baris**: Fungsi maksimal 30 baris (sesuai CLAUDE.md)
- **Vanilla JS**: Tidak menggunakan framework JS berat
- **ES6+**: Gunakan syntax modern JavaScript

## 📄 Lisensi

ISC
