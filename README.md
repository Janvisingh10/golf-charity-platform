# ⛳ GolfGive – Golf Charity Subscription Platform

> Play Golf. Support Charities. Win Prizes.

A full-stack web application where golfers subscribe, enter scores, support charities, and compete in monthly prize draws.

---

## 🏗️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, React Router |
| Backend    | Node.js, Express.js, JWT, bcrypt    |
| Database   | Supabase (PostgreSQL)               |
| Deployment | Frontend → Vercel, Backend → Render |

---

## 📁 Project Structure

```
golf-charity/
├── client/                   # React frontend (Vite)
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route pages
│   │   │   └── admin/        # Admin-only pages
│   │   ├── context/          # React Context (Auth)
│   │   ├── services/         # Axios API service
│   │   └── hooks/            # Custom React hooks
│   ├── vercel.json
│   └── package.json
│
├── server/                   # Express backend
│   ├── controllers/          # Business logic
│   ├── routes/               # API route definitions
│   ├── middleware/            # JWT auth middleware
│   ├── config/               # Supabase client
│   ├── utils/                # Helpers
│   └── index.js              # Entry point
│
├── supabase-schema.sql       # Database setup script
├── render.yaml               # Render deployment config
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- npm or yarn
- A free [Supabase](https://supabase.com) account

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd golf-charity

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Set Up Supabase Database

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → **New Query**
3. Paste and run the entire contents of `supabase-schema.sql`
4. This creates all tables and seeds default charities + admin user

### 3. Configure Environment Variables

**Server** (`server/.env`):
```env
PORT=5000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_role_key
JWT_SECRET=your_super_secret_key_min_32_chars
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> Find `SUPABASE_URL` and keys in Supabase → Project Settings → API

**Client** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000
```

### 4. Run Both Servers

```bash
# Terminal 1 – Backend
cd server && npm run dev

# Terminal 2 – Frontend
cd client && npm run dev
```

App runs at **http://localhost:5173**

---

## 🔐 Default Credentials

| Role  | Email                  | Password |
|-------|------------------------|----------|
| Admin | admin@golfgive.com     | admin123 |
| User  | *(register yourself)*  | *(your choice)* |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint           | Description        | Auth |
|--------|--------------------|--------------------|------|
| POST   | /api/auth/register | Register user      | ❌   |
| POST   | /api/auth/login    | Login              | ❌   |
| GET    | /api/auth/me       | Get current user   | ✅   |
| PUT    | /api/auth/profile  | Update profile     | ✅   |

### Users (Admin only)
| Method | Endpoint         | Description  |
|--------|------------------|--------------|
| GET    | /api/users       | List all     |
| GET    | /api/users/:id   | Get one      |
| PUT    | /api/users/:id   | Update       |
| DELETE | /api/users/:id   | Delete       |

### Subscriptions
| Method | Endpoint                    | Description         |
|--------|-----------------------------|---------------------|
| GET    | /api/subscriptions          | My subscription     |
| POST   | /api/subscriptions/activate | Activate plan       |
| POST   | /api/subscriptions/cancel   | Cancel              |
| GET    | /api/subscriptions/all      | All (admin)         |

### Scores
| Method | Endpoint         | Description        |
|--------|------------------|--------------------|
| GET    | /api/scores      | My scores          |
| POST   | /api/scores      | Add score (1–45)   |
| DELETE | /api/scores/:id  | Delete score       |

### Charities
| Method | Endpoint              | Description           |
|--------|-----------------------|-----------------------|
| GET    | /api/charities        | List (with search)    |
| GET    | /api/charities/:id    | Get one               |
| POST   | /api/charities        | Create (admin)        |
| PUT    | /api/charities/:id    | Update (admin)        |
| DELETE | /api/charities/:id    | Delete (admin)        |
| PUT    | /api/charities/select | Select charity (user) |

### Draw
| Method | Endpoint          | Description        |
|--------|-------------------|--------------------|
| POST   | /api/draw/run     | Run draw (admin)   |
| GET    | /api/draw/results | View all draws     |

### Winners
| Method | Endpoint           | Description           |
|--------|--------------------|-----------------------|
| GET    | /api/winners       | All winners (admin)   |
| GET    | /api/winners/my    | My winnings           |
| POST   | /api/winners/proof | Submit proof          |
| POST   | /api/winners/verify| Approve/reject (admin)|

### Reports
| Method | Endpoint      | Description       |
|--------|---------------|-------------------|
| GET    | /api/reports  | Platform stats    |

---

## ☁️ Deployment

### Frontend → Vercel

1. Push `client/` folder to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import the repo, set **Root Directory** to `client`
4. Add environment variable:
   ```
   VITE_API_URL=https://your-backend.onrender.com
   ```
5. Deploy ✅

### Backend → Render

1. Push `server/` folder to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect repo, set **Root Directory** to `server`
4. Build command: `npm install`
5. Start command: `node index.js`
6. Add environment variables:
   ```
   NODE_ENV=production
   PORT=10000
   SUPABASE_URL=...
   SUPABASE_SERVICE_KEY=...
   JWT_SECRET=...
   CLIENT_URL=https://your-frontend.vercel.app
   ```
7. Deploy ✅

---

## 🎮 Features

### User Features
- ✅ Register / Login with JWT auth
- ✅ Subscribe (monthly £10 or yearly £99)
- ✅ Enter golf scores (1–45, max 5 stored)
- ✅ Browse & select charity, set contribution %
- ✅ View winnings & submit proof screenshots
- ✅ User profile management

### Admin Features
- ✅ View, edit, delete all users
- ✅ Manage charities (CRUD)
- ✅ Run monthly draws
- ✅ View draw history & results
- ✅ Approve/reject/mark-paid winners
- ✅ Platform reports & analytics

### Draw System
- 5 random numbers generated (1–45)
- Matched against each active subscriber's scores
- 3+ matches = winner recorded
- Prize tiers: 3 match, 4 match, 5 match

---

## 🔒 Security

- Passwords hashed with bcrypt (12 salt rounds)
- JWT tokens (30-day expiry)
- Role-based access (user / admin)
- Protected API routes via middleware
- CORS restricted to frontend domain
- Environment variables for all secrets

---

## 📝 License

MIT – feel free to use, modify, and deploy.
