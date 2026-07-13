# Changelog

All notable changes to the CIO IT Executive Dashboard project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-12-01

### Added

#### Fullstack Architecture
- Express.js backend API server with RESTful endpoints on port 3001
- Next.js 15 frontend application with App Router on port 3000
- SQLite database via better-sqlite3 with WAL journal mode and foreign key enforcement
- Automated database schema initialization and seed data population on server start
- Docker Compose configuration for containerized deployment of both services
- Environment-based configuration with `.env` support for backend and frontend

#### Backend REST API Endpoints
- `GET /api/health` — Health check with uptime and timestamp
- `GET /api/scorecard` — Executive CIO Scorecard metrics with RAG status, trends, and variance
- `GET /api/financial` — IT Financial Overview with budget, actuals, forecast, variance, and run vs change spend
- `GET /api/licenses` — License Spend Split with vendor costs, percentages, and YoY change analysis
- `GET /api/vendors` — Vendor Spend with sortable, filterable vendor data, dependency risk, and category breakdown
- `GET /api/suppliers` — Supplier Spend with procurement category filtering and contract status
- `GET /api/suppliers/trends` — Supplier spend trend data with monthly breakdowns
- `GET /api/suppliers/savings` — Savings tracker with category-level savings analysis
- `GET /api/transformation/midterm` — Mid-Term Plan Progress with strategic goals and pillar breakdowns
- `GET /api/transformation/programs` — Top Transformation Programs with budget, milestone progress, and RAG status
- `GET /api/transformation/budget` — Transformation Progress Against Budget with burn rate and benefit realization
- `GET /api/manpower` — Manpower Cost with workforce type and location breakdowns

#### Backend Infrastructure
- Layered architecture with routes, services, and repositories
- Helmet.js for HTTP security headers
- CORS configuration with configurable origin
- Morgan request logging (dev/combined modes)
- Centralized error handling middleware with structured error responses
- Input validation and safe SQL query parameterization
- Graceful shutdown handling for SIGTERM and SIGINT signals
- Jest test suite with supertest for API endpoint testing

#### Database
- SQLite database with 10 tables: scorecard_metrics, financial_overview, license_spend, vendors, suppliers, supplier_trends, strategic_goals, transformation_programs, transformation_budget, manpower_costs
- Comprehensive seed data with realistic mock data across all tables
- Foreign key relationships between suppliers/supplier_trends and transformation_programs/transformation_budget

#### Frontend Dashboard Widgets
- **Executive CIO Scorecard** — Six key metrics displayed as MetricCards with RAG status indicators, trend arrows, target values, and variance information in a responsive 3-column grid
- **IT Financial Overview** — Total budget, actuals, forecast, and variance metric cards; grouped bar chart for budget vs actuals by category; donut chart for run vs change spend; sortable/filterable financial breakdown table
- **License Spend Split** — Donut chart for license costs by vendor; bar chart for YoY cost changes; metric cards for total cost, vendor count, and average YoY change; vendor breakdown table with direction indicators
- **Vendor Spend** — Top 10 vendor spend bar chart; spend by category donut chart; sortable/filterable vendor table with RAG dependency risk indicators; summary metrics with risk and contract status counts
- **Supplier Spend** — Supplier spend table with procurement category filtering; cumulative savings tracker; supplier spend trend line chart; spend by category donut chart; top savings contributors bar chart
- **Mid-Term Plan Progress** — Strategic goal cards with progress bars, RAG status, target milestones, and benefits realized; progress by strategic pillar; summary metrics with status breakdown
- **Top 3 Transformation Programs** — Program status cards with budget, actual spend, milestone progress bars, benefits realized, key risks, and RAG status indicators; burn rate visualization
- **Transformation Progress Against Budget** — Budget burn rate tracker; grouped bar chart for budget vs actuals vs forecast; program budget progress details with variance and benefit realization metrics
- **Manpower Cost** — Stacked bar chart by workforce type with location breakdown; location split donut chart; cost distribution and cost per head charts; sortable/filterable manpower breakdown table

