# Swiggy Campus Connect

An AI-powered campus food assistant designed for hostel students, combining **BudgetBite** (affordable food discovery), **GroupSaver** (3–5 student group ordering with transparent fee splitting), **LunchSync** (smart lunch coordination), and an **AI Campus Food Assistant**—backed by Node.js, Express, MongoDB, Socket.IO, and a server-side Swiggy Food MCP integration layer.

## Campus Research Grounding

Designed around qualitative insights from approximately **50–100 hostel students**:
- Typical student spending is **₹100–₹300** per order, 1–2 times per week.
- High delivery charges and waiting times are major pain points.
- Students often order together in **groups of 3–5** around **lunch**.
- *Note: All catalog prices, availability, and delivery ETAs in this prototype are clearly labelled as **Demo Data** unless live Swiggy Food MCP OAuth is connected.*

---

## Project Structure

```text
Swiggy Campus Connect/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/         # Environment & MongoDB connection (with dev in-memory fallback)
│       ├── controllers/    # Auth, Student, Food, Group, Lunch, AI, MCP controllers
│       ├── middleware/     # JWT auth & centralized error handler
│       ├── models/         # Mongoose schemas (Student, GroupOrder, LunchSlot)
│       ├── routes/         # Express REST routes
│       ├── services/       # Swiggy MCP client, Demo Adapter, AI Assistant, Socket.IO
│       ├── utils/          # Price calculator, code generator, demo seeder
│       ├── app.js
│       └── server.js
├── frontend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── assets/         # Reliable SVG food image fallback
│       ├── components/     # Navbar, Footer, FoodCard, AssistantDrawer, StatusBadge
│       ├── context/        # AuthContext & SocketContext
│       ├── pages/          # Home, Login, Register, Dashboard, BudgetBite, GroupSaver,
│       │                   # GroupOrderDetails, LunchSync, AiAssistant, Profile
│       └── services/       # Axios API client
└── postman/
    └── Swiggy_Campus_Connect.postman_collection.json
```

---

## Local Setup & Running

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
- Runs on `http://localhost:5000`.
- Connects to `MONGO_URI` (defaults to `mongodb://127.0.0.1:27017/swiggy-campus-connect`). If local MongoDB is not running in development and `ALLOW_IN_MEMORY_DB=true`, it automatically starts an in-memory MongoDB instance and seeds demo students, GroupSaver orders (`CMP123`, `LNC456`), and LunchSync slots.

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
- Runs on `http://localhost:5173`.

---

## Environment Variables

### `backend/.env`
| Variable | Description |
|---|---|
| `PORT` | Backend port (default `5000`) |
| `CLIENT_URL` | Frontend origin for CORS (e.g. `http://localhost:5173`) |
| `MONGO_URI` | MongoDB connection string |
| `ALLOW_IN_MEMORY_DB` | `true` to allow dev/demo in-memory MongoDB fallback |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `OPENAI_API_KEY` | Optional OpenAI API key; rule-based fallback runs if omitted |
| `SWIGGY_MCP_ENABLED` | `true` to enable Swiggy Food MCP OAuth 2.1 PKCE |
| `SWIGGY_MCP_CLIENT_ID` | Registered Swiggy MCP OAuth client ID |
| `SWIGGY_MCP_REDIRECT_URI` | OAuth callback URL (`http://localhost:5000/api/mcp/callback`) |

### `frontend/.env`
| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend REST API URL (default `http://localhost:5000/api`) |
| `VITE_SOCKET_URL` | Backend Socket.IO URL (default `http://localhost:5000`) |

---

## REST API Endpoints

- `GET /api/health` — Service health check
- `POST /api/auth/register` — Register a student account
- `POST /api/auth/login` — Login with email & password
- `POST /api/auth/demo-login` — One-click demo student login
- `GET /api/auth/me` — Current authenticated student (JWT)
- `GET /api/students/profile` & `PUT /api/students/profile` — Profile & preferences (JWT)
- `GET /api/students/dashboard` — Student dashboard summary (JWT)
- `GET /api/food/discover` — BudgetBite meal discovery (`budgetRange`, `maxTotal`, `dietary`, `query`)
- `GET /api/food/restaurants` — List demo/MCP restaurants
- `GET /api/groups` & `POST /api/groups` — List or create GroupSaver orders
- `GET /api/groups/:code` — Group order details
- `POST /api/groups/:code/join` — Join a group order (JWT)
- `POST /api/groups/:code/items` — Add item to group order (JWT)
- `DELETE /api/groups/:code/items/:itemSubId` — Remove item (JWT)
- `PATCH /api/groups/:code/status` — Lock or confirm group order summary (JWT)
- `GET /api/lunch-slots`, `POST /api/lunch-slots`, `POST /api/lunch-slots/:slotId/join` — LunchSync coordination
- `POST /api/ai/chat` — AI Campus Food Assistant (OpenAI + rule-based fallback)
- `GET /api/mcp/status`, `POST /api/mcp/auth/start`, `GET /api/mcp/callback`, `POST /api/mcp/disconnect` — Swiggy Food MCP OAuth 2.1 PKCE

---

## Swiggy Food MCP Integration

- Follows the official Swiggy Food MCP docs: https://mcp.swiggy.com/builders/docs/
- OAuth 2.1 with PKCE and MCP JSON-RPC calls live strictly on the Express backend (`backend/src/services/swiggyMcpClient.js`).
- When `SWIGGY_MCP_ENABLED=false` or no OAuth session is connected, `foodService.js` routes to `mockSwiggyAdapter.js` and labels all responses as **Demo Data**.

---

## Deployment

- **Frontend (Vercel):** Set root directory to `frontend`, build command `npm run build`, output directory `dist`, and configure `VITE_API_URL` & `VITE_SOCKET_URL` to your Render backend URL.
- **Backend (Render):** Set root directory to `backend`, build command `npm install`, start command `npm start`, and configure `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and optional `OPENAI_API_KEY`.
