# Software Engineering Sessional — Project Report

**Project Title:** City Care Hospital — Simplified Desktop Hospital Management Software  
**Source Baseline:** Transformed and simplified from `/Users/rakibsarkar11/Desktop/HMS`  
**Target Platform:** macOS (Apple Silicon M1) Desktop Application (Electron + Next.js + SQLite)

---

## 1. Project Overview & Scope

### 1.1 Background
The original `HMS` project was a multi-portal web application (Admin, Doctor, Employee, and Patient portals) backed by MongoDB (`mongoose`), NextAuth, SSLCommerz online payments, Nodemailer emails, Cloudinary uploads, and PDF generation across 16 database models. For this Software Engineering Sessional assignment, the codebase was refactored into a focused, single-admin desktop application inside `HMS_Simplified_Software`, reusing the existing City Care Hospital design system, Next.js App Router, Tailwind CSS, `lucide-react`, and `bcryptjs`.

### 1.2 Project Scope
- **In Scope (5 Core Modules):**
  1. Admin Login & Logout
  2. Patient Management (Add, View, Edit, Delete, Search)
  3. Doctor Management (Add, View, Edit, Delete, Search)
  4. Appointment Management (Book, View, Update, Cancel)
  5. Billing Management (Generate Bill, Calculate Total Fee, Paid/Unpaid Status, Billing History)
- **Out of Scope (Removed Complexity):**
  - Doctor/Employee/Patient self-service portals, Pharmacy/Medicine shop, Diagnostic Lab test catalog/reports, SSLCommerz online payment gateway, Email OTP/Password Reset, Staff attendance & reviews, PDF generation, and external MongoDB hosting.

---

## 2. Requirements Engineering

### 2.1 Functional Requirements
- **FR-1 (Admin Authentication):**
  - **FR-1.1:** The system shall authenticate an admin using email and `bcryptjs`-verified password (`POST /api/auth`).
  - **FR-1.2:** The system shall redirect unauthenticated requests for protected pages to `/login` and return `401` on unauthorized API requests.
  - **FR-1.3:** The system shall allow the admin to log out and clear the session cookie (`DELETE /api/auth`).
- **FR-2 (Patient Management):**
  - **FR-2.1:** The system shall allow adding a patient with auto-generated code (`PAT-xxxx`), name, age, gender, phone, and address.
  - **FR-2.2:** The system shall display all patients and filter them by name, patient code, or phone.
  - **FR-2.3:** The system shall allow editing and deleting existing patient records.
- **FR-3 (Doctor Management):**
  - **FR-3.1:** The system shall allow adding a doctor with auto-generated code (`DOC-xxxx`), name, department, phone, and consultation fee.
  - **FR-3.2:** The system shall display all doctors and search by name, department, code, or phone.
  - **FR-3.3:** The system shall allow updating doctor details and deleting doctor records.
- **FR-4 (Appointment Management):**
  - **FR-4.1:** The system shall allow booking an appointment (`APT-xxxx`) by selecting an existing patient, doctor, date, time slot, and reason.
  - **FR-4.2:** The system shall display appointments with status filtering (`All`, `Booked`, `Completed`, `Cancelled`).
  - **FR-4.3:** The system shall allow updating an appointment's doctor, date, time slot, reason, or status, and cancelling an appointment.
- **FR-5 (Billing Management):**
  - **FR-5.1:** The system shall allow generating a bill (`BILL-xxxx`) for a patient, optionally linked to an appointment.
  - **FR-5.2:** The system shall calculate `total_fee = max(0, consultation_fee + service_fee - discount)`.
  - **FR-5.3:** The system shall allow toggling a bill between `Paid` and `Unpaid` and searching billing history.

### 2.2 Non-Functional Requirements
- **NFR-1 (Usability):** Clean, consistent single-window desktop GUI with uniform navigation (`Navbar.tsx`) and immediate validation feedback.
- **NFR-2 (Persistence & Reliability):** All records must persist locally in SQLite (`database/hms.db`) across application restarts with foreign-key enforcement (`PRAGMA foreign_keys = ON`).
- **NFR-3 (Security):** Passwords must be salted and hashed with `bcryptjs`; session cookies must be `HttpOnly` and HMAC-SHA256 signed (`src/lib/auth.ts`); SQL queries must use parameterized placeholders (`?`).
- **NFR-4 (Portability & Offline Operation):** Runs offline on macOS Apple Silicon (M1) with zero external database server or cloud hosting.
- **NFR-5 (Maintainability):** Modular file structure separating UI (`src/components`), API routes (`src/app/api`), business helpers (`src/lib`), and design patterns (`src/patterns`).

