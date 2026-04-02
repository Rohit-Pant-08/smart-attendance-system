# Smart Attendance Management System

A full-stack MERN application for managing student attendance with QR-based marking, role-based dashboards, chart visualizations, Excel export, and email alerts.

## Tech Stack

- **Frontend:** React 18 + Vite, Tailwind CSS 3, Recharts, React Router v6
- **Backend:** Node.js, Express.js, MongoDB/Mongoose
- **Auth:** JWT + bcrypt, role-based (Admin/Student)
- **Features:** QR attendance, Excel export (ExcelJS), Email alerts (Nodemailer)

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend Setup
```bash
cd server
npm install
# Edit .env with your MONGO_URI, JWT_SECRET, etc.
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```

### 3. Create Admin Account
```bash
# POST to /api/auth/signup with:
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "admin123",
  "role": "admin"
}
```

## Environment Variables (`server/.env`)

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `PORT` | Server port (default: 5000) |
| `EMAIL_USER` | Gmail address for alerts |
| `EMAIL_PASS` | Gmail app password |
| `ATTENDANCE_THRESHOLD` | Alert threshold % (default: 75) |
| `QR_EXPIRY_MINUTES` | QR code validity (default: 5) |

## Project Structure

```
├── server/            # Express API
│   ├── config/        # DB connection
│   ├── controllers/   # Route handlers
│   ├── middleware/     # Auth, error handling
│   ├── models/        # Mongoose schemas
│   ├── routes/        # API routes
│   └── utils/         # Token, email, Excel helpers
│
├── client/            # React frontend
│   └── src/
│       ├── api/       # Axios config
│       ├── components/# All UI components
│       ├── context/   # Auth & Theme providers
│       └── pages/     # Dashboard pages
```

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/signup` | — | Register |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | JWT | Current user |
| CRUD | `/api/students` | Admin | Manage students |
| CRUD | `/api/subjects` | JWT/Admin | Manage subjects |
| POST | `/api/attendance/mark` | Admin | Bulk mark attendance |
| GET | `/api/attendance/student/:id` | JWT | Student attendance |
| GET | `/api/attendance/monthly` | JWT | Monthly aggregation |
| POST | `/api/qr/generate` | Admin | Generate QR |
| POST | `/api/qr/scan` | Student | Scan QR |
| GET | `/api/reports/export` | Admin | Download Excel |
| POST | `/api/reports/email-alerts` | Admin | Send alerts |

## Deployment

- **Backend:** Deploy to Render/Railway
- **Frontend:** Deploy to Vercel/Netlify
- **Database:** Use MongoDB Atlas

## License

MIT
