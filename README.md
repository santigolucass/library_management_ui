# Library Management UI

React frontend for the Library Management API in `/Users/lucassantiago/workspace/library_management_workspace/library_management`.

## Stack
- Vite + React + TypeScript
- React Router
- TanStack Query
- Tailwind CSS (New Minimal Design System)
- Radix UI (Dialogs, Slots)
- Lucide React (Icons)
- Vitest + Testing Library

## Setup
1. Install dependencies:
```bash
npm install
```
2. Create env file:
```bash
cp .env.example .env
```
3. Ensure API is running at `http://localhost:3000/api/v1` (or update `VITE_API_BASE_URL` in `.env`).
4. Start UI:
```bash
npm run dev
```

## Useful Commands
- Run tests: `npm run test:run`
- Open Cypress (interactive): `npm run test:e2e`
- Run Cypress headless: `npm run test:e2e:run`
- Run linter: `npm run lint`
- Build production bundle: `npm run build`

## Cypress Guide

### What it tests
- End-to-end flows for auth, routing, books, borrowings, and dashboard.
- API interactions are mocked with `cy.intercept(...)` in each spec.

### Run Cypress in interactive mode (browser)
```bash
npm run test:e2e
```
This starts Vite on `http://127.0.0.1:4173` and opens Cypress UI.

### Run Cypress headless (CI/local check)
```bash
npm run test:e2e:run
```

### Run a single spec
```bash
npx cypress run --spec cypress/e2e/auth.cy.ts
```
If you need the app server automatically, run:
```bash
npx start-server-and-test "vite --host 127.0.0.1 --port 4173 --strictPort" http://127.0.0.1:4173 "cypress run --spec cypress/e2e/auth.cy.ts"
```

### Test structure
- Specs: `cypress/e2e/*.cy.ts`
- Shared commands: `cypress/support/commands.ts`
- Shared test fixtures/data: `cypress/support/testData.ts`

## MVP Screens
- `/login` and `/register`
- `/books`
  - Search books (`q`)
  - Librarian: create, update, delete
  - Member: borrow book
- `/borrowings`
  - Member: own borrowings
  - Librarian: all borrowings + mark returned
- `/dashboard`
  - Librarian: totals, due today, overdue members
  - Member: active + overdue borrowings

## API Contract Mapping
- Auth: `POST /auth/register`, `POST /auth/login`, `DELETE /auth/logout`
- Books: `GET /books`, `POST /books`, `PATCH /books/{id}`, `DELETE /books/{id}`
- Borrowings: `GET /borrowings`, `POST /borrowings/borrow`, `POST /borrowings/{id}/return`
- Dashboards: `GET /dashboard/librarian`, `GET /dashboard/member`

## Notes
- Auth session is stored in localStorage.
- API errors are normalized for consistent UI messages (`{ error }`, `{ errors }`).
- On `401`, session is cleared and user is redirected to login.
