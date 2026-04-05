# LM Travel Agency

A full-stack travel booking platform for India, covering flights, trains, buses, hotels, and holiday packages. Built with React on the frontend and Node.js/Express on the backend, with MongoDB as the database.

---

## Features

- **Flights** — Search and book domestic flights with seat selection and PNR tracking
- **Trains** — Live train search, PNR status, running status, and seat booking
- **Buses** — City-to-city bus search with operator filtering and seat selection
- **Hotels** — Browse and book hotels across Indian destinations
- **Packages** — Curated holiday packages with itinerary details
- **Destinations** — Explore destinations with travel guides and images
- **AI Trip Planner** — AI-powered itinerary generator
- **Coupons & Offers** — Discount coupon system with usage tracking
- **User Profiles** — Booking history, wallet, loyalty points
- **Admin Panel** — Separate admin dashboard for managing bookings, customers, revenue, support tickets, offers, and activity logs

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT (separate tokens for users and admins) |
| PDF | jsPDF (ticket generation) |
| AI | Google Gemini API |

---

## Project Structure

```
LM Travel Agency/
├── BackEnd/
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Auth and error middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routers
│   ├── seed/               # Database seed scripts and data
│   └── server.js
└── FrontEnd/
    ├── public/
    └── src/
        ├── components/     # Reusable UI components
        ├── context/        # React context (auth state)
        ├── pages/          # Page components
        │   └── admin/      # Admin panel pages
        └── utils/          # API clients, helpers
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API key (for AI planner)

### Installation

**1. Clone the repository**
```bash
git clone <repo-url>
cd "LM Travel Agency"
```

**2. Install dependencies**
```bash
cd BackEnd && npm install
cd ../FrontEnd && npm install
```

**3. Configure environment**

Create `BackEnd/.env`:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
ADMIN_JWT_SECRET=your_admin_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
```

**4. Seed the database**
```bash
# From BackEnd/
node seed/seedData.js       # destinations, hotels, flights, trains, buses, packages
node seed/seedAdminUsers.js      # admin accounts
node seed/seedCoupons.js         # discount coupons
```

**5. Run the development servers**
```bash
# Terminal 1 — Backend
cd BackEnd && npm run dev

# Terminal 2 — Frontend
cd FrontEnd && npm run dev
```

The app will be available at `http://localhost:5173`

---

## Admin Panel

Access the admin dashboard at `/admin/login`.

Four role-based admin accounts are created by the seed script:

| Role | Access |
|---|---|
| super_admin | Full access to all modules |
| operations | Bookings, customers, support |
| finance | Revenue, refunds, transactions |
| support | Support tickets only |

---

## Environment Variables

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for user JWTs |
| `ADMIN_JWT_SECRET` | Secret key for admin JWTs (keep separate) |
| `GEMINI_API_KEY` | Google Gemini API key for AI planner |
| `PORT` | Backend port (default: 5000) |
| `VITE_API_URL` | Frontend API base URL (default: http://localhost:5000/api) |

---

## License

This project is released under the [MIT License](LICENSE).

Copyright (c) 2026 LM Travel Agency