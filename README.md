# DevConnect — Full-Stack Developer Collaboration Platform

DevConnect is a full-stack web application where software developers showcase their profiles, discover collaborators by tech stack, post and manage project builds, coordinate milestones, apply to join teams, and chat in real time.

> **Navigation Guides**
> - Frontend guide (every file explained): [client/README.md](client/README.md)
> - Backend guide (every file explained): [server/README.md](server/README.md)
> - Improvements checklist: [IMPROVEMENTS.md](IMPROVEMENTS.md)

---

## Tech Stack

- **Frontend (`client/`):** React 19, Vite 8, React Router DOM 7, Tailwind CSS 4, Lucide React, Axios, Socket.io Client
- **Backend (`server/`):** Node.js (ESM), Express 4, MongoDB + Mongoose 8, JWT, bcryptjs, Socket.io 4

---

## Features Implemented

### Design, Performance & UX
- **Dark Obsidian UI & Typography:** Custom palette (`#07080B` / `#0E1016`) with `Space Grotesk`, `Inter`, and `JetBrains Mono`, subtle grid/dot backgrounds, hairline borders, and a custom DevConnect terminal favicon.
- **Shimmer Skeleton Framing:** Dedicated loading skeletons (`ProjectCardSkeleton`, `DeveloperCardSkeleton`, `DashboardSkeleton`, `ProjectDetailsSkeleton`, `ProfileSkeleton`, `MessagesSkeleton`) across every data view.
- **Subtle Animations:** GPU-friendly CSS transitions (`fadeUp`, modal/drawer entrances, message pop-in, animated progress bars, scroll reveals) with full `prefers-reduced-motion` support.
- **Route Code-Splitting:** Every page is lazy-loaded via `React.lazy()` + `<Suspense>` with skeleton fallbacks.
- **Styled `ConfirmModal`:** Replaces all native `window.confirm()` dialogs for destructive actions.
- **Command Palette (`Ctrl+K` / `Cmd+K`):** Quick-jump modal to navigate directly to any page, project, or developer.
- **Dynamic Document Titles & 404 Page:** Per-route tab titles and a branded `NotFound` page for invalid routes.
- **Notifications Dropdown:** Interactive bell menu in the topbar surfacing pending join requests, application decisions, and unread messages.
- **Error Boundary & Toast System:** Top-level crash recovery UI and non-blocking success/error/info notifications.

### Projects & Collaboration
- **Live Public Landing Page:** Real MongoDB platform stats (`GET /api/stats`) and latest projects feed directly from the API (zero mock data).
- **Explore Projects (`/projects`):** Debounced search (`/` shortcut), status tabs (`All`, `Open`, `In Progress`, `Completed`, `Saved`), stack filter pills, sorting (*Newest*, *Best Match*, *Most Open Spots*), and **New Project** creation modal.
- **Smart Skill Matching:** Live compatibility badges (`X/Y match` on projects, `X shared` on developers) comparing your profile skills with every project/developer.
- **Project Bookmarks:** Toggle save/bookmark on cards and detail pages, persisted in MongoDB (`User.savedProjects`).
- **Project Details (`/projects/:projectId`):**
  - Problem statement, team capacity progress bar, GitHub repo link, clickable skill tags, and **Share Link** button.
  - **Edit Project** modal (`PUT /api/projects/:id`) and **Delete Project** (owner only).
  - **Team Roster Management:** Owners can remove members; non-owner members can leave the team (`DELETE /api/projects/:id/members/:memberId`).
  - **Project Milestones Board:** Team-only task tracker with `To Do` → `In Progress` → `Done` status cycling and CRUD persistence.
- **Dashboard (`/dashboard`):** Welcome header, KPI strip, `My Projects`, and tabbed **Incoming** (Accept/Decline) + **My Applications** (pending/accepted/rejected history + **Withdraw**).

### Developers & Profiles
- **Developer Directory (`/developers`):** Search by name/role/skill, **Available only** toggle, clickable skill filters, sorting (*Best Match*, *Available First*, *Most Projects*, *Newest*), and live **Online** dots.
- **Profile Page (`/profile/me` & `/profile/:userId`):** Overlapping monogram avatar, availability badge, social links, clickable Skills Matrix, Projects Showcase, **Share Profile** button, and validated **Edit Profile** modal.

