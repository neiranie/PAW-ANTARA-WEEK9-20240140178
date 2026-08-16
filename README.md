# Todo API (Express + Sequelize + PostgreSQL)

Struktur MVC simple, auth pake session (bukan JWT), buat login & CRUD todo.

## Struktur folder
```
todo-api/
├── app.js                  # entry point
├── config/
│   └── database.js         # koneksi sequelize
├── models/
│   ├── user.model.js
│   ├── todo.model.js
│   └── index.js
├── controllers/
│   ├── auth.controller.js
│   └── todo.controller.js
├── middlewares/
│   └── auth.middleware.js  # cek session login
├── routes/
│   ├── auth.routes.js
│   └── todo.routes.js
├── seeders/
│   └── seed.js              # data dummy user & todo
└── utils/
    └── response.js         # format response konsisten
```

## Cara install & jalanin

1. Bikin database postgres dulu:
```sql
CREATE DATABASE todo_db;
```

2. Copy `.env.example` jadi `.env`, terus sesuaikan kredensial DB kamu.

3. Install dependency:
```bash
npm install
```

4. Jalankan server:
```bash
npm run dev
```
Tabel `users` dan `todos` bakal otomatis kebuat pas server pertama kali nyala (lewat `sequelize.sync()`).

## Seeder (data dummy)

Buat isi database dengan data awal (2 user + beberapa todo), tinggal jalanin:
```bash
npm run seed
```
Ini bakal bikin (atau skip kalo udah ada, aman dijalanin berkali-kali):
- User `rizki` & `budi`, password sama-sama `password123`
- Beberapa todo dummy punya masing-masing user

Setelah itu langsung bisa login pake salah satu user di atas buat testing endpoint todo.

## Endpoint

### Auth
| Method | Endpoint            | Body                          | Keterangan          |
|--------|----------------------|--------------------------------|----------------------|
| POST   | /api/auth/register   | `{ username, password }`      | Daftar user baru     |
| POST   | /api/auth/login      | `{ username, password }`      | Login, bikin session |
| POST   | /api/auth/logout     | -                              | Logout               |

### Todo (wajib login / punya session valid)
| Method | Endpoint         | Body                          | Keterangan            |
|--------|-------------------|--------------------------------|-------------------------|
| GET    | /api/todos        | -                               | List semua todo user   |
| POST   | /api/todos        | `{ title }`                    | Tambah todo baru       |
| PUT    | /api/todos/:id    | `{ title?, is_done? }`         | Update todo            |
| DELETE | /api/todos/:id    | -                               | Hapus todo             |

### Category (wajib login / punya session valid)
| Method | Endpoint             | Body                     | Keterangan             |
|--------|-----------------------|--------------------------|--------------------------|
| GET    | /api/categories        | -                         | List semua kategori user |
| POST   | /api/categories        | `{ name, color? }`       | Tambah kategori baru     |
| PUT    | /api/categories/:id    | `{ name?, color? }`      | Update kategori          |
| DELETE | /api/categories/:id    | -                         | Hapus kategori           |

`GET /api/todos` sekarang juga bisa difilter pake query `?category_id=` dan `?is_done=true/false`, dan setiap todo menyertakan objek `Category` (bisa `null`). `POST` dan `PUT /api/todos/:id` bisa nerima `category_id` opsional.

## Tampilan (view)
Selain API JSON, tersedia juga halaman web (glassmorphism, tema biru) di:
- `GET /login` — form masuk
- `GET /register` — form daftar akun
- `GET /dashboard` — kelola kategori & todo (butuh login, kalo belum, otomatis diarahkan ke `/login`)

Halaman ini murni konsumen dari `/api/*` di atas (fetch dari browser), jadi kontrak API-nya tetap sama persis.

## Format response
Semua response pake format seragam:
```json
{
  "code": 200,
  "success": true,
  "message": "...",
  "data": { }
}
```

## Catatan
- Auth pake `express-session`, session id disimpan di cookie `connect.sid`. Kalo test pake Postman/Insomnia, pastiin cookie di-enable biar session kebawa antar-request.
- Kalo mau deploy production, ganti session store default (in-memory) ke store yang persist, misal `connect-pg-simple` biar session gak ilang tiap restart server.
