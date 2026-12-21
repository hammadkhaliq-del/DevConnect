# DevConnect Client — Navigation & Architecture Guide

This document explains every file inside `client/`, what it does, and how data flows through the React frontend.

## Scripts & Setup

```bash
npm install     # Install dependencies
npm run dev     # Start Vite dev server on http://localhost:5173 (proxies /api & /socket.io to :5000)
npm run lint    # Run ESLint across src/
npm run build   # Build production bundle into dist/
npm run preview # Preview the production dist/ build locally
```

---

## High-Level Data Flow

```
main.jsx (ErrorBoundary)
  └─ App.jsx (ToastProvider -> AuthProvider)
       └─ AppRoutes.jsx (React.lazy + Suspense + DocumentTitle + ProtectedRoute)
            ├─ Public: Home, Login, Register, NotFound
            └─ Protected: DashboardLayout (Sidebar + Topbar + CommandPalette)
                 ├─ Dashboard      (KPIs, My Projects, Incoming / My Applications)
                 ├─ Projects       (Filters, Sorting, Bookmarks, Create/Apply modals)
                 ├─ ProjectDetails (Edit, Delete, Roster, Leave, Milestones, Share)
                 ├─ Developers     (Search, Availability, Skill match, Online dots)
                 ├─ Messages       (Hybrid free-text + 30 Quick Prompts, Socket.io)
                 └─ Profile        (Avatar header, Skills Matrix, Showcase, Edit modal)
```

- All REST calls go through `src/services/api.js`, which attaches the JWT token automatically.
- All shared session/workspace state (`user`, `projects`, `developers`, `requests`, `messages`, `onlineUserIds`, `typingUserIds`) and mutations live in `src/context/AuthContext.jsx`.
- No mock or fallback data arrays exist; every view loads live data from MongoDB and displays shimmer skeletons until requests resolve.

---

## Root & Config Files

| File | Purpose |
|---|---|
| `index.html` | App shell HTML. Loads Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`), sets the custom favicon (`/favicon.svg?v=2`), and defines `theme-color`. |
| `vite.config.js` | Vite 8 configuration with React and Tailwind v4 plugins. Proxies `/api` and WebSocket `/socket.io` traffic to `http://localhost:5000` in development. |
| `eslint.config.js` | Flat ESLint config enforcing JS, React Hooks, and React Refresh rules. |
| `package.json` | Minimal dependency list (`react`, `react-router-dom`, `axios`, `lucide-react`, `socket.io-client`, `tailwindcss`). |
| `.env.example` | Documents optional `VITE_API_URL` and `VITE_SOCKET_URL` overrides for split-origin deployments. |
| `public/favicon.svg` | Custom DevConnect obsidian/blue `>_` terminal browser tab icon. |
| `public/icons.svg` | Unused default Vite icon sprite kept from scaffold. |

---

## Entry & Styling (`src/`)

| File | What It Does & How |
|---|---|
| `src/main.jsx` | Mounts React into `#root`, imports `index.css`, and wraps `<App />` in `StrictMode` and `<ErrorBoundary>`. |
| `src/App.jsx` | Composes global providers (`ToastProvider` → `AuthProvider`) around `<AppRoutes />`. |
| `src/index.css` | Defines Tailwind v4 `@theme` fonts, obsidian palette, custom scrollbars, `.bg-grid`/`.bg-dots` textures, `.surface-card` styles, shimmer `.skeleton` animation, restrained entrance keyframes (`fadeUp`, `modalPanelIn`, `drawerSlideIn`, `toastIn`, `messageIn`, `barGrow`), scroll `.reveal` transitions, and `prefers-reduced-motion` handling. |
| `src/assets/GitHub.svg` | GitHub icon used on project/developer cards, project details, and profiles. |
| `src/assets/hero.png`, `react.svg`, `vite.svg` | Legacy Vite template assets (not used by active pages). |

---

## Contexts, Hooks, Services & Utilities

