# CIO IT Executive Dashboard

A fullstack executive dashboard for Canon India IT leadership, providing real-time visibility into key performance indicators, financial overview, vendor spend, supplier analysis, transformation programs, and manpower cost tracking.

Built with **Express.js** (backend API) and **Next.js 15** (frontend), powered by **SQLite** for lightweight data persistence and **Redux Toolkit** for state management.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Running Both Services](#running-both-services)
- [Docker Compose](#docker-compose)
- [API Endpoints](#api-endpoints)
- [Folder Structure](#folder-structure)
- [Dashboard Widgets](#dashboard-widgets)
- [Canon India Design Guidelines](#canon-india-design-guidelines)
- [Accessibility Standards](#accessibility-standards)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [Deployment Notes](#deployment-notes)
- [License](#license)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              Next.js Frontend (Port 3000)             │  │
│  │                                                       │  │
│  │  App Router ─► Redux Toolkit ─► React Components      │  │
│  │                    │                                   │  │
│  │              Async Thunks (fetch)                      │  │
│  └──────────────────────┬────────────────────────────────┘  │
│                         │                                    │
│                    REST API calls                            │
│                         │                                    │
│  ┌──────────────────────▼────────────────────────────────┐  │
│  │            Express Backend (Port 3001)                 │  │
│  │                                                       │  │
│  │  Routes ─► Services ─► Repositories ─► SQLite (WAL)   │  │
│  │                                                       │  │
│  │  Helmet │ CORS │ Morgan │ Error Handling               │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

- **Backend**: Express.js REST API with layered architecture (routes → services → repositories), SQLite via `better-sqlite3`, Helmet security headers, CORS, and Morgan request logging.
- **Frontend**: Next.js 15 App Router with Redux Toolkit state management, D3.js charts, Canon India brand-compliant design system, and WCAG AA accessibility.
- **Database**: SQLite with WAL journal mode, foreign key enforcement, and automated schema initialization with seed data on server start.

---

## Tech Stack

### Backend

| Technology | Purpose |
|---|---|
| [Express.js](https://expressjs.com/) | REST API server |
| [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) | SQLite database driver |
| [Helmet](https://helmetjs.github.io/) | HTTP security headers |
| [CORS](https://github.com/expressjs/cors) | Cross-origin resource sharing |
| [Morgan](https://github.com/expressjs/morgan) | Request logging |
| [dotenv](https://github.com/motdotla/dotenv) | Environment variable management |
| [Jest](https://jestjs.io/) | Testing framework |
| [Supertest](https://github.com/ladjs/supertest) | HTTP assertion library |

### Frontend

| Technology | Purpose |
|---|---|
| [Next.js 15](https://nextjs.org/) | React framework with App Router |
| [React 19](https://react.dev/) | UI component library |
| [Redux Toolkit](https://redux-toolkit.js.org/) | State management |
| [D3.js](https://d3js.org/) | Data visualization (SVG charts) |
| [prop-types](https://github.com/facebook/prop-types) | Component prop validation |
| [Jest](https://jestjs.io/) | Testing framework |
| [@testing-library/react](https://testing-library.com/docs/react-testing-library/intro/) | Component testing |

---

## Getting Started

### Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x

### Backend Setup

```bash
cd backend
npm install
npm run seed    # Initialize database schema and populate with mock data
npm run dev     # Start backend with nodemon (hot-reload) on port 3001
```

For production:

```bash
cd backend
npm install --omit=dev
npm run seed
npm start       # Start backend on port 3001
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev     # Start Next.js dev server on port 3000
```

For production:

```bash
cd frontend
npm install
npm run build
npm start       # Start Next.js production server on port 3000
```

### Running Both Services

1. Start the backend first (port 3001)
2. Start the frontend second (port 3000)
3. Open [http://localhost:3000](http://localhost:3000) in your browser

The frontend proxies API requests to the backend via Next.js rewrites configured in `next.config.mjs`.

---

## Docker Compose

Build and run both services with Docker Compose:

```bash
docker compose up --build
```

This will:

- Build the backend container with Alpine Node.js, seed the database, and expose port 3001
- Build the frontend container with multi-stage build (deps → build → runner) and expose port 3000
- Create a named volume `sqlite-data` for SQLite data persistence
- Configure health checks and service dependency management

To stop:

```bash
docker compose down
```

To stop and remove volumes:

```bash
docker compose down -v
```

---

## API Endpoints

All endpoints return JSON with the structure `{ success: boolean, data: object }`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check with uptime and timestamp |
| `GET` | `/api/scorecard` | Executive CIO Scorecard metrics with RAG status, trends, and variance |
| `GET` | `/api/financial` | IT Financial Overview with budget, actuals, forecast, variance, and run vs change spend |
| `GET` | `/api/licenses` | License Spend Split with vendor costs, percentages, and YoY change analysis |
| `GET` | `/api/vendors` | Vendor Spend with sortable, filterable vendor data, dependency risk, and category breakdown |
| `GET` | `/api/suppliers` | Supplier Spend with procurement category filtering and contract status |
| `GET` | `/api/suppliers/trends` | Supplier spend trend data with monthly breakdowns |
| `GET` | `/api/suppliers/savings` | Savings tracker with category-level savings analysis |
| `GET` | `/api/transformation/midterm` | Mid-Term Plan Progress with strategic goals and pillar breakdowns |
| `GET` | `/api/transformation/programs` | Top Transformation Programs with budget, milestone progress, and RAG status |
| `GET` | `/api/transformation/budget` | Transformation Progress Against Budget with burn rate and benefit realization |
| `GET` | `/api/manpower` | Manpower Cost with workforce type and location breakdowns |

### Query Parameters

**`GET /api/vendors`**

| Parameter | Type | Description |
|---|---|---|
| `sortBy` | string | Field to sort by (`name`, `annual_spend`, `contract_value`, `spend_variance`, `dependency_risk`, `category`) |
| `order` | string | Sort order (`ASC` or `DESC`, default: `DESC`) |
| `filter` | string | Filter vendors by name (partial match) |
| `category` | string | Filter vendors by category |
| `limit` | number | Maximum number of vendors to return |

**`GET /api/suppliers`**

| Parameter | Type | Description |
|---|---|---|
| `category` | string | Filter by procurement category |

**`GET /api/transformation/programs`**

| Parameter | Type | Description |
|---|---|---|
| `limit` | number | Maximum number of programs to return (default: 3) |

---

## Folder Structure

```
cio-it-executive-dashboard/
├── backend/
│   ├── src/
│   │   ├── app.js                    # Express app configuration
│   │   ├── server.js                 # Server startup with schema init and seeding
│   │   ├── config.js                 # Environment configuration
│   │   ├── db/
│   │   │   ├── database.js           # SQLite connection (WAL, foreign keys)
│   │   │   ├── schema.js             # Table creation statements
│   │   │   └── seed.js               # Mock data seeding
│   │   ├── middleware/
│   │   │   ├── errorHandler.js       # Centralized error handling
│   │   │   └── requestLogger.js      # Morgan request logging
│   │   ├── repositories/
│   │   │   ├── financialRepository.js
│   │   │   ├── licenseRepository.js
│   │   │   ├── manpowerRepository.js
│   │   │   ├── scorecardRepository.js
│   │   │   ├── supplierRepository.js
│   │   │   ├── transformationRepository.js
│   │   │   └── vendorRepository.js
│   │   ├── routes/
│   │   │   ├── financialRoutes.js
│   │   │   ├── healthRoutes.js
│   │   │   ├── licenseRoutes.js
│   │   │   ├── manpowerRoutes.js
│   │   │   ├── scorecardRoutes.js
│   │   │   ├── supplierRoutes.js
│   │   │   ├── transformationRoutes.js
│   │   │   └── vendorRoutes.js
│   │   └── services/
│   │       ├── financialService.js
│   │       ├── licenseService.js
│   │       ├── manpowerService.js
│   │       ├── scorecardService.js
│   │       ├── supplierService.js
│   │       ├── transformationService.js
│   │       └── vendorService.js
│   ├── tests/
│   │   ├── financialRoutes.test.js
│   │   ├── healthRoutes.test.js
│   │   ├── scorecardRoutes.test.js
│   │   ├── transformationRoutes.test.js
│   │   └── vendorRoutes.test.js
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── layout.jsx                # Root layout with StoreProvider and ThemeProvider
│   │   ├── page.jsx                  # Main dashboard page with all widgets
│   │   ├── loading.jsx               # Loading UI with skeleton
│   │   ├── error.jsx                 # Error UI with retry
│   │   ├── not-found.jsx             # 404 page
│   │   └── globals.css               # Global styles and CSS custom properties
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── DashboardLayout.jsx    # Main layout with header, sidebar, content
│   │   │   │   ├── ErrorBoundary.jsx      # Error boundary wrapper
│   │   │   │   ├── Header.jsx             # Dashboard header with Canon India branding
│   │   │   │   ├── LayoutGrid.jsx         # Responsive 12-column CSS Grid
│   │   │   │   └── Sidebar.jsx            # Navigation sidebar (persistent/drawer)
│   │   │   ├── ui/
│   │   │   │   ├── Card.jsx               # Bordered container with status accent
│   │   │   │   ├── Chart.jsx              # D3.js SVG charts (bar, grouped, stacked, donut, line)
│   │   │   │   ├── ErrorMessage.jsx       # Error state display with retry
│   │   │   │   ├── LoadingSpinner.jsx     # Circular spinner with Canon Red
│   │   │   │   ├── MetricCard.jsx         # KPI display with RAG, trend, variance
│   │   │   │   ├── ProgressBar.jsx        # Horizontal progress bar with ARIA
│   │   │   │   ├── RAGIndicator.jsx       # Red/Amber/Green badge with icon + text
│   │   │   │   ├── SectionHeader.jsx      # Section heading with subtitle and icon
│   │   │   │   ├── Table.jsx              # Sortable, filterable data table
│   │   │   │   └── Tracker.jsx            # Visual gauge for cumulative metrics
│   │   │   └── widgets/
│   │   │       ├── ExecutiveScorecardWidget.jsx
│   │   │       ├── ITFinancialOverviewWidget.jsx
│   │   │       ├── LicenseSpendSplitWidget.jsx
│   │   │       ├── ManpowerCostWidget.jsx
│   │   │       ├── MidTermPlanProgressWidget.jsx
│   │   │       ├── SupplierSpendWidget.jsx
│   │   │       ├── TransformationProgramsWidget.jsx
│   │   │       └── VendorSpendWidget.jsx
│   │   ├── constants/
│   │   │   ├── apiEndpoints.js        # API endpoint URL mappings
│   │   │   ├── enums.js               # Domain enumerations (RAG, trends, categories)
│   │   │   └── tokens.js              # Canon India design tokens
│   │   ├── hooks/
│   │   │   ├── useAccessibility.js    # ARIA live regions, focus traps
│   │   │   ├── useDashboardData.js    # Parallel data fetching on mount
│   │   │   └── useMediaQuery.js       # Responsive breakpoint detection
│   │   ├── providers/
│   │   │   ├── StoreProvider.jsx      # Redux Provider wrapper
│   │   │   └── ThemeProvider.jsx      # Canon India design token injection
│   │   ├── services/
│   │   │   ├── apiClient.js           # Centralized fetch client with timeout
│   │   │   ├── financialService.js
│   │   │   ├── licenseService.js
│   │   │   ├── manpowerService.js
│   │   │   ├── scorecardService.js
│   │   │   ├── supplierService.js
│   │   │   ├── transformationService.js
│   │   │   └── vendorService.js
│   │   ├── store/
│   │   │   ├── store.js               # Redux store configuration
│   │   │   └── slices/
│   │   │       ├── financialSlice.js
│   │   │       ├── licenseSlice.js
│   │   │       ├── manpowerSlice.js
│   │   │       ├── scorecardSlice.js
│   │   │       ├── supplierSlice.js
│   │   │       ├── transformationSlice.js
│   │   │       └── vendorSlice.js
│   │   └── utils/
│   │       ├── accessibility.js       # ARIA labels, contrast validation, focus traps
│   │       ├── calculations.js        # Variance, burn rate, RAG determination
│   │       └── formatters.js          # Currency, percentage, date formatting
│   ├── Dockerfile
│   ├── package.json
│   ├── next.config.mjs
│   └── .env.example
│
├── docker-compose.yml
├── CHANGELOG.md
├── README.md
└── .env.example
```

---

## Dashboard Widgets

| Widget | Description |
|---|---|
| **Executive CIO Scorecard** | Six key metrics as MetricCards with RAG status, trend arrows, target values, and variance in a 3-column grid |
| **IT Financial Overview** | Budget vs actuals grouped bar chart, run vs change donut chart, sortable financial breakdown table |
| **License Spend Split** | Donut chart for license costs by vendor, bar chart for YoY changes, vendor breakdown table |
| **Vendor Spend** | Top 10 vendor bar chart, spend by category donut chart, sortable/filterable table with RAG dependency risk |
| **Supplier Spend** | Supplier table with category filtering, cumulative savings tracker, spend trend line chart, top savings bar chart |
| **Mid-Term Plan Progress** | Strategic goal cards with progress bars, RAG status, pillar breakdowns, benefits realized |
| **Top 3 Transformation Programs** | Program cards with budget, milestone progress, burn rate, key risks, and RAG status |
| **Transformation Progress Against Budget** | Budget burn rate tracker, grouped bar chart, program budget details with variance and benefit realization |
| **Manpower Cost** | Stacked bar chart by workforce type, location donut chart, cost per head chart, sortable breakdown table |

---

## Canon India Design Guidelines

The dashboard follows Canon India brand guidelines:

- **Primary Color**: Canon Red (`#C4161C`) used throughout the interface
- **Typography**: System font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, ...`)
- **Logo**: Canon India logo placeholder (`CI`) in header and loading states
- **Spacing**: Consistent spacing scale from `4px` (xxs) to `96px` (4xl)
- **Border Radius**: `4px` base radius, `8px` for cards
- **Shadows**: Subtle card shadows (`0 2px 8px rgba(0, 0, 0, 0.08)`)
- **Chart Palette**: Ordered palette starting with Canon Red, followed by complementary colors

Design tokens are defined in `frontend/src/constants/tokens.js` and injected as CSS custom properties via `ThemeProvider`.

---

## Accessibility Standards

The dashboard meets **WCAG 2.1 AA** compliance:

- **Color Independence**: RAG status indicators use icon (✓/⚠/✕) + text + color — never color alone
- **Screen Reader Support**: All charts include visually hidden data table fallbacks; ARIA roles, labels, and live regions throughout
- **Keyboard Navigation**: Arrow key navigation for tables (Home/End support), sidebar navigation, skip-to-content link
- **Focus Management**: Visible focus outlines on all interactive elements, focus traps for mobile sidebar drawer
- **High Contrast**: `forced-colors` media query support for Windows High Contrast Mode
- **Reduced Motion**: `prefers-reduced-motion` media query disables animations
- **Contrast Ratios**: Utility functions in `accessibility.js` validate WCAG AA (4.5:1) and AAA (7:1) contrast ratios
- **Semantic HTML**: Proper landmark roles (`banner`, `navigation`, `main`), heading hierarchy, and table semantics

---

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=3001
DATABASE_PATH=./data/dashboard.db
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development
```

### Frontend (`frontend/.env`)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_APP_TITLE=CIO IT Executive Dashboard
```

Copy the `.env.example` files to `.env` in each directory and adjust values as needed.

---

## Testing

### Backend Tests

```bash
cd backend
npm test
```

Runs Jest with Supertest for API endpoint testing. Tests cover:

- Health check endpoint
- Scorecard metrics with RAG validation
- Financial overview with variance calculations
- Vendor spend with sorting, filtering, and risk summary
- Transformation programs with budget progress

### Frontend Tests

```bash
cd frontend
npm test
```

Runs Jest with @testing-library/react for component testing. Tests cover:

- UI components (RAGIndicator, ProgressBar, Chart, Table)
- Widget components (ExecutiveScorecard, VendorSpend, TransformationPrograms)
- Utility functions (formatters, calculations)
- Redux integration with mock stores

---

## Deployment Notes

### Production Build

1. **Backend**: Set `NODE_ENV=production` for combined Morgan logging and optimized error messages
2. **Frontend**: Run `npm run build` to generate optimized Next.js standalone output
3. **Database**: SQLite database is auto-initialized and seeded on first server start if empty

### Docker Deployment

The Docker Compose configuration handles:

- Multi-stage frontend build for minimal image size
- Backend health checks with 30-second intervals
- Service dependency management (frontend waits for healthy backend)
- SQLite data persistence via named Docker volume
- Automatic database seeding on container start

### Reverse Proxy

When deploying behind a reverse proxy (e.g., Nginx):

- Proxy `/api/*` requests to the backend service (port 3001)
- Serve the frontend application on the root path (port 3000)
- The Next.js `rewrites` in `next.config.mjs` handle API proxying in development

### Graceful Shutdown

The backend handles `SIGTERM` and `SIGINT` signals for graceful shutdown:

- Closes the HTTP server (stops accepting new connections)
- Closes the SQLite database connection
- Forces shutdown after 10-second timeout if connections don't drain

---

## License

Private