### 2.3 User Stories
1. *As an Admin*, I want to log in securely so that only authorized staff can access hospital records.
2. *As an Admin*, I want to add, search, edit, and delete patients so that patient contact details stay accurate.
3. *As an Admin*, I want to manage doctors and their consultation fees by department so appointments and bills use accurate rates.
4. *As an Admin*, I want to book, update, and cancel appointments so clinic schedules stay organized.
5. *As an Admin*, I want bills to be calculated automatically and marked Paid or Unpaid so I can track hospital revenue accurately.

### 2.4 Core Use Cases
- **UC-01 Admin Login:** Actor: Admin → Opens app → Enters email & password → System validates against `admins` table → Redirects to `/dashboard`.
- **UC-02 Manage Patient / Doctor:** Actor: Admin → Opens `/patients` or `/doctors` → Searches, adds, edits, or deletes a record → System validates via `RecordFactory` and saves to SQLite.
- **UC-03 Book & Update Appointment:** Actor: Admin → Opens `/appointments` → Selects patient, doctor, date, slot → Saves appointment → `AppointmentEventBus` logs notification and `AutoBillingObserver` creates an `Unpaid` consultation bill.
- **UC-04 Generate & Clear Bill:** Actor: Admin → Opens `/billing` → Selects appointment/patient and fees → System computes total → Admin clicks `Mark Paid` → Status updates to `Paid` with timestamp.

---

## 3. Process Model: Incremental Model

We followed the **Incremental Model**, delivering the system in 8 verifiable increments (Phases 1–8):
1. Inspection & simplification plan
2. Electron desktop wrapper & lean dependencies
3. UI simplification into 5 modules
4. Persistent SQLite database & CRUD verification
5. Design patterns integration
6. TDD, unit, mock, and Selenium GUI testing
7. Git workflow, OpenAPI/Swagger, and GitHub Actions CI
8. Complete SDLC documentation

**Why Incremental Model Is Suitable:**
- Because we transformed an existing complex codebase (`HMS`) rather than starting from scratch, working increment by increment allowed us to build, lint, and test after every architectural change (e.g., verifying Electron launch before building UI, verifying SQLite persistence before adding design patterns, and verifying tests before CI setup).
- Risk of breaking existing UI or losing functionality is minimized because each module is verified in working order before moving to the next increment.

---

## 4. UI Prototypes (Low-Fidelity Wireframes)

### 4.1 Admin Login (`/login`)
```text
+--------------------------------------------------+
|         [Hospital Icon] City Care Hospital       |
|               Admin Desktop Portal               |
|  Admin Email: [ admin@hospital.com           ]   |
|  Password:    [ ••••••                       ]   |
|  [             Login as Admin                ]   |
+--------------------------------------------------+
```

### 4.2 Patient & Doctor Management (`/patients`, `/doctors`)
```text
+-----------------------------------------------------------------------+
| City Care | Dashboard | Patients | Doctors | Appointments | Billing   |
+-----------------------------------------------------------------------+
| Patient Management         [ Search name, ID, phone... ] [+ Add]      |
|-----------------------------------------------------------------------|
| ID       | Name         | Age/Gender | Phone       | Actions          |
| PAT-0001 | Rahim Uddin  | 34 / Male  | 01811000001 | [Edit] [Delete]  |
+-----------------------------------------------------------------------+
```

### 4.3 Appointment Management (`/appointments`)
```text
+-----------------------------------------------------------------------+
| Appointment Management          [Filter: All v] [+ Book Appointment]  |
|-----------------------------------------------------------------------|
| Code     | Patient     | Doctor          | Date & Slot      | Status  |
| APT-0001 | Rahim Uddin | Dr. Ayesha      | 2026-12-04 10 AM | Booked  |
|                                          [Update] [Cancel]            |
+-----------------------------------------------------------------------+
```