| File | What It Does & How |
|---|---|
| `src/context/contexts.js` | Exports `ToastContext` and `AuthContext` from a pure module so Vite Fast Refresh never recreates context instances during HMR (prevents `useToast must be used within a ToastProvider`). |
| `src/context/ToastContext.jsx` | Manages the active toast queue (`showToast`, `dismissToast`), auto-dismiss timers, and renders `<Toast />`. |
| `src/context/AuthContext.jsx` | Central state store for authentication and live data. On mount, verifies `localStorage` JWT via `GET /api/auth/me`, loads users/projects/requests/conversations in parallel, manages the Socket.io connection (`online_users`, `typing_start`, `typing_stop`, `new_message`), normalizes populated Mongoose docs, and exposes all CRUD actions (`createProject`, `updateProject`, `deleteProject`, `removeProjectMember`, `add/update/deleteProjectMilestone`, `applyToProject`, `respondToRequest`, `withdrawRequest`, `updateProfile`, `toggleSavedProject`, `sendMessage`, `sendPrompt`, `clearConversation`, `markConversationRead`, `emitTypingStart`, `emitTypingStop`). |
| `src/hooks/useDebounce.js` | Delays updates to search input values (default `250ms`) so filtering stays snappy without excessive re-renders. |
| `src/services/api.js` | Pre-configured Axios instance (`baseURL: VITE_API_URL \|\| "/api"`, `10s` timeout) with a request interceptor injecting `Authorization: Bearer <token>`. Exports `getApiErrorMessage` and grouped helpers: `publicAPI`, `authAPI`, `usersAPI`, `projectsAPI`, `requestsAPI`, `messagesAPI`. |
| `src/utils/helpers.js` | Pure UI utilities: `TECH_STACK_FILTERS`, `getAvatarTone` (deterministic gradient per user name), `getInitials`, `formatRelativeTime`, `formatShortDate`, `getStatusMeta`, `extractId`, and `computeSkillMatch` (calculates overlap between the signed-in user's skills and any project/developer). |

---

## Routing & Layouts

| File | What It Does & How |
|---|---|
| `src/routes/AppRoutes.jsx` | Declares all public and protected routes using `React.lazy()` + `<Suspense>` with matching skeleton fallbacks. Includes `DocumentTitle` (updates `document.title` on route changes), `ProtectedRoute` (redirects guests to `/login`), and `*` fallback to `<NotFound />`. |
| `src/layouts/AuthLayout.jsx` | Split-screen layout for `Login` and `Register` — editorial grid brand panel on desktop and centered form card with subtle entrance animation. |
| `src/layouts/DashboardLayout.jsx` | Authenticated workspace shell combining `<Sidebar />`, `<Topbar />`, `<CommandPalette />` (listens for `Ctrl+K` / `Cmd+K`), an inline retryable API error banner when `dataError` is set, and animated route transitions (`key={pathname}`). |

---

## Common Components (`src/components/common/`)

| File | What It Does & How |
|---|---|
| `Button.jsx` | Reusable styled button supporting `primary`, `white`, `secondary`, `outline`, `ghost`, `success`, and `danger` variants plus `sm`/`md`/`lg` sizes with tactile press feedback. |
| `Input.jsx` | Labeled text/textarea input wrapper supporting leading Lucide icons, inline validation error messages, and helper hints. |
| `SearchBar.jsx` | Styled search input with clear button and optional global keyboard shortcut (e.g. `shortcut="/"`). |
| `EmptyState.jsx` | Consistent dashed-border placeholder view for zero-result filters, empty databases, or missing records, with optional action button. |
| `ErrorBoundary.jsx` | React class error boundary wrapping the whole app to catch unexpected render errors and offer a clean reload screen. |
| `Reveal.jsx` | Lightweight `IntersectionObserver` wrapper that fades and lifts below-the-fold sections once when scrolled into view. |
| `Skeleton.jsx` | Shimmer loading placeholders: `Skeleton`, `ProjectCardSkeleton`, `DeveloperCardSkeleton`, `DashboardSkeleton`, `ProjectDetailsSkeleton`, `ProfileSkeleton`, and `MessagesSkeleton`. |
| `Toast.jsx` | Fixed bottom-right notification stack supporting `success`, `error`, and `info` styles with slide-in animation and manual dismiss. |

---

## Layout Components (`src/components/layout/`)

| File | What It Does & How |
|---|---|
| `NavBar.jsx` | Sticky public header for `Home` with responsive mobile menu and dynamic `Dashboard` vs. `Log in / Get Started` CTAs. |
| `Sidebar.jsx` | Fixed desktop (`w-64`) and slide-over mobile navigation drawer with active indicator bar, unread messages badge, live Socket.io status pill (`Live` / `Offline`), user card, and logout action. |
| `Topbar.jsx` | Sticky workspace header displaying breadcrumb path, `Ctrl+K` quick-jump trigger, manual API sync button, interactive **Notifications dropdown** (pending incoming requests, application decisions, unread messages), and link back to Home. |
| `Footer.jsx` | Minimal dark footer with quick links used on the public landing page. |

---

## UI Feature Components (`src/components/ui/`)

| File | What It Does & How |
|---|---|
| `SkillBadge.jsx` | Monospace tech-stack tag; renders as a button when `onClick` is supplied (used for filter pills and clickable tags). |
| `Modal.jsx` | Accessible backdrop-blur dialog with Escape-key closing, body scroll lock, and scale/fade panel animation. |
| `ConfirmModal.jsx` | Branded confirmation dialog built on `Modal` that replaces native `window.confirm()` across the app. |
| `CommandPalette.jsx` | Keyboard-navigable (`↑↓`, `Enter`, `Esc`) quick-jump palette searching across pages, projects, and developers. |
| `ProjectCard.jsx` | Project summary card displaying pulsing status dot, skill match badge, bookmark toggle, GitHub repo link, clickable skill tags, animated team capacity bar, owner monogram, and Apply/View actions. |
| `DeveloperCard.jsx` | Developer card showing deterministic monogram avatar, live green **Online** indicator dot, availability badge, shared skill count, clickable skill pills, GitHub/Portfolio links, Message button, and Profile link. |
| `CreateProjectModal.jsx` | Validated modal form for publishing new projects via `POST /api/projects`. |
| `EditProjectModal.jsx` | Validated modal form for updating existing projects via `PUT /api/projects/:id`. Keyed by project ID/timestamp so it initializes cleanly without effect-driven `setState`. |

---

## Pages (`src/pages/`)

| File | Route | What It Does & How |
|---|---|---|
| `Home.jsx` | `/` | Public landing page fetching real stats (`GET /api/stats`) and latest 3 projects (`GET /api/projects?limit=3`). Features a split hero with a live `live-projects.feed` card, real DB stats strip, asymmetric bento features, latest projects grid, and scroll-reveal animations. |
| `auth/Login.jsx` | `/login` | Email/password sign-in form with inline validation, password visibility toggle, and backend error display. |
| `auth/Register.jsx` | `/register` | Registration form (full name, email, primary role, password) with inline validation and immediate session creation. |
| `dashboard/Dashboard.jsx` | `/dashboard` | Authenticated hub with welcome banner + `Post a Project` CTA, 4 KPI cards, `My Projects` list with capacity bars, and tabbed **Incoming** (Accept/Decline) + **My Applications** (status history + Withdraw with `ConfirmModal`). |
| `projects/Projects.jsx` | `/projects` | Project discovery feed with `/` search, status tabs (including **Saved** bookmarks), `?skill=` URL filtering, stack pills, sorting (*Newest*, *Best Match*, *Most Open Spots*), quick-apply modal, and `CreateProjectModal`. |
| `projects/ProjectDetails.jsx` | `/projects/:projectId` | Full project spec sheet with Edit/Delete (owner), Bookmark, Share Link, Apply to Join, Leave Team (member), Remove Member (owner), interactive **Milestones** task board (`To Do` → `In Progress` → `Done`), and Project Lead card. Falls back to `GET /api/projects/:id` if opened directly by URL. |
| `developers/Developers.jsx` | `/developers` | Searchable directory with `/` search, **Available only** toggle, `?skill=` URL filtering, stack pills, sorting (*Best Match*, *Available First*, *Most Projects*, *Newest*), and live online presence dots. |
| `messages/Messages.jsx` | `/messages` | Split-pane hybrid messaging view with searchable conversation list, online dots, unread indicators, **Clear** chat button (`ConfirmModal`), always-visible free-text composer with live Socket.io typing events, and collapsible **Quick Prompts** picker (25 shared + 5 unique per person, searchable, `<N> left` badge, instant typing animation & pre-designated reply). |
| `profile/Profile.jsx` | `/profile/me`, `/profile/:userId` | Profile sheet with architectural grid banner, properly layered overlapping monogram avatar, availability badge, Share button, social links, clickable Skills Matrix, Projects Showcase, and validated **Edit Profile** modal. Falls back to `GET /api/users/:id` on direct links. |
| `NotFound.jsx` | `*` | Branded 404 screen with links back to Home and Projects. |
