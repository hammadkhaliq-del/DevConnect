# DevConnect Server — Navigation & Architecture Guide

This document explains every file inside `server/`, the MongoDB schemas, middleware pipeline, REST endpoints, Socket.io events, and security design.

## Scripts & Setup

```bash
npm install           # Install backend dependencies
npm run dev           # Run server.js with Node's --watch auto-restart
npm start             # Run server.js directly
npm run seed          # Populate empty MongoDB database with sample Pakistani dev team
npm run seed -- --force  # Wipe existing data and re-seed (blocked in production)
```

---

## Request & Realtime Pipeline

```
HTTP Request
  -> securityHeaders (X-Content-Type-Options, X-Frame-Options, etc.)
  -> cors (origin: CLIENT_URL, credentials: true)
  -> express.json({ limit: "1mb" })
  -> /api/health, /api/stats
  -> /api/{auth,users,projects,requests,messages}
       -> (authLimiter on /login & /register)
       -> (protect JWT middleware on private routes)
       -> controller (Mongoose queries + Socket.io emits via req.app.get("io"))
  -> notFound (404 handler)
  -> errorHandler (centralized Mongoose CastError / 11000 / ValidationError formatting)

Socket.io Connection
  -> JWT handshake auth check (socket.handshake.auth.token)
  -> Joins room = userId
  -> Tracks multi-tab socket counts in onlineUserSockets Map
  -> Broadcasts online_users, typing_start, typing_stop, and new_message
```

---

## Root & Config Files

| File | What It Does & How |
|---|---|
| `server.js` | Main entry point. Loads `.env`, calls `validateEnv()` (exits if `JWT_SECRET` is missing), connects to MongoDB, attaches Socket.io with JWT auth and presence/typing tracking, registers middleware and `/api/*` routes, defines public `/api/health` and `/api/stats` endpoints, and starts listening on `PORT` (`5000`). |
| `seed.js` | Standalone MongoDB seeding script. Guards against running in production (`NODE_ENV === "production"`) and refuses to wipe non-empty collections unless `--force` is passed. Seeds 5 accounts (`Hammad Khaliq`, `Oliya Mazhar`, `Arsheyam Khattak`, `Hussain Hayat`, `Danish Ali` — password `password123`), 3 projects, 2 pending requests, and 2 messages. |
| `config/env.js` | Environment validation helpers (`validateEnv`, `getJwtSecret`). Eliminates any hardcoded JWT secret fallback so misconfigured deployments fail fast. |
| `config/db.js` | Connects Mongoose to `process.env.MONGO_URI` and exits cleanly on connection errors. |
| `.env.example` | Template listing `PORT`, `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`. |
| `package.json` | ESM package manifest (`express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`, `socket.io`). |

---

## Middleware (`middleware/`)

