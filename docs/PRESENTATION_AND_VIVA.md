# 5-Minute Presentation Outline & Viva Preparation

## Part A: Five-Minute Live Demo & Presentation Outline

1. **0:00 – 0:45 | Problem & Simplification Strategy**
   - Show that `HMS` (original 4-portal MongoDB web app) is untouched alongside `HMS_Simplified_Software`.
   - Explain why we used **Electron + Next.js + local SQLite (`node:sqlite`)** for offline desktop execution on Apple Silicon M1.
2. **0:45 – 1:30 | Live Desktop Launch & Admin Login (Module 1)**
   - Run `npm run desktop` (or show the running Electron window).
   - Log in with `admin@hospital.com` / `123456`, then show the Dashboard metrics.
3. **1:30 – 3:15 | Live CRUD Across Modules 2–5**
   - **Patients:** Add a new patient, search by name/code, edit phone/age.
   - **Doctors:** Show 10 departments and doctor search.
   - **Appointments:** Book an appointment for the new patient → point out the Dashboard activity log and auto-generated bill (**Observer pattern**).
   - **Billing:** Generate/inspect a bill, show auto-calculated total fee, and toggle **Unpaid → Paid**.
   - Close and reopen the app (or refresh after restart) to show **SQLite persistence**.
4. **3:15 – 4:15 | Design Patterns & Architecture**
   - Briefly show `src/lib/db.ts` (**Singleton**), `src/patterns/RecordFactory.ts` (**Factory**), and `src/patterns/AppointmentObserver.ts` (**Observer**).
5. **4:15 – 5:00 | Testing, OpenAPI & CI/CD**
   - Show `npm run test:coverage` output (19 tests, 87.17% statements), Selenium GUI test (`npm run test:gui`), Swagger UI (`/swagger.html`), and `.github/workflows/ci.yml`.

---

## Part B: Important Viva Questions & Simple Answers

1. **Q: Why did you keep Next.js and wrap it with Electron instead of rewriting everything in Python or Java?**
   - *Answer:* The requirement was to modify and reuse our existing Next.js/React/Tailwind project rather than rebuilding from scratch. Electron lets our existing frontend run in its own native desktop window locally with minimal changes.
2. **Q: Why did you switch from MongoDB to SQLite?**
   - *Answer:* MongoDB requires running an external database server or cloud connection. SQLite stores all tables inside a single local file (`database/hms.db`) using Node's built-in `node:sqlite`, so the desktop app works offline with zero setup.
3. **Q: Explain your three design patterns and where they are in the code.**
   - *Answer:*
     - **Singleton (`src/lib/db.ts`):** `DatabaseConnection.getInstance()` ensures only one SQLite connection exists.
     - **Factory (`src/patterns/RecordFactory.ts`):** `RecordFactory.createRecord()` validates and builds standardized `admin`, `patient`, and `doctor` records.
     - **Observer (`src/patterns/AppointmentObserver.ts`):** `AppointmentEventBus` notifies `NotificationLogObserver` and `AutoBillingObserver` whenever an appointment is booked, updated, or cancelled.
4. **Q: How does your authentication work without NextAuth?**
   - *Answer:* `POST /api/auth` checks the admin email in SQLite and compares the password hash with `bcryptjs`. If valid, `src/lib/auth.ts` signs an HMAC-SHA256 token stored in an `HttpOnly` cookie (`hms_admin_session`), checked by `PageShell` and API routes.
5. **Q: How did you apply TDD (Red-Green-Refactor)?**
   - *Answer:* We first wrote failing tests in `tests/unit/tdd-validators.test.ts` (Red), then implemented `isValidPhone`, `isValidAppointmentDate`, and `summarizeBills` to make them pass (Green), and finally refactored `BillingManager.tsx` to reuse `summarizeBills`.
6. **Q: What is the difference between your unit tests and mock tests?**
   - *Answer:* Normal unit tests test pure functions (`calculateTotalFee`, `RecordFactory`, tokens) or an in-memory DB. Mock tests (`tests/unit/api-mocks.test.ts`) use `vi.mock('@/lib/db')` to fake database queries so API routes are tested in isolation without touching disk files.
7. **Q: Why did you use Selenium for a desktop app?**
   - *Answer:* Because Electron renders our Next.js web UI inside Chromium, Selenium WebDriver can test the exact same HTML/DOM flows (`Login → Dashboard → Add Patient → Modules → Logout`) in headless Chrome. Selenium even caught a real `node:sqlite` Server Component serialization bug during testing.
8. **Q: How does GitHub Actions CI help this project?**
   - *Answer:* Every time code is pushed or a Pull Request is opened against `main`, `.github/workflows/ci.yml` automatically installs dependencies and runs `npm run lint`, `npm run test:coverage`, and `npm run build` so broken code cannot be merged unnoticed.
