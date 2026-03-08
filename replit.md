# PharmaReg - DRAP Regulatory Data Management

## Overview
A professional SaaS application for managing pharmaceutical regulatory data focused on Pakistan's Drug Regulatory Authority (DRAP). Tracks products, documents, applications, renewals, licenses, and company profiles through their regulatory lifecycle.

## Tech Stack
- **Frontend**: React + Vite + TanStack Query + Wouter + Tailwind CSS + shadcn/ui
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Language**: TypeScript

## Project Structure
- `client/src/pages/` - All page components (dashboard, company, products, documents, applications, renewals, licenses, activity)
- `client/src/components/` - Shared components (app-sidebar, theme-provider, theme-toggle, ui/)
- `server/` - Express server with routes, storage layer, seed data
- `shared/schema.ts` - Drizzle schema definitions and Zod validators

## Key Modules
1. **Dashboard** - Overview stats, recent applications, urgent renewals
2. **Company Profile** - DRAP registration, divisions, establishment type
3. **Products** - Product master with full regulatory lifecycle fields
4. **Documents** - Dossier management with document types, versions, DRAP references
5. **Applications** - Submission tracking with stage workflow (draft → approved)
6. **Renewals & Expiry** - Expiry tracking with 30/90/180 day alerts
7. **Licenses** - Establishment, manufacturing, import/export license management
8. **Activity Log** - Audit trail of all system actions

## API Routes
All routes prefixed with `/api/`:
- Companies: GET/POST `/companies`, PATCH `/companies/:id`
- Products: GET/POST `/products`, PATCH `/products/:id`
- Documents: GET/POST `/documents`
- Applications: GET/POST `/applications`, PATCH `/applications/:id`
- Renewals: GET/POST `/renewals`
- Licenses: GET/POST `/licenses`, PATCH `/licenses/:id`
- Activity Logs: GET `/activity-logs`

## Database
PostgreSQL with tables: users, companies, products, documents, applications, renewals, licenses, activity_logs. Schema push via `npx drizzle-kit push`.

## Running
`npm run dev` starts both frontend (Vite) and backend (Express) on port 5000.
