# Mini-lead-CRM

A lightweight CRM and lead management dashboard built with Next.js. This project includes lead listing, detailed lead views, modal forms for adding and editing leads, and a kanban-style board for tracking status.

## Features

- Lead listing with status badges and search/filter support
- Lead detail pages and inline editing flow
- Bulk actions and delete confirmation dialogs
- Kanban board UI for visual status progression
- Custom components and UI primitives for clean interface

## Local setup

```powershell
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Repo structure

- `src/app` – page routes and layout
- `src/components` – reusable UI components and lead views
- `src/hooks` – client hooks for data fetching and filtering
- `src/api/leads.ts` – mock lead API handlers
- `seed.json` – seed data used by the demo

## Notes

This repository is configured for GitHub deployment on the `main` branch.