| File | What It Does & How |
|---|---|
| `middleware/authMiddleware.js` | `protect` middleware. Extracts `Bearer <token>`, verifies it using `getJwtSecret()`, loads the user (excluding `password`), and attaches it to `req.user`. Returns `401` if missing/invalid. |
| `middleware/security.js` | `securityHeaders` adds safe HTTP response headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control`). `createRateLimiter` provides a lightweight in-memory IP rate limiter with automatic expired-bucket cleanup and `X-RateLimit-*` / `Retry-After` headers. |
| `middleware/errorHandler.js` | `notFound` produces clean 404 errors for unknown routes. `errorHandler` formats Mongoose `CastError` (`400`), duplicate key `11000` (`409`), and `ValidationError` (`400`) into consistent `{ message }` JSON responses (hiding stack traces in production). |

---

## Data Models (`models/`)

| File | Schema & Key Fields |
|---|---|
| `models/User.js` | `fullName`, `email` (unique, lowercase), `password` (`select: false`), `role`, `location`, `bio`, `skills: [String]`, `githubUrl`, `linkedinUrl`, `portfolioUrl`, `available: Boolean`, `savedProjects: [ObjectId(Project)]`, `timestamps`. |
| `models/Project.js` | `title`, `description`, `problemStatement`, `skills: [String]`, `status` (`open` \| `in-progress` \| `completed`), `maxMembers`, `repoUrl`, `owner: ObjectId(User)`, `members: [ObjectId(User)]`, `milestones: [{ title, status: todo \| in-progress \| done, createdAt }]`, `timestamps`. |
| `models/Request.js` | `CollaborationRequest`: `project: ObjectId(Project)`, `applicant: ObjectId(User)`, `roleApplied`, `message`, `status` (`pending` \| `accepted` \| `rejected`), `timestamps`. Indexed on `{ project, applicant, status }`. |
| `models/Message.js` | `sender: ObjectId(User)`, `receiver: ObjectId(User)`, `content`, `read: Boolean`, `timestamps`. Indexed on `{ sender, receiver, createdAt }`. |

---

## Prompt Data (`data/`)

| File | What It Does & How |
|---|---|
| `data/quickPrompts.js` | Powers the predefined messaging feature. Defines **25 shared prompts** across 5 categories (`Greetings`, `Projects`, `Tech Stack`, `Collaboration`, `Scheduling` — 5 each) and **5 unique prompts per developer** (`UNIQUE_BY_EMAIL` for seeded users `oliya.mazhar`, `arsheyam.khattak`, `hussain.hayat`, `danish.ali`, and `hammad`). Also includes `buildDynamicUniquePrompts()` so any newly registered user gets 5 personalized prompts based on their role, skills, location, and projects. Exports `getPromptsForPartner()` and `resolvePromptAndReply()`. |

---

## Controllers (`controllers/`)

| File | Responsibilities |
|---|---|
| `controllers/authController.js` | `register` (hashes password with bcrypt, checks duplicate email, returns JWT + sanitized user), `login` (verifies credentials against hashed password), and `getMe` (returns `req.user` including private `email` and `savedProjects`). |
| `controllers/userController.js` | `getUsers` (supports `?search=`, `?skill=`, `?available=`, escapes regex input, strips `email`/`savedProjects`, aggregates live `projectsCount`), `getUserById` (strips `email`/`savedProjects`), `updateProfile` (whitelists editable fields, normalizes comma-separated `skills`), and `toggleSavedProject` (adds/removes project ID from `savedProjects`). |
| `controllers/projectController.js` | Full project, team, request, and milestone logic: `getProjects` (filter + `?limit=`), `createProject`, `getProjectById`, `updateProject` (owner only; validates `maxMembers >= members.length`), `deleteProject` (owner only; cascades requests), `removeMember` (owner removes member or member leaves self), `applyToProject`, `getRequests` (incoming + outgoing), `respondToRequest` (accept adds member to roster), `withdrawRequest` (applicant deletes pending request), plus `addMilestone`, `updateMilestone`, and `deleteMilestone` (team members only). |
| `controllers/messageController.js` | `getConversations` (groups latest message & unread count per partner), `getPrompts` (loads partner projects and returns 25 shared + 5 unique prompts), `getThread` (marks incoming messages read and returns chronological thread), `sendMessage` (supports **both** `{ promptId }` — saves outgoing prompt + pre-designated reply with Socket.io delayed emit — and plain `{ content }` free-text messages), and `clearThread` (deletes all messages between current user and partner). |

---

## Routes (`routes/`)

| File | Prefix | Endpoints |
|---|---|---|
| `routes/authRoutes.js` | `/api/auth` | `POST /register` (rate-limited), `POST /login` (rate-limited), `GET /me` (`protect`) |
| `routes/userRoutes.js` | `/api/users` | `GET /`, `PUT /profile` (`protect`), `POST /saved/:projectId` (`protect`), `GET /:id` |
| `routes/projectRoutes.js` | `/api/projects` | `GET /`, `POST /` (`protect`), `GET /:id`, `PUT /:id` (`protect`), `DELETE /:id` (`protect`), `DELETE /:id/members/:memberId` (`protect`), `POST /:id/milestones` (`protect`), `PATCH /:id/milestones/:milestoneId` (`protect`), `DELETE /:id/milestones/:milestoneId` (`protect`), `POST /:id/apply` (`protect`) |
| `routes/requestRoutes.js` | `/api/requests` | `GET /` (`protect`), `PATCH /:requestId` (`protect`), `DELETE /:requestId` (`protect`) |
| `routes/messageRoutes.js` | `/api/messages` | All protected: `GET /conversations`, `GET /prompts/:userId`, `GET /:userId`, `POST /:userId`, `DELETE /:userId` |

> **Route Ordering Note:** Static routes like `/profile` (in `userRoutes.js`) and `/conversations` or `/prompts/:userId` (in `messageRoutes.js`) are intentionally registered **before** dynamic `/:id` / `/:userId` routes so Express does not capture them as IDs.

---

## Socket.io Events

| Event | Direction | Payload | Purpose |
|---|---|---|---|
| `online_users` | Server → All Clients | `string[]` (user IDs) | Broadcasts active users whenever someone connects or disconnects. |
| `new_message` | Server → Sender & Receiver | `Message` document | Pushes live free-text messages, quick prompts, and pre-designated replies. |
| `typing_start` | Client → Server → Receiver | `{ receiverId }` / `{ senderId }` | Signals that the peer started typing a free-text message. |
| `typing_stop` | Client → Server → Receiver | `{ receiverId }` / `{ senderId }` | Signals that the peer stopped typing or sent the message. |