### 4.4 Billing Management (`/billing`)
```text
+-----------------------------------------------------------------------+
| Billing Management   [Search...] [Paid: ৳0] [Unpaid: ৳1000] [+ Bill]  |
|-----------------------------------------------------------------------|
| Bill Code | Patient     | Breakdown             | Total | Status      |
| BILL-0001 | Rahim Uddin | 800 + 200 - 0         | ৳1000 | [Mark Paid] |
+-----------------------------------------------------------------------+
```

---

## 5. UML Class Diagram & Design Patterns

```mermaid
classDiagram
    class DatabaseConnection {
        -instance: DatabaseConnection
        -connection: DatabaseSync
        -dbPath: string
        -DatabaseConnection(targetPath)
        +getInstance() DatabaseConnection
        +getConnection() DatabaseSync
        +close() void
    }

    class RecordFactory {
        +createRecord(role, code, data)$ HospitalRecord
    }

    class AppointmentEventBus {
        -observers: AppointmentObserver[]
        +subscribe(observer) void
        +unsubscribe(observer) void
        +notify(event, db) void
    }

    class AppointmentObserver {
        <<interface>>
        +update(event, db) void
    }

    class NotificationLogObserver {
        -logs: string[]
        +update(event) void
        +getLogs() string[]
    }

    class AutoBillingObserver {
        +update(event, db) void
    }

    AppointmentEventBus --> AppointmentObserver : notifies
    NotificationLogObserver ..|> AppointmentObserver
    AutoBillingObserver ..|> AppointmentObserver
```

### Design Patterns Summary

| Pattern | Category | Purpose & Location | Rejected Alternative & Reason |
| :--- | :--- | :--- | :--- |
| **Singleton** (`DatabaseConnection`) | Creational | Ensures one SQLite connection is shared across all API routes (`src/lib/db.ts`). | **Opening a new `DatabaseSync` per request:** Rejected because repeated file opens cause unnecessary I/O overhead and potential SQLite lock contention. |
| **Factory** (`RecordFactory`) | Creational | Centralizes creation and validation of Admin, Patient, and Doctor records with role-specific code prefixes (`src/patterns/RecordFactory.ts`). | **Inline object construction in every API route:** Rejected because validation and default formatting would be duplicated across routes and seed scripts. |
| **Observer** (`AppointmentEventBus`) | Behavioral | Decouples appointment booking/updating/cancelling from side effects like activity logging and automatic bill creation (`src/patterns/AppointmentObserver.ts`). | **Hardcoding log and billing inserts directly inside `/api/appointments`:** Rejected because it tightly couples appointment scheduling to billing and logging logic. |

---

## 6. Database Design (SQLite)

Stored persistently in `database/hms.db` with `PRAGMA foreign_keys = ON`:

- **`admins`**: `id` (PK), `admin_code` (UNIQUE), `name`, `email` (UNIQUE), `password_hash`, `created_at`
- **`patients`**: `id` (PK), `patient_code` (UNIQUE), `name`, `age`, `gender`, `phone`, `address`, `created_at`
- **`doctors`**: `id` (PK), `doctor_code` (UNIQUE), `name`, `department`, `phone`, `consultation_fee`, `created_at`
- **`appointments`**: `id` (PK), `appointment_code` (UNIQUE), `patient_id` (FK → `patients.id` ON DELETE CASCADE), `doctor_id` (FK → `doctors.id` ON DELETE CASCADE), `appointment_date`, `time_slot`, `reason`, `status`, `created_at`
- **`bills`**: `id` (PK), `bill_code` (UNIQUE), `patient_id` (FK → `patients.id` ON DELETE CASCADE), `appointment_id` (FK → `appointments.id` ON DELETE SET NULL), `consultation_fee`, `service_fee`, `discount`, `total_fee`, `status`, `created_at`, `paid_at`

---

## 7. Testing, Mocks, Selenium & Coverage

