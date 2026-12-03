# Learning Log — Software Engineering Sessional

**Project:** City Care Hospital — Simplified Desktop HMS  
**Student Name:** _[Your Name]_  
**Student ID:** _[Your ID]_  

| Phase / Date | Activity Completed | Key Concepts / Tools Learned | Challenges Faced & How Resolved | Verification / Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1** | Analyzed original `HMS` codebase and planned simplification | Reverse engineering existing Next.js/MongoDB architecture; Incremental scope reduction | Original project had 4 portals & 16 models; mapped exact files to keep vs remove | Phase 1 plan approved |
| **Phase 2** | Created `HMS_Simplified_Software` and Electron desktop wrapper | Electron `BrowserWindow`, child process management (`ELECTRON_RUN_AS_NODE=1`) | Electron postinstall zip extraction & parent `ELECTRON_RUN_AS_NODE` env variable | `electron . --smoke-test` loaded `/login` |
| **Phase 3** | Simplified UI to 5 modules & removed unused dependencies | App Router Server vs Client Components, HMAC-signed HTTP-only cookies | Replacing NextAuth & Mongoose cleanly without losing City Care styling | `npm run build` & `npm run lint` passed |
| **Phase 4** | Configured local SQLite (`node:sqlite`) & verified persistence | Embedded SQLite schema, foreign keys (`CASCADE`), seed scripts | Preventing duplicate connections across Next.js reloads using `globalThis` | CRUD & server-restart persistence check passed |
| **Phase 5** | Implemented Singleton, Factory, and Observer patterns | Creational vs Behavioral GoF patterns (`DatabaseConnection`, `RecordFactory`, `AppointmentEventBus`) | TypeScript private instance access in `closeDb()` fixed with `closeInstance()` | Pattern tests & end-to-end API checks passed |
| **Phase 6** | Applied TDD, unit/mock tests, v8 coverage & Selenium GUI test | Vitest `vi.mock`, Red-Green-Refactor, Selenium WebDriver headless Chrome | Selenium caught `node:sqlite` null-prototype object serialization error in Server Components | 19/19 unit tests (87.17% stmts) & 4/4 GUI tests passed |
| **Phase 7** | Configured GitHub Actions CI, OpenAPI/Swagger, and Git repo | GitHub Actions YAML, OpenAPI 3.0.3 (`openapi.yaml`), Swagger UI | Skipping Electron binary download in Linux CI (`ELECTRON_SKIP_BINARY_DOWNLOAD=1`) | `ci.yml`, `openapi.yaml`, commit `6ee66b4` |
| **Phase 8** | Completed SDLC report, UML diagrams, essay, and viva prep | Technical documentation, Mermaid UML diagrams, reflection | Ensuring every documented feature matches actual verified code | All docs reviewed & verified |
