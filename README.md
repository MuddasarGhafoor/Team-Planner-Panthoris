# Team Planner

A small task planner with a **Personal** and a **Team** space, built as a frontend test for Panthoris.

## Features

**Spaces**
- Two spaces, Personal and Team, with a switch in the header. Each space is stored separately, so tasks never mix.

**Tasks**
- Add, edit, complete and delete tasks. Each task has a title, a due date and a status (To do, Doing, Done).
- Board view (three status columns, drag a card to change its status) and list view (status dropdown on each row). Phones open the list by default; the choice is remembered.
- Search by title, filter by status (list view) and sort by due date, newest or title.
- Due-date badges: overdue, due today, soon and later. Summary tiles show plan usage, doing, done and overdue.

**Roles (Team space)**
- A role selector to test each role:
  - **Owner**: can do everything.
  - **Member**: can add, edit and complete, but not delete.
  - **Guest**: can only view.
- Personal is always Owner. The fake API checks the same rules, so they hold even if the UI is bypassed.

**Free plan limit**
- At most 5 tasks per space. Trying to add a 6th opens an Upgrade message.

**Fake API**
- Every request waits about 1 second and fails 20% of the time.
- Loading skeletons, an error state with a Retry button, and an empty state (with "Add sample tasks" for quick testing).
- Status changes are optimistic: the card moves at once and moves back with a "Retry" toast if the request fails. Add, edit and delete wait for the API and show errors inside their dialog with "Try again".

**Saved**
- Tasks and preferences (space, role, view, sort, theme) are kept in `localStorage`, so they stay after a refresh. "Reset demo data" in the footer clears them.

**Design**
- Its own cool slate and indigo look, light and dark mode (follows the system until you pick one), and a layout that works on desktop and mobile.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack), React 19, TypeScript
- [Tailwind CSS v4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) on Base UI, [lucide](https://lucide.dev) icons
- [dnd-kit](https://dndkit.com) for drag and drop, [Motion](https://motion.dev) for small animations, [sonner](https://sonner.emilkowal.ski) for toasts, date-fns and react-day-picker for dates
- pnpm

## Getting started

Requires Node.js 20.9 or newer and pnpm (`corepack enable`).

```bash
pnpm install
pnpm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Other scripts: `pnpm build` (production build), `pnpm start` (serve the build), `pnpm lint`.

## Project structure

```
app/
  layout.tsx           Fonts, theme script, toaster
  page.tsx             Renders the planner
  globals.css          Theme tokens (light and dark)
components/
  planner/             The app: header, summary, toolbar, board, list, dialogs, states
  ui/                  shadcn/ui components
  logo.tsx, theme-toggle.tsx, theme-watcher.tsx, container.tsx
hooks/
  use-client-values.ts Today's date and phone-size checks
lib/
  fake-api.ts          The fake backend (delay, 20% failures, roles, limit, localStorage)
  task-store.ts        Client cache per space, optimistic updates
  permissions.ts       What each role can do
  preferences.ts       Saved UI preferences
  tasks.ts             Filtering, sorting, summary, sample tasks
  dates.ts             Date keys and due-date labels
  types.ts             Types and constants
```

## Deploy

The app is fully static and deploys to [Vercel](https://vercel.com) with the default Next.js settings: import the GitHub repository and click Deploy. No environment variables are needed.
