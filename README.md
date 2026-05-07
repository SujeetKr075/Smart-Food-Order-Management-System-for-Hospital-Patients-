# MediMeal — Smart Hospital Food & Diet Management

A full-stack, role-based hospital food management system built with React, TanStack Router, and Supabase.

## Features

- **4 Role-Based Dashboards** — Patient, Doctor, Kitchen Staff, Admin
- **Real-Time Order Tracking** — Live status updates via Supabase Realtime
- **Doctor Approval Workflow** — Approve/reject patient meal orders
- **Kitchen Kanban Board** — Drag-free prep status management
- **Diet Plan Management** — Doctor-assigned plans with allowed/restricted meals
- **Inventory Management** — Low stock alerts for kitchen staff
- **Analytics & Reports** — Charts for orders, revenue, meal popularity
- **Feedback System** — Patient reviews and complaint management

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TanStack Router |
| Styling | Tailwind CSS v4, shadcn/ui |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (JWT) |
| Realtime | Supabase Realtime (WebSockets) |
| Charts | Recharts |
| Animations | Framer Motion |

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/sahutushar/MediMeal.git
cd MediMeal
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.example .env
```
Fill in your Supabase project URL and anon key in `.env`.

### 4. Set up the database
- Go to your Supabase project → SQL Editor
- Run the contents of `supabase-schema.sql`

### 5. Run the development server
```bash
npm run dev
```

## Project Structure

```
src/
├── components/        # Reusable UI components
├── lib/
│   ├── api/           # Supabase API functions
│   ├── auth-context   # Authentication state
│   ├── cart-context   # Shopping cart state
│   └── database.types # TypeScript DB types
└── routes/
    ├── patient.*      # Patient dashboard pages
    ├── doctor.*       # Doctor dashboard pages
    ├── kitchen.*      # Kitchen dashboard pages
    └── admin.*        # Admin dashboard pages
```

## Roles

| Role | Email | Password |
|---|---|---|
| Admin | admin@apollohospital.com | MediMeal@123 |
| Doctor | dr.sharma@apollohospital.com | MediMeal@123 |
| Kitchen | ravi.kitchen@apollohospital.com | MediMeal@123 |
| Patient | aarav.sharma@gmail.com | MediMeal@123 |

## License

MIT
