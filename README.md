<div align="center">

# 🤖 AI Browser Commander

### Describe your goal. Watch AI browse & get it done.

A premium, futuristic **AI command-center** for browser automation. Spin up agents in
natural language, watch them work in a live command-center UI, and export the structured
results — all running **locally with zero external services** (SQLite + demo automation),
with clean hooks to plug in **real Playwright / Browser Use / OpenClaw** engines later.

**FastAPI + Python 3.13** · **Next.js 14 (App Router) + TypeScript** · **WebSockets** · **Glassmorphism / neon dark UI**

</div>

---

## 📚 Table of Contents

- [Overview](#-overview)
- [Screenshots](#-screenshots)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Folder Structure](#-folder-structure)
- [Quick Start](#-quick-start)
- [Environment Variables](#-environment-variables)
- [Running the Database](#-running-the-database)
- [Running the Backend](#-running-the-backend)
- [Running the Frontend](#-running-the-frontend)
- [Demo Credentials](#-demo-credentials)
- [REST API Reference](#-rest-api-reference)
- [WebSocket Usage](#-websocket-usage)
- [Webhook Usage](#-webhook-usage)
- [Real Automation Integration (Playwright / Browser Use / OpenClaw)](#-real-automation-integration)
- [Future Improvements](#-future-improvements)
- [License](#-license)

---

## 🚀 Overview

**AI Browser Commander** is a full-stack demo of an "AI browser-automation platform". You
describe a goal in plain English (`"Apply to React Developer jobs in Germany"`), pick an
agent, and the platform plans, opens a browser, navigates, extracts structured data, and
streams every step back to a live command-center UI in real time.

Out of the box the automation engine is a **deterministic demo pipeline** — no API keys, no
headless browsers, no flaky network calls required. This makes the project instantly
runnable for demos, screenshots, and UI development. When you are ready for the real thing,
the `BROWSER_PROVIDER` setting and the adapter layer in `backend/app/services/` let you swap
in **Playwright**, **Browser Use**, or **OpenClaw** without touching the UI or the API
contract.

The whole thing runs on **SQLite by default** (a single file, auto-created and auto-seeded
on startup), so `uvicorn app.main:app` + `npm run dev` is all you need. PostgreSQL is an
opt-in upgrade via the included `docker-compose.yml`.

---

## 📸 Screenshots

> _Placeholder section — drop your captures here (e.g. into `docs/screenshots/`)._

| Dashboard | Live Task Execution |
| --- | --- |
| `docs/screenshots/dashboard.png` | `docs/screenshots/live-task.png` |

| New Task Builder | Agents |
| --- | --- |
| `docs/screenshots/new-task.png` | `docs/screenshots/agents.png` |

| Templates | Bots & Webhooks |
| --- | --- |
| `docs/screenshots/templates.png` | `docs/screenshots/bots.png` |

---

## ✨ Features

### Platform
- 🧠 **Natural-language task builder** — describe a goal, pick an agent, set priority / max steps / output format.
- 📡 **Live command-center execution** — real-time step timeline, animated "live browser view", AI reasoning feed, and an agent chat, all driven over WebSockets.
- 🗂️ **Structured results** — every run produces a typed table (columns + rows) with one-click **CSV / JSON / Excel** export.
- 🤖 **6 specialized agents** — Browser, Research, Data Extraction, Form Filler, Monitoring, Scheduler — each with capabilities, health, success rate, and runtime stats.
- 🧩 **8 ready-made templates** — Job Application Tracker, Product Price Monitor, Lead Generation Scraper, Research Summarizer, Form Auto Filler, Competitor Watcher, Email Extraction Bot, Website QA Tester.
- 🔗 **Webhooks** — generate public trigger URLs to launch tasks from Telegram / Discord / Slack / cron / `curl`.
- 🔑 **API keys** — issue scoped keys (shown once), masked at rest.
- 📊 **Dashboard** — totals, success rate, time-saved, 7-day activity chart, system status, recent tasks.
- ⚙️ **Settings** — profile, provider selection (Demo / Playwright / Browser Use / OpenClaw), theme, notifications.

### Engineering
- 🐍 **Python 3.13-native backend** — passwords hashed with `hashlib.pbkdf2_hmac` (no `crypt`/`passlib`), JWT via **PyJWT**, all pure-stdlib + pure-python deps.
- 🪶 **Zero-config persistence** — SQLite file auto-created and **idempotently seeded** on startup; PostgreSQL optional.
- 🔌 **Pluggable automation** — a `BrowserAgent` + provider adapters cleanly separate demo simulation from real engines.
- 🎨 **Premium dark UI** — glassmorphism cards, violet/blue neon gradients, glow accents, framer-motion polish, fully responsive.
- ♻️ **Graceful offline fallback** — every frontend query falls back to rich mock data, and the live page replays a simulated execution if no WebSocket is reachable.

---

## 🛠️ Tech Stack

### Backend
| Concern | Choice |
| --- | --- |
| Framework | **FastAPI** (`>=0.115`) on **Python 3.13** |
| Server | **Uvicorn** (`[standard]`) |
| ORM | **SQLAlchemy 2.0** |
| Validation | **Pydantic v2** + **pydantic-settings** |
| Auth | **PyJWT** + `hashlib.pbkdf2_hmac` (PBKDF2-SHA256, 200k iters) |
| DB | **SQLite** (default) · **PostgreSQL 16** via `psycopg` (optional) |
| Migrations | **Alembic** |
| Realtime | Native FastAPI **WebSockets** (`websockets`) |
| Automation (optional) | **Playwright**, with adapters for **Browser Use** / **OpenClaw** |

### Frontend
| Concern | Choice |
| --- | --- |
| Framework | **Next.js 14** (App Router) + **React 18** + **TypeScript** |
| Data | **@tanstack/react-query** |
| State | **Zustand** (persisted auth + UI stores) |
| UI | **Tailwind CSS** + **shadcn/ui** ("new-york") + **Radix UI** |
| Motion | **framer-motion** |
| Charts | **Recharts** |
| Icons | **lucide-react** |
| Toasts | **sonner** |

---

## 🏛️ Architecture

```mermaid
flowchart LR
    subgraph Client["🖥️ Frontend — Next.js 14 (localhost:3000)"]
        UI["App Router pages\nDashboard · New Task · Live Task\nAgents · Templates · Results · Bots · Settings"]
        Q["React Query hooks\n+ Zustand stores"]
        WS1["WebSocket client\n(use-task-socket)"]
        UI --- Q
        UI --- WS1
    end

    subgraph Server["⚙️ Backend — FastAPI (localhost:8000)"]
        API["/api REST routers\nauth · dashboard · tasks · agents\ntemplates · webhooks · apikeys · settings"]
        WSR["/ws/tasks/:id\nConnectionManager (replayable history)"]
        EXduce["task_executor\n(demo pipeline, asyncio)"]
        BA["BrowserAgent\n+ provider adapters"]
        API --> EXduce
        EXduce --> WSR
        EXduce --> BA
    end

    subgraph Data["🗄️ Persistence"]
        DB[("SQLite (default)\nor PostgreSQL 16")]
    end

    subgraph Real["🔌 Optional real engines"]
        PW["Playwright"]
        BU["Browser Use"]
        OC["OpenClaw"]
    end

    Q -->|"HTTP + Bearer JWT"| API
    WS1 -->|"WS events"| WSR
    API --> DB
    EXduce --> DB
    BA -.swap via BROWSER_PROVIDER.-> PW
    BA -.-> BU
    BA -.-> OC
```

**Request lifecycle (a task run):**

```
POST /api/tasks  ──►  create Task (status: pending)
       │
       ├─ auto_run ──►  task_executor.start_task(id)  ──►  asyncio.create_task(_run)
       │                          │
       │                          ▼
client opens  ws://…/ws/tasks/:id   ◄── manager.broadcast({type:"step"|"reasoning"|
       │                                  "log"|"progress"|"result"|"done"}, …)
       │                          │
       ▼                          ▼
 live UI renders steps,     BrowserAgent.extract(...) → TaskResult persisted
 reasoning, progress,       (demo rows by agent_type; or real engine if configured)
 and the results table
```

---

## 🗂️ Folder Structure

```
AI Browser Commander/
├─ docker-compose.yml          # optional Postgres 16 (+ optional Redis)
├─ README.md                   # this file
├─ .gitignore
│
├─ backend/                    # FastAPI · Python 3.13
│  ├─ requirements.txt
│  ├─ .env.example
│  ├─ .gitignore
│  ├─ alembic.ini
│  ├─ alembic/
│  │  ├─ env.py
│  │  ├─ script.py.mako
│  │  └─ versions/0001_initial.py
│  └─ app/
│     ├─ main.py               # FastAPI app, CORS, static, startup seed
│     ├─ seed.py               # idempotent demo data (user, agents, templates, tasks)
│     ├─ core/                 # config (settings) + security (hashing, JWT)
│     ├─ db/                   # Base + engine/session + init_db
│     ├─ models/               # User, Task, TaskStep, TaskResult, Agent,
│     │                        #   Template, Webhook, ApiKey
│     ├─ schemas/              # Pydantic v2 I/O models (snake_case)
│     ├─ api/
│     │  ├─ deps.py            # get_db, get_current_user (HTTPBearer)
│     │  ├─ router.py          # aggregates routers under /api
│     │  └─ routers/           # auth, dashboard, tasks, agents, templates,
│     │                        #   webhooks, apikeys, settings
│     ├─ websocket/            # ConnectionManager + /ws routes
│     ├─ services/
│     │  ├─ task_executor.py   # demo automation pipeline (asyncio)
│     │  ├─ browser_agent.py   # provider-aware extraction (mock by default)
│     │  ├─ playwright_runner.py  # lazy Playwright demo (optional)
│     │  └─ openclaw_adapter.py   # placeholder for Browser Use / OpenClaw
│     └─ static/shots/         # screenshots from the Playwright runner (gitignored)
│
└─ frontend/                   # Next.js 14 · TypeScript
   ├─ package.json
   ├─ next.config.mjs
   ├─ tailwind.config.ts
   ├─ tsconfig.json
   ├─ postcss.config.mjs
   ├─ components.json
   ├─ .env.local.example
   ├─ app/
   │  ├─ layout.tsx · providers.tsx · globals.css · page.tsx
   │  ├─ login/ · register/
   │  └─ (app)/                # auth-guarded shell
   │     ├─ dashboard/ · tasks/ (new, [id], list) · agents/
   │     ├─ templates/ · results/ · bots/ · settings/
   ├─ components/              # ui/ (shadcn) · shared/ · layout/ · agents/ · templates/
   ├─ hooks/                   # react-query hooks + use-task-socket
   ├─ lib/                     # api · ws · mock · constants · utils
   ├─ stores/                  # auth-store · ui-store (zustand)
   └─ types/                   # TS interfaces mirroring backend snake_case
```

---

## ⚡ Quick Start

> **Prerequisites:** Python **3.13**, Node **18+** (Node 20+ recommended), and `npm`.
> Docker is **only** needed if you want PostgreSQL instead of the default SQLite.

```bash
# 1. Backend (zero-config — SQLite is auto-created and seeded)
cd backend
python -m venv .venv
# Windows PowerShell:  .venv\Scripts\Activate.ps1
# macOS / Linux:       source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # Windows  (use `cp` on macOS/Linux)
uvicorn app.main:app --reload   # → http://localhost:8000  (docs at /docs)

# 2. Frontend (in a second terminal)
cd frontend
npm install
copy .env.local.example .env.local   # Windows  (use `cp` on macOS/Linux)
npm run dev                          # → http://localhost:3000
```

Open **http://localhost:3000**, click **"Use demo account"**, and you're in.

---

## 🔧 Environment Variables

### Backend (`backend/.env` — copy from `.env.example`)

| Variable | Default | Description |
| --- | --- | --- |
| `DATABASE_URL` | `sqlite:///./ai_browser_commander.db` | SQLAlchemy URL. Use `postgresql+psycopg://commander:commander@localhost:5432/commander` for Postgres. |
| `SECRET_KEY` | `change-me-in-production-please-0123456789` | HMAC signing key for JWTs. **Change in production.** |
| `BACKEND_CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated allowed origins. |
| `AUTO_SEED` | `true` | Seed demo user/agents/templates/tasks on startup (idempotent). |
| `BROWSER_PROVIDER` | `demo` | Automation engine: `demo` · `playwright` · `browser_use` · `openclaw`. |
| `DEMO_EMAIL` | `demo@aibrowser.dev` | Email of the seeded demo account. |
| `DEMO_PASSWORD` | `password123` | Password of the seeded demo account. |

> Additional tunables exposed by `Settings` (sensible defaults, rarely changed):
> `ALGORITHM` (`HS256`), `ACCESS_TOKEN_EXPIRE_MINUTES` (7 days), `APP_NAME`.

### Frontend (`frontend/.env.local` — copy from `.env.local.example`)

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend REST base (the client appends `/api`). |
| `NEXT_PUBLIC_WS_URL` | `ws://localhost:8000` | Backend WebSocket base (client appends `/ws/tasks/:id`). |

---

## 🗄️ Running the Database

You have two options. **You do not need Docker for the default setup.**

### Option A — SQLite (default, zero-config)
Nothing to do. On startup the backend calls `init_db()` (creating all tables via
`Base.metadata.create_all`) and, when `AUTO_SEED=true`, `seed()` to populate the demo data.
The database lives in a single file: `backend/ai_browser_commander.db` (gitignored).
Delete that file to reset everything.

### Option B — PostgreSQL 16 (optional, via Docker)
```bash
docker compose up -d            # starts Postgres on localhost:5432 (waits until healthy)
```
Then set in `backend/.env`:
```env
DATABASE_URL=postgresql+psycopg://commander:commander@localhost:5432/commander
```
Restart the backend. Tables are still auto-created on startup; or apply migrations explicitly:
```bash
cd backend
alembic upgrade head            # creates all 8 tables from versions/0001_initial.py
```
Tear down (and optionally wipe data):
```bash
docker compose down             # stop
docker compose down -v          # stop + delete the volume
```

> **Credentials are `commander` / `commander`**, database `commander` — matching the URL above.
> Alembic is provided for completeness; the app also auto-creates tables at runtime.

---

## 🐍 Running the Backend

```bash
cd backend
python -m venv .venv

# Activate the virtualenv:
#   Windows PowerShell:   .venv\Scripts\Activate.ps1
#   Windows cmd:          .venv\Scripts\activate.bat
#   macOS / Linux:        source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env          # or: cp .env.example .env

uvicorn app.main:app --reload   # http://localhost:8000
```

- Interactive API docs (Swagger): **http://localhost:8000/docs**
- Health check: **http://localhost:8000/api/health** → `{"status":"ok"}`
- Root: **http://localhost:8000/** → `{ name, version, docs }`

> **Playwright (optional):** only if you set `BROWSER_PROVIDER=playwright`, install browsers once:
> `python -m playwright install chromium`. Playwright is **never imported at startup** — it's
> lazily loaded inside the runner, so the app boots fine without it.

---

## 🌐 Running the Frontend

```bash
cd frontend
npm install
copy .env.local.example .env.local   # or: cp .env.local.example .env.local
npm run dev                          # http://localhost:3000
```

Production build:
```bash
npm run build
npm run start
```

> ESLint is ignored during `next build` (so a stray lint rule never blocks a build), but
> **TypeScript type-checking stays on**. Run `npm run lint` separately when you want it.

---

## 🔑 Demo Credentials

The seeder creates a ready-to-use account (and matching demo tasks/results):

| Field | Value |
| --- | --- |
| **Email** | `demo@aibrowser.dev` |
| **Password** | `password123` |
| Name | Abebe Dev |
| Plan | Pro Plan |

On the login page, the **"Use demo account"** button fills these in and signs you in instantly.

---

## 📡 REST API Reference

All routes are under the **`/api`** prefix. Protected routes require an
`Authorization: Bearer <jwt>` header (obtained from login/register).

### Auth — `/api/auth`
| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| `POST` | `/register` | `{ email, password, full_name }` | `Token` (409 if email exists) |
| `POST` | `/login` | `{ email, password }` | `Token` (401 on bad creds) |
| `GET` | `/me` | — | `UserOut` |

### Dashboard — `/api/dashboard`
| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `/stats` | `DashboardStats` (totals, success rate, time saved, 7-day activity, system status) |

### Tasks — `/api/tasks`
| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `` | List (query: `status?`, `limit=50`), newest first |
| `POST` | `` | Create from `TaskCreate`; `auto_run` starts execution |
| `GET` | `/{task_id}` | Single task (404 if not owned) |
| `POST` | `/{task_id}/run` | Start / restart execution |
| `POST` | `/{task_id}/stop` | Stop a running task |
| `GET` | `/{task_id}/steps` | Steps ordered by `step_number` |
| `GET` | `/{task_id}/results` | Latest `TaskResult` (404 if none) |

### Agents — `/api/agents`
| Method | Path | Returns |
| --- | --- | --- |
| `GET` | `` | `AgentOut[]` (6 seeded agents) |
| `GET` | `/{slug}` | `AgentOut` |

### Templates — `/api/templates`
| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `` | List (query: `category?`) |
| `GET` | `/{slug}` | Single template |
| `POST` | `/{slug}/create-task` | Build + (optionally) run a task from the template |

### Webhooks — `/api/webhooks`
| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `` | List current user's webhooks |
| `POST` | `` | Create (random `secrets.token_urlsafe(24)` token) |
| `DELETE` | `/{webhook_id}` | `{ "ok": true }` |
| `POST` | `/run-task` | **PUBLIC** — trigger a task; `?token=` attributes it to that webhook's user |

### API Keys — `/api/apikeys`
| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `` | List (masked) |
| `POST` | `` | Create — plaintext key returned **once** (`abc_…`) |
| `DELETE` | `/{key_id}` | `{ "ok": true }` |

### Settings — `/api/settings`
| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `` | `SettingsOut` (provider, theme, notifications) |
| `PUT` | `` | Apply `SettingsUpdate` |

---

## 🔌 WebSocket Usage

Connect to a task's live event stream:

```
ws://localhost:8000/ws/tasks/{task_id}
```

The `ConnectionManager` **replays the task's recent event history** on connect (capped at
200 events), so a client that joins mid-run still sees everything that already happened.

Each message is a JSON object discriminated by `type`:

| `type` | Payload (key fields) |
| --- | --- |
| `status` | `{ status }` — task lifecycle change |
| `step` | `{ step: { id, step_number, title, description, status, … } }` |
| `reasoning` | `{ message, timestamp }` — agent's chain-of-thought line |
| `log` | `{ level, message, timestamp }` |
| `progress` | `{ progress, current_step, elapsed, eta }` |
| `result` | `{ result: { columns, rows, summary, duration_seconds, success } }` |
| `done` | `{ status: "completed" \| "stopped" \| "failed", task?, error? }` |

**Browser example:**
```js
const ws = new WebSocket(`ws://localhost:8000/ws/tasks/${taskId}`);
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  switch (msg.type) {
    case "step":      /* render step in the timeline */ break;
    case "reasoning": /* append to the live reasoning feed */ break;
    case "progress":  /* update the progress bar */ break;
    case "result":    /* render the results table */ break;
    case "done":      ws.close(); break;
  }
};
```

> The frontend's `useTaskSocket(id)` hook does exactly this and **falls back to a simulated
> execution** if the socket doesn't open within ~2.5s — so the live page is always alive,
> even with the backend off.

---

## 🪝 Webhook Usage

Create a webhook in **Bots & Webhooks**, copy its `trigger_url`, and POST to it from
anywhere (cron, Zapier, Telegram/Discord/Slack bots, CI, `curl`):

```bash
curl -X POST "http://localhost:8000/api/webhooks/run-task?token=YOUR_WEBHOOK_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
        "prompt": "Find React Developer jobs in Berlin with Easy Apply",
        "target_url": "https://www.linkedin.com/jobs",
        "title": "LinkedIn React jobs — Berlin"
      }'
```

Response:
```json
{ "task_id": "…", "status": "running", "ws_url": "ws://localhost:8000/ws/tasks/…" }
```

- **No token?** The endpoint still works and attributes the task to the demo user.
- **Valid token?** The task is attributed to that webhook's owner, and the webhook's
  `trigger_count` / `last_triggered` are bumped.
- Subscribe to the returned `ws_url` to watch it run live.

---

## 🧩 Real Automation Integration

The demo pipeline lives in **`backend/app/services/task_executor.py`** and emits the same
WebSocket events a real engine would. Swapping in real automation is a matter of changing
`BROWSER_PROVIDER` and filling in the adapter — the API contract and the entire frontend
stay untouched.

| Provider | Where to wire it | Status |
| --- | --- | --- |
| **`demo`** (default) | `task_executor._run` + `browser_agent.extract` | ✅ Fully implemented (deterministic mock pipeline) |
| **`playwright`** | `backend/app/services/playwright_runner.py` | 🟡 Real headless Chromium demo (lazy import); install with `python -m playwright install chromium` |
| **`browser_use`** | `backend/app/services/openclaw_adapter.py` | 🔌 Placeholder adapter with integration notes |
| **`openclaw`** | `backend/app/services/openclaw_adapter.py` | 🔌 Placeholder adapter with integration notes |

**How to plug in a real agent:**
1. Set `BROWSER_PROVIDER=playwright` (or `browser_use` / `openclaw`) in `backend/.env`.
2. In `browser_agent.py`, the `extract(...)` method already branches on the provider — return
   real `{ "columns": [...], "rows": [...] }` from the chosen engine instead of mock rows.
3. In `task_executor._run`, replace the simulated `asyncio.sleep` steps with real engine
   callbacks; stream each real step/action to `manager.broadcast(task_id, {...})` so the live
   UI updates exactly as it does today (search the file for the integration comments).
4. For agentic engines, implement `OpenClawAdapter.run(prompt, target_url, max_steps)` to call
   the engine's API and forward its streamed steps to `manager.broadcast`.

Each of these files contains **heavy inline comments** marking precisely where real code goes.

---

## 🔭 Future Improvements

- 🧵 **Real engine streaming** — finish the Browser Use / OpenClaw adapters with full step streaming.
- 🗃️ **Redis-backed fan-out** — broadcast WebSocket events across multiple backend workers (the optional `redis` service in `docker-compose.yml` is the hook).
- ⏰ **Scheduling** — wire the Scheduler agent + one-time/recurring/cron task options to a real job queue.
- 📤 **More export targets** — native XLSX, Google Sheets sync, S3 drops.
- 👥 **Multi-tenant & RBAC** — teams, roles, per-key scopes enforced server-side.
- 📈 **Observability** — structured logs, traces, per-agent analytics, run replays from history.
- 🔐 **Secrets vaulting** — encrypted credentials for sites the agents log into.
- 🧪 **Test suite & CI** — backend pytest + frontend Playwright component/e2e tests.

---

## 📄 License

This project is provided as a demonstration / starter. Adapt and license as you see fit for
your own use.

<div align="center">

**Built with FastAPI · Next.js · WebSockets — Describe your goal. Watch AI browse & get it done.**

</div>
