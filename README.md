<div align="center">

<a href="https://YOUR-APP.onrender.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg">
    <img src="docs/assets/logo-light.svg" alt="SnipLink" width="560">
  </picture>
</a>

### Shorten links. Own them. Watch them travel.

A full-stack URL shortener with secure accounts, self-expiring guest links
and **click analytics that never store an IP address**.

[![Stars](https://img.shields.io/github/stars/MrFarhan-ninja/sniplink?style=for-the-badge&logo=github&color=yellow)](https://github.com/MrFarhan-ninja/sniplink/stargazers)
[![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge)](#-contributing)

![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express_5-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_4-06B6D4?logo=tailwindcss&logoColor=white)
![TanStack](https://img.shields.io/badge/TanStack_Router_%2B_Query-FF4154)

### [🚀 Try the Live Demo](https://sniplink-9hwf.onrender.com/) · [⚡ Run it locally](#-run-it-in-5-minutes) · [🏗️ Architecture](#%EF%B8%8F-architecture)

<!-- 📸 DEMO GIF (10-15 s): paste a link -> short link -> analytics chart. Save as docs/screenshots/demo.gif -->
<img src="docs/screenshots/demo.gif" alt="SnipLink demo" width="85%">

</div>

> 🎨 **A fresh UI redesign is coming soon.** The engine is finished and the new look is on its way.
> ⭐ **Star** and 👀 **Watch** this repo to catch the release.

---

## ⚡ Try it in 60 seconds

1. **[Open the live demo](https://sniplink-9hwf.onrender.com/)** and paste any long link.
2. **Sign up** (free), then rename your link to something memorable.
3. **Open it from your phone**, then check **Dashboard → Analytics** and watch the chart move.

> 💤 The demo runs on a free server that sleeps when idle. The first load can take about a minute, then it's fast.

---

## ✨ Why SnipLink?

- 📊 **Privacy-first analytics**: daily clicks, referrers, devices, browsers and unique visitors. No IPs stored, bots filtered out.
- 🔐 **Real authentication**: email verification, password reset, rotating refresh tokens, `httpOnly` cookies.
- ⏳ **Self-cleaning**: guest links vanish after 2 days and click records after 90, with no cron jobs.
- 🧱 **Clean code to learn from**: Routes → Controllers → Services → DAO → Models.
- 💸 **Free to run**: one Render service, MongoDB Atlas and Brevo. **$0/month.**

---

## 📸 Screenshots

<!-- 📸 Save images in docs/screenshots/ with these exact names (about 1440px wide, browser toolbar cropped out) -->

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/home.png" alt="Home"><p align="center"><b>Paste, shorten, done</b></p></td>
    <td width="33%"><img src="docs/screenshots/dashboard.png" alt="Dashboard"><p align="center"><b>Your links and clicks</b></p></td>
    <td width="33%"><img src="docs/screenshots/analytics.png" alt="Analytics"><p align="center"><b>See how a link travels</b></p></td>
  </tr>
</table>

---

## 🏗️ Architecture

One web service: in production Express serves **both the API and the React app**, so there is no CORS or third-party-cookie trouble, and short links live on the app's own domain.

```mermaid
flowchart TD
    B["🌐 React app<br/>TanStack Router + Query"] --> R["📍 Routes<br/>URLs, middleware, rate limits"]
    R --> C["🎛️ Controllers<br/>req / res"]
    C --> S["🧠 Services<br/>business rules"]
    S --> D["🗃️ DAO<br/>Mongoose queries only"]
    D --> M[("🍃 MongoDB Atlas")]
    S -.-> E["📧 Brevo<br/>email over HTTPS"]
```

Every layer has one job, so swapping a framework or a database means changing one layer, not everything.

<details>
<summary><b>📂 Project structure</b></summary>

```text
sniplink/
├── backend/
│   ├── app.js                  # Express setup, serves the React build in production
│   └── src/
│       ├── config/             # env validation, Mongo connection
│       ├── models/             # User, Url, Click
│       ├── dao/                # database queries only
│       ├── services/           # auth, url, analytics logic
│       ├── controllers/        # request / response handling
│       ├── routes/             # auth, url, redirect routers
│       ├── middlewares/        # authMiddleware, optionalAuth
│       └── utils/              # mail, analytics parsing, JWT helpers, errors
└── frontend/
    └── src/
        ├── api/                # axios client (auto token refresh) + API calls
        ├── components/         # Navbar, FormField, AuthCard, CopyButton
        ├── context/            # AuthContext
        └── routes/             # file-based pages; _authed/ holds protected ones
```

</details>

<details>
<summary><b>🔁 What happens on a click</b></summary>

```mermaid
sequenceDiagram
    participant V as Visitor
    participant E as Express
    participant DB as MongoDB
    V->>E: GET /aB3xK9q
    E->>E: Parse user agent and referrer, detect bots
    E->>DB: clicks + 1 (skips expired links)
    DB-->>E: the link
    E-->>V: 302 redirect to the destination
    E--)DB: save click record (not awaited)
```

The visitor is redirected **before** the analytics record is saved, so bookkeeping can never slow a click down.

</details>

---

## ⚡ Run it in 5 minutes

**You need:** Node.js 20.19+, Git, and a [free MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or local MongoDB). A free [Mailtrap](https://mailtrap.io) inbox catches the verification emails.

```bash
git clone https://github.com/MrFarhan-ninja/sniplink.git
cd sniplink

cd backend  && npm install && cp .env.example .env
cd ../frontend && npm install && cp .env.example .env
```

Fill in `backend/.env`. Generate each secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and use a different value for each:

```ini
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/url_shortner
ACCESS_TOKEN_SECRET=first_random_value
REFRESH_TOKEN_SECRET=second_random_value
APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173

# Dev emails (Mailtrap sandbox)
MAILTRAP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your_username
MAILTRAP_PASS=your_password
MAILTRAP_SENDER=no-reply@example.com
```

`frontend/.env` needs one line: `VITE_API_URL=http://localhost:3000`

Then start both servers in **two terminals**:

```bash
cd backend  && npm run dev     # http://localhost:3000
cd frontend && npm run dev     # http://localhost:5173
```

Open **http://localhost:5173**, sign up, click the link in your Mailtrap inbox, and start shortening. 🎉

> 💡 The server checks its settings on startup and names any variable you forgot.

---

## 📚 Go deeper

<details>
<summary><b>⚙️ Configuration reference</b></summary>

| Variable | Required | Description |
|---|:---:|---|
| `MONGO_URI` | ✅ | MongoDB connection string, with the database name |
| `ACCESS_TOKEN_SECRET` | ✅ | Signs 10-minute access tokens, and keys the visitor hash |
| `REFRESH_TOKEN_SECRET` | ✅ | Signs 7-day refresh tokens. Use a different value |
| `NODE_ENV` | | `production` enables secure cookies and serves the React build |
| `PORT` | | Defaults to `3000`. Hosts set it for you |
| `APP_URL` | | Public server URL. Short links are built from it |
| `FRONTEND_URL` | | Public frontend URL. Used for CORS and for links in emails |
| `BREVO_API_KEY` | prod | Turns on Brevo email. When set, Mailtrap is ignored |
| `MAIL_FROM_EMAIL` | prod | Sender address verified in Brevo |
| `MAIL_FROM_NAME` | | Defaults to `SnipLink` |
| `MAILTRAP_*` | dev | `HOST`, `PORT`, `USER`, `PASS`, `SENDER`. Used when there is no Brevo key |
| `VITE_API_URL` | dev | Frontend `.env`. **Leave unset in production**, where the API shares the app's URL |

</details>

<details>
<summary><b>📡 API reference</b></summary>

Auth routes use the `accessToken` cookie, which the browser sends automatically.

**Auth: `/api/auth`**

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/register` | | Create an account, send a verification email |
| `GET` | `/profileverify/:token` | | Verify the email (single use, 30 min) |
| `POST` | `/resend-verification` | | New verification link (rate limited) |
| `POST` | `/login` | | Log in and set cookies (403 if unverified) |
| `POST` | `/refresh` | cookie | Rotate the token pair |
| `POST` | `/logout` | ✅ | Revoke the session |
| `GET` | `/me` | ✅ | Current user |
| `POST` | `/forgot-password` | | Email a reset link (rate limited) |
| `POST` | `/reset-password/:token` | | Set a new password (15 min, single use) |

**Links: `/api/urls`**

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/` | optional | Create a link. Guests expire in 2 days. 30 per hour per IP |
| `GET` | `/?page=1&limit=10` | ✅ | Your links plus totals (`limit` max 50) |
| `PATCH` | `/:id/alias` | ✅ | Rename a link you own |
| `DELETE` | `/:id` | ✅ | Delete a link and its click history |
| `GET` | `/:id/analytics?days=30` | ✅ | Analytics (`days`: 7, 30 or 90) |

**Other:** `GET /:shortCode` records the click and redirects with `302`. `GET /health` returns `{"status":"ok"}`.

```bash
curl -X POST http://localhost:3000/api/urls \
  -H "Content-Type: application/json" \
  -d '{"fullUrl": "https://example.com/a/very/long/link"}'
```

</details>

<details>
<summary><b>☁️ Deploy it for free (Render + Atlas + Brevo)</b></summary>

1. **Database:** create an Atlas cluster, add a database user, and under **Network Access** allow `0.0.0.0/0` (Render's free tier has no fixed IP).
2. **Email:** create a free [Brevo](https://www.brevo.com) account, verify a sender address you own, and generate a **restricted** API key with only *Transactional email: All*.
3. **App:** on [Render](https://render.com) create a **Web Service** from your repo:

| Field | Value |
|---|---|
| Build Command | `cd frontend && npm install --include=dev && npm run build && cd ../backend && npm install` |
| Start Command | `cd backend && npm start` |
| Health Check Path | `/health` |
| Instance Type | `Free` |

4. **Environment variables:** `NODE_ENV=production`, `NODE_VERSION=22`, `MONGO_URI`, two **new** random token secrets, `APP_URL` and `FRONTEND_URL` (both set to your Render URL, no trailing slash), `BREVO_API_KEY`, `MAIL_FROM_EMAIL`.

> ⚠️ Render's free tier blocks SMTP ports, which is why production email goes through Brevo's HTTPS API.

</details>

<details>
<summary><b>🔒 Security design</b></summary>

| Concern | How it's handled |
|---|---|
| Passwords | bcrypt hashed, never returned by any query or response |
| Sessions | 10-min access + 7-day refresh tokens in `httpOnly` cookies. Refresh tokens rotate, and reusing an old one kills the session |
| Email and reset tokens | Random, stored only as SHA-256 hashes, short-lived, single use |
| After a password reset | Every session is revoked, and older access tokens are rejected |
| Account enumeration | Login, forgot-password and resend give identical answers for known and unknown emails |
| Abuse | Rate limits on email routes (5 per 15 min) and link creation (30 per hour) |
| Dangerous links | Only `http(s)` accepted. Links back to the app itself are rejected |
| Ownership | Rename, delete and analytics filter on link id **and** owner in one query |
| Visitor privacy | No raw IPs. Unique visitors use a keyed one-way hash. Referrers keep only the site name |
| Retention | Click records auto-delete after 90 days |

</details>

<details>
<summary><b>🧠 Design decisions</b></summary>

- **302, not 301.** Browsers cache a 301 forever, so repeat visits would skip the server and stop being counted.
- **Shorten first, customize after.** One step to a working link, and custom names stay tied to accounts.
- **TTL indexes, not cron jobs.** MongoDB deletes expired guest links and old clicks by itself.
- **Counter plus click records.** The counter keeps the dashboard fast. The records power analytics and expire independently.
- **Fire-and-forget analytics.** A visitor never waits on a bookkeeping write. Failures are logged and ignored.
- **One deployable service.** Cookies, CORS and short-link domains stop being problems.

</details>

<details>
<summary><b>🩺 Troubleshooting</b></summary>

| Problem | Fix |
|---|---|
| `Missing environment variables: ...` | Add them to `backend/.env` (or Render's Environment tab) |
| `MongooseServerSelectionError` | Check `MONGO_URI` (URL-encode special characters) and Atlas Network Access |
| Logged out after refresh | Production needs `NODE_ENV=production` and https. Development needs `FRONTEND_URL=http://localhost:5173` |
| CORS error | `FRONTEND_URL` must exactly match the address in the browser bar |
| `Cannot destructure ... of req.body` | `express.json()` must come **before** the routes in `app.js` |
| No verification email | Dev: check Mailtrap. Prod: look for `Brevo responded ...` in the logs, confirm the sender is verified, check spam |
| Links in emails point to `localhost` | `APP_URL` / `FRONTEND_URL` are wrong or unset |
| Analytics shows 0 | Preview bots and guest links aren't tracked. Open a link you own in a real browser |

</details>

---

## 🗺️ Roadmap

- [ ] 🎨 **New UI redesign: coming soon**
- [ ] 📱 QR code for every link
- [ ] 🌍 Country analytics (privacy-friendly GeoIP)
- [ ] 🔒 Password-protected links and custom expiry
- [ ] 🧪 Tests and CI · 🐳 Docker · 🌐 Custom domains

Got an idea? [Open an issue](https://github.com/MrFarhan-ninja/sniplink/issues).

---

## 🤝 Contributing

Fork the repo → create a branch → follow the existing layering (route → controller → service → DAO → model) → open a Pull Request. Typo fixes and bug reports are just as welcome as features. Look for **good first issue** labels.

---


##  AI Development Experience

I used the **Code0 VS Code extension** as a planning and implementation assistant while building Sniplink. For each feature I described the goal, let Code0 generate a plan (stored under `~/.code0/plans/` and linked from the repo), reviewed and approved the plan, and then let it implement the tasks. I did not accept the output blindly. After each change I read the generated code, tested it myself with real requests in the browser and API client, and fixed or adjusted whatever didn't behave as expected. Code0 sped up boilerplate and wiring. I stayed responsible for the design decisions, the testing, and understanding every line.

## 🛠️ Tasks Where I Used Code0

### 1. Authentication Middleware (JWT)

- **Prompt:** Write middleware to authenticate the user and get the user credentials.
- **How Code0 helped:** Generated the middleware that reads the token, verifies it, and attaches the user to `req`.
- **What I verified:** Requests with a valid token, a missing token, and an invalid or expired token. Protected routes return 401 when they should, and `req.user` holds the right data.
- **Outcome:** Reusable `authMiddleware` protecting private routes such as the dashboard.

### 2. Optional-Auth Middleware for the Create-Link Route

- **Prompt:** Create an optional-auth version of `authMiddleware` so the create route works for both guests and logged-in users.
- **How Code0 helped:** Produced a variant that attaches the user if a valid token exists, and otherwise lets the request continue as a guest instead of rejecting it.
- **What I verified:** Created short links as a guest (no owner saved) and as a logged-in user (link saved against my account), and checked the database records for both cases.
- **Outcome:** One create endpoint that supports both guest and authenticated users.

### 3. Navbar with Auth Actions (TanStack Router + TanStack Query)

- **Prompt:** Create a `Navbar.jsx` with dashboard, signup, login and logout, using the existing TanStack Router routes and TanStack Query auth flow.
- **How Code0 helped:** Built the navbar component and set up the query logic so the links change based on login state.
- **What I verified:** Logged-out users see Login and Signup. Logged-in users see Dashboard and Logout. Logout clears the session and the UI updates immediately, and navigation works across all routes.
- **Outcome:** A working, state-aware navbar connected to the existing auth flow.



<div align="center">

### 💛 If SnipLink helped you, a ⭐ takes two seconds and means a lot.

**[⭐ Star it](https://github.com/MrFarhan-ninja/sniplink)** · **[👀 Watch for the redesign](https://github.com/MrFarhan-ninja/sniplink/subscription)** · **[🍴 Fork it](https://github.com/MrFarhan-ninja/sniplink/fork)**

Built with care by [Farhan Ali Khan](https://github.com/MrFarhan-ninja) · [LinkedIn](https://www.linkedin.com/in/farhan-ali-khan-4024122a5/)

</div>