#### Frontend Infrastructure
- Redux Toolkit state management with dedicated slices for each dashboard module (scorecard, financial, license, vendor, supplier, transformation, manpower)
- Async thunks for API data fetching with loading and error state management
- Centralized API client with fetch-based requests, timeout support, and structured error handling
- Canon India brand-compliant design system with CSS custom properties and design tokens
- ThemeProvider injecting Canon India design tokens into React context and CSS custom properties
- Responsive 12-column CSS Grid layout collapsing to 6 columns on tablet and 1 column on mobile
- DashboardLayout with sticky header, collapsible sidebar navigation, and mobile drawer
- ErrorBoundary components wrapping each widget to prevent cascading failures
- Custom hooks: useDashboardData (parallel data fetching), useMediaQuery (responsive breakpoints), useAccessibility (ARIA live regions, focus traps)

#### UI Component Library
- **Card** — Bordered container with optional header, RAG status accent border, and body content
- **Chart** — D3.js-powered SVG charts supporting bar, groupedBar, stackedBar, donut, and line types with screen reader data table fallback
- **ErrorMessage** — Error state display with icon, message text, and retry button
- **LoadingSpinner** — Circular spinning indicator with Canon India brand colors in sm/md/lg sizes
- **MetricCard** — KPI display card with value, label, trend indicator, RAG status badge, target, and variance
- **ProgressBar** — Horizontal progress bar with ARIA progressbar role, percentage label, and color variants
- **RAGIndicator** — Red/Amber/Green status badge with icon (✓/⚠/✕) and text label for accessibility
- **SectionHeader** — Section heading with optional subtitle and decorative icon
- **Table** — Accessible data table with sorting, filtering, keyboard navigation, and responsive horizontal scroll
- **Tracker** — Visual gauge for cumulative metrics with current vs target values and percentage achieved
- **LayoutGrid / GridItem** — Responsive CSS Grid with configurable column spans for desktop, tablet, and mobile

#### Canon India Brand Compliance
- Canon Red (#C4161C) primary brand color throughout the interface
- Brand-consistent typography using system font stack
- Canon India logo placeholder in header and loading states
- Consistent spacing, border radius, and shadow tokens aligned with brand guidelines
- Chart color palette starting with Canon Red

#### WCAG AA Accessibility
- RAG status indicators use icon + text + color (never color alone) for color-blind accessibility
- All charts include visually hidden data table fallbacks for screen readers
- ARIA roles, labels, and live regions throughout all interactive components
- Keyboard navigation support for tables (arrow keys, Home/End) and sidebar navigation
- Focus-visible outlines on all interactive elements
- Skip-to-content link in the header for keyboard users
- Screen reader announcements for data updates via ARIA live regions
- High contrast mode support via forced-colors media queries
- Reduced motion preference support via prefers-reduced-motion media queries
- Contrast ratio validation utilities ensuring WCAG AA compliance

#### Responsive Design
- Mobile breakpoint at 768px — single column layout, hamburger menu, compact spacing
- Tablet breakpoint at 1024px — two-column grid, slide-out sidebar drawer
- Desktop breakpoint at 1200px — full 12-column grid with persistent sidebar
- Wide breakpoint at 1440px — maximum content width with centered layout
- Responsive chart rendering with ResizeObserver-based container width detection
- Touch-friendly scrolling for tables and sidebar on mobile devices

#### Docker Support
- Multi-stage Dockerfile for frontend (deps → build → runner) with standalone Next.js output
- Backend Dockerfile with Alpine Node.js, health check, and automatic database seeding
- Docker Compose orchestration with service dependency management and health checks
- SQLite data persistence via named Docker volume

#### Developer Experience
- ESLint configuration for both backend (Node.js) and frontend (Next.js)
- Jest test configuration for backend API tests and frontend component tests
- Nodemon for backend hot-reload during development
- Next.js fast refresh for frontend development
- Comprehensive JSDoc documentation across all utility functions, hooks, and components
- Environment variable examples with `.env.example` files