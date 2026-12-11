# FinModel Pro — Investment Banking Financial Model Generator

> **"From Historical Financials to Investment-Ready Models."**

FinModel Pro is a premium, institutional-grade financial modeling SaaS platform engineered for boutique investment banking firms, corporate finance analysts, and valuation specialists. The platform transforms raw historical financial statements into dynamic three-statement models, DCF valuations, and downloadable audit-ready Excel workbooks with live mathematical formulas.

---

## 🎨 Institutional Design System

FinModel Pro strictly implements a bespoke high-finance color palette:
- **Primary / Dominant Accent:** Deep Forest Green (`#13251F`, `#1C352D`, `#26493E`, `#315D4F`)
- **Secondary / Canvas Surface:** Sand Beige (`#FBF9F6`, `#F5F2EC`, `#EAE6DD`, `#AEA18E`, `#4F473B`)

---

## 🏗️ System Architecture

FinModel Pro is built on a modular monolith architecture:
- **Frontend:** React 18, Vite, Tailwind CSS (Forest Green & Sand Beige palette), TanStack Query, React Hook Form, Zod, Lucide Icons, Recharts.
- **Backend:** Node.js, Express.js, MongoDB Atlas with Mongoose schemas, JWT Authentication, bcrypt, Helmet, express-rate-limit, Multer.
- **Financial Calculation Engine:** Modular TypeScript/JavaScript services utilizing `Decimal.js` for arbitrary-scale mathematical precision to eliminate floating-point arithmetic errors.
- **Excel Processing:** `ExcelJS` for formula-driven multi-tab financial workbook generation and `xlsx` for parsing historical uploads.
- **Audit & Versioning:** Immutable append-only audit trail logging and model snapshots.

---

## 📁 Repository Structure

```
FinModel Pro/
├── backend/
│   ├── src/
│   │   ├── config/             # Environment & MongoDB configuration
│   │   ├── constants/          # Roles & financial categories
│   │   ├── controllers/        # Auth, Dashboard, Projects, Models
│   │   ├── middleware/         # JWT auth, RBAC, error handling, rate limiting
│   │   ├── models/             # Mongoose schemas (User, Company, Project, Model, Audit)
│   │   ├── routes/             # REST endpoints (/api/auth, /api/dashboard, etc.)
│   │   ├── services/           # Decoupled calculation engines & Excel builders
│   │   ├── utils/              # Decimal math helpers, API envelope, logger, seeder
│   │   └── validators/         # Zod request validators
│   ├── tests/                  # Unit and integration test suites
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/         # Common buttons, layout (Sidebar, Topbar, UserMenu)
│   │   ├── context/            # AuthContext (JWT management, persistence)
│   │   ├── pages/              # Login, Register, Dashboard, Workspaces
│   │   ├── services/           # Axios API services
│   │   ├── styles/             # Tailwind theme & financial table classes
│   │   ├── App.jsx             # React Router route registry
│   │   └── main.jsx
│   ├── tailwind.config.js      # Forest Green & Sand Beige design tokens
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js:** v18.0.0 or later (Node v26 verified)
- **npm:** v9.0.0 or later
- **MongoDB:** MongoDB Atlas or local MongoDB instance (`mongodb://localhost:27017/finmodelpro`)

---

### 1. Backend Setup

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET if desired

# 3. Seed demo accounts & sample valuation projects (requires active MongoDB)
npm run seed

# 4. Run tests
npm test

# 5. Start development API server (runs on http://localhost:5001)
npm run dev
```

---

### 2. Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Build for production or start Vite development server
npm run dev
# App will launch on http://localhost:5173
```

---

## 🔐 Demo Credentials

When running with the seeded database:
- **Financial Analyst:** `analyst@finmodelpro.com` / `AnalystPass123!`
- **Managing Director (Admin):** `admin@finmodelpro.com` / `AdminPass123!`

---

## 🗺️ Incremental Development Roadmap

- [x] **Phase 1: Foundation (COMPLETED)**
  - System architecture and specification blueprint.
  - Backend scaffold, Mongoose schemas, JWT authentication, and dashboard KPI API.
  - Frontend Vite + Tailwind CSS with the **Forest Green & Sand Beige** theme.
  - Responsive institutional layout (Sidebar, Topbar, Breadcrumbs, User Menu).
  - Executive Financial Dashboard with Recharts and dynamic KPI aggregation.
  - Automated tests passing.
- [x] **Phase 2: Project & Company Management (COMPLETED)**
  - Company CRUD with relational integrity guards.
  - Project lifecycle management, multi-period selector, currency/period setup.
  - Guided project creation wizard and single-click project cloning.
- [x] **Phase 3: Financial Data Import Module (COMPLETED)**
  - Excel/CSV parsing engine for historical multi-sheet statements.
  - Row-to-GAAP standardized financial categories mapping with confidence scores.
  - Preview, balance sheet reconciliation check, and approval pipeline.
- [x] **Phase 4: Three-Statement Financial Engine (COMPLETED)**
  - Interconnected Income Statement, Balance Sheet, Cash Flow with zero-plug balance checks.
  - Arbitrary-scale Decimal.js calculation engine with circularity breaker.
  - Multi-scenario assumptions (Base, Bull, Bear) with interactive visualizer.
- [x] **Phase 5: DCF Valuation & Sensitivity Analysis (COMPLETED)**
  - Unlevered Free Cash Flow (FCFF) build with NOPAT and reinvestment deductions.
  - Blended WACC calculation via CAPM and debt weighting.
  - Dual Terminal Value engines: Gordon Growth perpetuity & Exit Multiple (EV/EBITDA).
  - 2D sensitivity matrices for WACC vs. Growth and WACC vs. Exit Multiple.
- [x] **Phase 6: Excel Workbook Generation & Audit History (COMPLETED)**
  - Investment banking grade multi-worksheet `.xlsx` workbook builder with live native Excel formulas.
  - Zero-plug reconciliation formulas and accounting formatting (`$#,##0;($#,##0);"-"`).
  - Streaming download endpoints and workbook architecture preview.
  - Immutable organizational audit trail with diff inspection and snapshot rollback.
- [x] **Phase 7: End-to-End Testing & Hardening (COMPLETED)**
  - 8 comprehensive test suites and 42 unit/integration tests with 100% pass rate.
  - Role-Based Access Control (RBAC), security headers, rate limiting, and zero floating-point arithmetic errors.
  - Verified cross-browser compilation and zero-warning production Vite bundle.
- [x] **Phase 8: Advanced Modules & Institutional Hub (COMPLETED)**
  - Leveraged Buyout (LBO) engine with Sources & Uses, 5-year debt schedule, 80% cash sweep, and 2D Entry vs. Exit Multiple returns heatmap.
  - Financial Models Hub (`/models`) repository across all engagements.
  - Industry Blueprints & Templates (`/templates`) for SaaS, Logistics, MedTech, Consumer, Industrials, and PE.
  - User Settings & Security portal (`/settings`) with profile updates and bcrypt password resets.
