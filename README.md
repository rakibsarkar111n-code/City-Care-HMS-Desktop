# City Care Hospital — Simplified Desktop HMS

A beginner-friendly, locally runnable **Desktop Hospital Management Software** built by simplifying an existing full-scale Next.js + MongoDB HMS web application into a clean 5-module desktop app powered by **Electron**, **Next.js (App Router + Tailwind CSS)**, and **SQLite (`node:sqlite`)**.

**GitHub Repository:** [City Care HMS Desktop](https://github.com/rakibsarkar111n-code/City-Care-HMS-Desktop)

> **Note:** This is a simplified desktop version of the Hospital Management System, developed as a separate project. The original HMS project remains unchanged.
## Prerequisites

- Node.js 24 or later
- npm 11 or later

The project was tested with Node.js v24.16.0 and npm v11.13.0 on macOS (Apple Silicon M1).
---

## Core Modules (5 Modules)

1. **Admin Login (`/login`)** — Cookie-based authentication with `bcryptjs` password verification and logout.
2. **Patient Management (`/patients`)** — Add, view, search, edit, and delete patients (`PAT-xxxx`).
3. **Doctor Management (`/doctors`)** — Add, view, search, edit, and delete doctors (`DOC-xxxx`) across 10 hospital departments.
4. **Appointment Management (`/appointments`)** — Book, view, filter, update, and cancel appointments (`APT-xxxx`).
5. **Billing Management (`/billing`)** — Generate bills (`BILL-xxxx`), auto-calculate total fee (`consultation + service - discount`), mark bills Paid/Unpaid, and view billing history.

---

## Tech Stack

- **Desktop Shell:** Electron `^35.0.0` (`electron/main.js`)
- **UI & API:** Next.js `16.3.6`, React `19.2.8`, TypeScript `5`, Tailwind CSS v4, `lucide-react`
- **Database:** Local SQLite (`database/hms.db` via Node's built-in `node:sqlite`)
- **Security:** `bcryptjs` + HMAC-SHA256 HTTP-only session cookie (`src/lib/auth.ts`)
- **Testing:** Vitest (`vitest`, `@vitest/coverage-v8`), Selenium WebDriver (`selenium-webdriver`)
- **API Docs:** OpenAPI 3.0.3 (`docs/openapi.yaml` & `http://127.0.0.1:3000/swagger.html`)
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`)

---

## Quick Start (macOS Apple Silicon M1)

### 1. Install dependencies
```bash
npm install
```

### 2. Reset & seed demo database (optional)
```bash
npm run db:reset
```
Default seeded login:
- **Email:** `admin@hospital.com`
- **Password:** `123456`

### 3. Launch as a Desktop Application (Recommended for Demo)
```bash
npm run desktop
```
*(Builds the Next.js production app and opens it inside a dedicated Electron window on `http://127.0.0.1:3456`.)*

### 4. Run in Browser Dev Mode (to view Swagger UI too)
```bash
npm run dev
```
- App: `http://localhost:3000`
- Swagger UI: `http://localhost:3000/swagger.html`

---

## Testing & Quality Commands

```bash
npm run lint           # Run ESLint
npm test               # Run Vitest unit & mock tests
npm run test:coverage  # Run Vitest with v8 coverage report
npm run test:gui       # Run Selenium WebDriver GUI test (requires npm run build first)
npm run build          # Verify TypeScript + Next.js production build
```

---

## Project Structure

```text
HMS_Simplified_Software/
├── .github/workflows/ci.yml       # GitHub Actions CI pipeline
├── database/hms.db                # Persistent SQLite database (auto-created)
├── docs/                          # SDLC report, OpenAPI spec, Git guide, essay, viva Q&A
├── electron/main.js               # Electron desktop window launcher
├── public/                        # Swagger UI HTML & OpenAPI YAML
├── scripts/seed.mjs               # Reset & seed sample hospital records
├── src/
│   ├── app/                       # 6 pages (/login, /dashboard, /patients, /doctors, /appointments, /billing) + API routes
│   ├── components/                # Navbar, LogoutButton, PageShell, and module managers
│   ├── lib/                       # db.ts (Singleton), auth.ts, billing.ts, validators.ts
│   └── patterns/                  # RecordFactory.ts (Factory), AppointmentObserver.ts (Observer)
└── tests/
    ├── unit/                      # TDD, pattern, auth/billing, and mocked API tests
    └── gui/                       # Selenium WebDriver end-to-end GUI test
```
