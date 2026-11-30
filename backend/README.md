# BiteKeep Independent Backend

This folder contains the standalone persistence backend for BiteKeep:
- `server.mjs`: Standalone Node.js persistence server (`http://localhost:4000`) persisting state to `backend/data/kitchen-db.json`.
- `prisma/schema.prisma`: PostgreSQL / Supabase-compatible Prisma database schema (`KitchenHousehold`, `InventoryItem`, `ShoppingItem`, `RescuePlan`).

## Pre-Seeded Demo User
The backend automatically creates and seeds demo data on its first launch:
- **User**: Aarav Sharma (`user-aarav-demo`)
- **Household**: Home Kitchen (2 members)
- **Kirana WhatsApp Store**: +91 98765 43210
- **Pantry**: 9 tracked items (Spinach, Bananas, Tomatoes, Paneer, Milk, Eggs, Onions, Basmati Rice, Leftover Rice)
- **Shopping List**: 3 items (Cooking Oil, Atta, Tea Leaves)
- **Database File**: `backend/data/kitchen-db.json`

## How to Run

### Option 1: Run Both in Two Terminals
**Terminal 1 (Backend - Port 4000):**
```bash
npm run backend
```

**Terminal 2 (Frontend - Port 3000):**
```bash
npm run dev
```

### Option 2: Run Both Together
```bash
npm run dev:all
```

### API Endpoints
- `GET /api/health` — Server health, active demo user, and item counts
- `GET /api/user` — Demo user profile and household settings
- `GET /api/state` — Full kitchen state from `kitchen-db.json`
- `POST /api/state` — Persist kitchen state updates directly to disk
- `POST /api/reset` — Reset database back to fresh demo state