### Hybrid Real-Time Messaging (`/messages`)
- **Free-Text Chat:** Persistent MongoDB messages delivered live via Socket.io.
- **30 Predefined Quick Prompts:** Collapsible tray with **25 shared prompts** (5 each in `Greetings`, `Projects`, `Tech Stack`, `Collaboration`, `Scheduling`) and **5 unique prompts per developer** (curated for seeded accounts, dynamically generated for new users). Tapping a prompt sends it and saves a pre-designated reply after a brief typing animation.
- **Prompt Search & Progress Tracking:** Filter prompts across all categories and see how many unique prompts remain unasked (`<N> left`).
- **Live Presence, Typing Indicators & Clear Chat:** Real-time **Online** indicators, live `typing...` feedback for free-text chat, unread badges, and a **Clear** conversation button (`DELETE /api/messages/:userId`).

### Security & Privacy Hardening
- **Fail-Fast `JWT_SECRET`:** Server refuses to start if `JWT_SECRET` is missing from `server/.env`.
- **Auth Rate Limiting & Security Headers:** Custom HTTP security headers middleware and IP rate limiting on `/api/auth/login` and `/api/auth/register`.
- **Email Privacy:** `email` and `savedProjects` are stripped from public `GET /api/users` and `GET /api/users/:id` responses.
- **Safe Seed Script:** `server/seed.js` refuses to run in production or wipe a non-empty database without `--force`.

---

## Quick Start

### 1. Configure Environment
Copy `server/.env.example` to `server/.env` and set your values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/devconnect
JWT_SECRET=replace_with_a_strong_random_secret
CLIENT_URL=http://localhost:5173
```
*(Optional)* Copy `client/.env.example` to `client/.env` only when deploying frontend and backend on separate origins.

### 2. Install & Seed
```bash
# Backend
cd server
npm install
npm run seed          # pass -- --force to reset an existing DB

# Frontend
cd ../client
npm install
```

### 3. Run Both Servers
```bash
# Terminal 1 (API + Socket.io on http://localhost:5000)
cd server
npm run dev

# Terminal 2 (Vite dev server on http://localhost:5173)
cd client
npm run dev
```

### Seeded Developer Accounts
All seeded accounts share the password `password123`:

| Name | Email | Role | Location |
|---|---|---|---|
| Hammad Khaliq | `hammad@devconnect.io` | Full-Stack Developer | Islamabad, PK |
| Oliya Mazhar | `oliya.mazhar@devconnect.io` | ML Engineer & Python Dev | Lahore, PK |
| Arsheyam Khattak | `arsheyam.khattak@devconnect.io` | Senior Frontend Engineer | Peshawar, PK |
| Hussain Hayat | `hussain.hayat@devconnect.io` | Backend & Cloud Architect | Karachi, PK |
| Danish Ali | `danish.ali@devconnect.io` | Full-Stack AI Developer | Rawalpindi, PK |

---

## API & Realtime Summary

- **Public:** `GET /api/health`, `GET /api/stats`
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Users:** `GET /api/users`, `GET /api/users/:id`, `PUT /api/users/profile`, `POST /api/users/saved/:projectId`
- **Projects:** `GET /api/projects`, `POST /api/projects`, `GET /api/projects/:id`, `PUT /api/projects/:id`, `DELETE /api/projects/:id`, `DELETE /api/projects/:id/members/:memberId`, `POST /api/projects/:id/apply`
- **Milestones:** `POST /api/projects/:id/milestones`, `PATCH /api/projects/:id/milestones/:milestoneId`, `DELETE /api/projects/:id/milestones/:milestoneId`
- **Requests:** `GET /api/requests`, `PATCH /api/requests/:requestId`, `DELETE /api/requests/:requestId`
- **Messages:** `GET /api/messages/conversations`, `GET /api/messages/prompts/:userId`, `GET /api/messages/:userId`, `POST /api/messages/:userId`, `DELETE /api/messages/:userId`
- **Socket.io Events:** `online_users`, `new_message`, `typing_start`, `typing_stop`

For complete file-by-file documentation, see **[client/README.md](client/README.md)** and **[server/README.md](server/README.md)**.