### 7.1 Test-Driven Development (Red-Green-Refactor)
- **Red:** Wrote `tests/unit/tdd-validators.test.ts` before `src/lib/validators.ts` or `summarizeBills` existed; running `vitest` failed as expected (`Cannot find module '@/lib/validators'`).
- **Green:** Implemented `isValidPhone`, `isValidAppointmentDate` (`src/lib/validators.ts`), and `summarizeBills` (`src/lib/billing.ts`); all 3 TDD tests passed.
- **Refactor:** Updated `src/components/BillingManager.tsx` to call `summarizeBills(filtered)` instead of duplicating `.filter().reduce()` loops.

### 7.2 Mock Testing
- `tests/unit/api-mocks.test.ts` uses `vi.mock('@/lib/db')` and `vi.mock('@/lib/auth')` to substitute fake `prepare().all/get/run` methods so every API route (`/api/auth`, `/api/patients`, `/api/doctors`, `/api/appointments`, `/api/bills`, `/api/ping`) runs cleanly in isolation without touching disk SQLite.
- `tests/unit/patterns.test.ts` also mocks `db.prepare` to verify `AutoBillingObserver` inserts the expected bill SQL parameters.

### 7.3 GUI Testing (Selenium WebDriver)
- Because Electron hosts our Next.js web interface inside a Chromium `BrowserWindow`, **Selenium WebDriver** (`tests/gui/hms.selenium.test.mjs`) runs against the exact same Next.js UI served locally on `http://127.0.0.1:3458` using headless Google Chrome.
- Verified flows: Admin Login → Dashboard redirect → Add Patient (`Selenium Test Patient`) & verify row → Doctors, Appointments, and Billing pages render → Logout redirect to `/login`.
- *Real defect caught:* Selenium detected a Server Component serialization error caused by `node:sqlite` returning null-prototype row objects, which was resolved by spreading rows into plain objects (`{ ...row }`).

### 7.4 Coverage Summary (`npm run test:coverage`)
- **Test Suites:** 4 passed (`tdd-validators.test.ts`, `auth-billing.test.ts`, `patterns.test.ts`, `api-mocks.test.ts`)
- **Total Unit/Mock Tests:** **19 passed (19)**
- **Coverage (v8):** **87.17%** Statements | **48.36%** Branches | **92.00%** Functions | **87.17%** Lines
  - `src/lib/`: 92.00% statements, 90.00% functions
  - `src/patterns/`: 92.74% statements, 90.00% functions

---

## 8. Git/GitHub Workflow, CI/CD & Self-Learned Tool

### 8.1 Git & GitHub Workflow
- Local repository initialized on `main` (commit `6ee66b4`).
- Full instructions for genuine GitHub repository creation, feature branches, accepted PR, rejected/revised PR, and merge conflict resolution are documented in [GIT_GITHUB_WORKFLOW.md](file:///Users/rakibsarkar11/Desktop/HMS_Simplified_Software/docs/GIT_GITHUB_WORKFLOW.md).

### 8.2 CI/CD (GitHub Actions)
- [.github/workflows/ci.yml](file:///Users/rakibsarkar11/Desktop/HMS_Simplified_Software/.github/workflows/ci.yml) triggers automatically on `push` and `pull_request` to `main`, installing dependencies with `npm ci` (`ELECTRON_SKIP_BINARY_DOWNLOAD=1`) and running `npm run lint`, `npm run test:coverage`, and `npm run build`.

### 8.3 New Self-Learned Tool: OpenAPI 3.0 & Swagger UI
- **Why Selected:** Although the app runs inside Electron, its backend uses clean REST endpoints (`/api/patients`, `/api/doctors`, `/api/appointments`, `/api/bills`, `/api/auth`). OpenAPI/Swagger provides standard, interactive API documentation.
- **How Learned:** Studied OpenAPI 3.0.3 YAML structure (`paths`, `parameters`, `requestBody`, `components.schemas`) and Swagger UI bundle integration.
- **How Applied:** Authored [openapi.yaml](file:///Users/rakibsarkar11/Desktop/HMS_Simplified_Software/docs/openapi.yaml) covering every endpoint and served interactive Swagger documentation at [public/swagger.html](file:///Users/rakibsarkar11/Desktop/HMS_Simplified_Software/public/swagger.html) (`http://localhost:3000/swagger.html`).
