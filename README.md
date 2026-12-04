# TechNova Solutions — Software Agency Platform

A production-oriented software development agency platform with a public marketing site and a private content/inquiry dashboard.

The brand name is configurable through website settings, so the same codebase can be white-labelled for another agency.

---

## What is included

### Public website

- Home, About, Services listing and detail, Portfolio listing and detail, Blog listing and detail, Contact, Privacy, Terms and a custom 404 page.
- Responsive, mobile-first layout using the dark violet visual system (`#09090F`, `#171321`, `#7C3AED`, `#A78BFA`).
- Content is loaded from the backend. No sample projects, testimonials, client logos or statistics are shipped.
- Contact inquiry form with client and server validation, service selection, budget range, timeline, privacy consent, honeypot and minimum-fill-time spam protection.
- SEO title/description/canonical/Open Graph/Twitter metadata, JSON-LD, `sitemap.xml`, `robots.txt` and a build-time metadata shell for important public routes.
- Accessible focus states, reduced-motion support and semantic landmarks.

### Admin dashboard

- JWT-protected admin area with role-aware navigation.
- Real database dashboard counts only: inquiries, services, projects, articles and testimonials.
- Inquiry management: search, status filter, pagination, detail view, status updates, internal notes and `SUPER_ADMIN`-only deletion.
- Full CRUD for services, portfolio projects, blog articles, blog categories and testimonials.
- Website settings grouped by brand, contact, social, footer, SEO and legal fields.
- Image uploads through Cloudinary when configured, with a local `/uploads` fallback.
- Audit log for administrative actions.

### Backend

- Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA, Bean Validation, Spring Mail, Flyway and PostgreSQL 17.
- UUID primary keys, indexes, created/updated timestamps and schema validation through Hibernate.
- JWT access tokens (short-lived, in memory on the client) plus rotating refresh tokens stored as hashes in the database.
- Refresh token delivered in an `HttpOnly` cookie scoped to `/api/v1/auth`; no tokens in `localStorage` or `sessionStorage`.
- BCrypt password hashing. No public admin registration.
- Initial `SUPER_ADMIN` seeded once from environment variables.
- Fail-safe inquiry email notifications: the inquiry is committed first and email failures never lose it.
- In-memory rate limiting for public inquiry submissions and login attempts.

---

## Architecture

```text
Browser
  │
  ├── React + TypeScript SPA (Vite)
  │      ├── public pages
  │      └── /admin protected area
  │
  └── HTTPS / reverse proxy
         ├── /            → static frontend build
         ├── /api/**      → Spring Boot API
         └── /uploads/**  → uploaded media
                              │
                              ├── PostgreSQL 17 (Flyway-managed schema)
                              ├── SMTP (optional)
                              └── Cloudinary (optional)
```

This is a modular monolith. The backend is split into packages by business capability (`servicecatalog`, `portfolio`, `blog`, `inquiry`, `testimonial`, `settings`, `dashboard`, `upload`, `email`, `security`, `user`, `audit`) rather than into separate services.

---

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 3.4, React Router 7, Axios, React Hook Form, Zod, Framer Motion, Lucide |
| Backend | Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA, Bean Validation, Spring Mail, Flyway, Maven |
| Database | PostgreSQL 17 |
| Auth | JWT access token + rotating refresh token, BCrypt |
| Media | Cloudinary or local filesystem fallback |
| Testing | JUnit 5, Mockito, Testcontainers PostgreSQL, Vitest, Testing Library |
| Delivery | Docker, Docker Compose, Nginx |

---

## Repository layout

```text
technova-solutions/
├── backend/
│   ├── src/main/java/com/company/agency/   # application code
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/V1__initial_schema.sql
│   ├── src/test/                            # unit + integration tests
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   ├── pages/public/
│   │   ├── pages/admin/
│   │   ├── test/
│   │   └── types/
│   ├── scripts/prerender.mjs
│   ├── public/robots.txt
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docs/
│   ├── api.md
│   ├── deployment.md
│   └── backup-restore.md
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Prerequisites

- Java 21
- Maven 3.9+ (or the Maven wrapper if you add one)
- Node.js 22+ and npm 10+
- Docker Desktop or another Docker engine with Compose v2
- PostgreSQL 17 is provided by Docker Compose; a local PostgreSQL 17 installation also works.

---

## Quick start — local application + Dockerized database

This is the recommended development mode: Java and Vite run on the host, PostgreSQL runs in Docker.

### 1. Configure the environment

From the repository root:

```bash
cp .env.example .env
```

Edit `.env` and set at least:

- `POSTGRES_PASSWORD` — a long random password.
- `DB_PASSWORD` — must match `POSTGRES_PASSWORD` when using the Docker database.
- `JWT_SECRET` — at least 32 random characters. Generate with `openssl rand -base64 48`.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` — the first `SUPER_ADMIN` account.
- `DB_HOST=localhost` for host-based backend runs.
- `PUBLIC_BASE_URL`, `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS` — `http://localhost:5173` for local development.
- `COOKIE_SECURE=false` for local HTTP; set it to `true` behind HTTPS in production.

The backend loads the root `.env` automatically through `spring.config.import`. Environment variables set by the operating system or Docker take precedence.

### 2. Start PostgreSQL

```bash
docker compose up -d db
docker compose ps
```

The database is bound to `127.0.0.1` only and has a `pg_isready` health check.

### 3. Start the backend

```bash
cd backend
mvn spring-boot:run
```

Flyway applies `V1__initial_schema.sql` on first start. Hibernate then validates the schema (`ddl-auto: validate`). The API is available at `http://localhost:8080`.

Check health:

```bash
curl http://localhost:8080/actuator/health
```

The expected response is `{"status":"UP"}`. Mail health is intentionally disabled because email is optional.

### 4. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

The Vite dev server proxies `/api` and `/uploads` to `http://localhost:8080`, so the browser sees a same-origin application.

### 5. Sign in to the admin area

Open `http://localhost:5173/admin/login` and use the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values from `.env`.

The seeder creates a `SUPER_ADMIN` only when no administrator exists. It never overwrites an existing account.

---

## Quick start — full Docker Compose stack

This mode builds and runs the database, backend and frontend together. Nginx serves the SPA and proxies `/api` and `/uploads` to the backend.

Before starting, set values appropriate for the Docker stack in `.env`. The frontend is published on `FRONTEND_PORT` (safe default **8088**; **host port 80 can be unavailable on Windows**); align public URLs to the same origin (full-stack is same-origin, so CORS is not strictly required, but keep them consistent):

```dotenv
FRONTEND_PORT=8088
PUBLIC_BASE_URL=http://localhost:8088
FRONTEND_URL=http://localhost:8088
CORS_ALLOWED_ORIGINS=http://localhost:8088
COOKIE_SECURE=false                   # set true behind HTTPS
```

For a real deployment, use your HTTPS domain, `FRONTEND_PORT` as needed, and set `COOKIE_SECURE=true`. `FRONTEND_PORT` only affects Docker full-stack mode; local Vite dev uses **5173**; backend uses **8080**. `.env` is not committed. **Compose derives the `VITE_SITE_URL` build arg from `PUBLIC_BASE_URL`** (and rebuilds the frontend to apply it); local Vite reads `VITE_SITE_URL` directly.

Start the full stack:

```bash
docker compose --profile full up -d --build
```

Check container health:

```bash
docker compose --profile full ps
```

Open `http://localhost:8088` (i.e. `http://localhost:${FRONTEND_PORT}`; `FRONTEND_PORT=8088` by default). The admin area is at `http://localhost:8088/admin/login`.

Stop the stack without deleting data:

```bash
docker compose --profile full down
```

Delete containers **and** database/uploads volumes only when you intend to destroy the data:

```bash
docker compose --profile full down -v
```

### Docker commands & troubleshooting

```bash
docker compose config -q                                # validate compose + env, no output, no secrets
docker compose --profile full config -q                 # validate full-stack render incl. FRONTEND_PORT
# NOTE: plain `docker compose config` prints RESOLVED `.env` secrets to stdout; use `-q`, or `... config 2>$null | Select-String`.
docker compose ps                                        # container health
docker compose --profile full ps
docker compose logs -f backend                           # backend logs
docker compose logs -f frontend                          # nginx logs
docker compose up -d db                                  # PostgreSQL only (Mode 1)
docker compose up -d db --wait                           # wait for health
docker compose --profile full up -d --build              # full stack
docker compose --profile full build                      # build images only
docker compose --profile full down                       # stop; keep volumes

# Database
docker exec technova-postgres pg_isready -U agency_user -d software_agency_db
docker exec -it technova-postgres psql -U agency_user -d software_agency_db
docker exec technova-postgres psql -U agency_user -d software_agency_db -c "select version, description, success from flyway_schema_history order by installed_rank;"

# Backend health (full-stack backend is NOT host-published; query inside the container)
docker exec technova-backend wget -qO- http://127.0.0.1:8080/actuator/health
# In Mode 1 (backend on host): curl http://localhost:8080/actuator/health
```

- **Windows port `80` bind error** (`bind ... forbidden`, `An attempt was made to access a socket in a way forbidden`, `winnat`, admin): set **`FRONTEND_PORT=8088`** (and `PUBLIC_BASE_URL/FRONTEND_URL/CORS_ALLOWED_ORIGINS` to `http://localhost:8088`); host port `80` is often reserved/blocked. `$env:FRONTEND_PORT='8088'; docker compose --profile full up -d`. Check `Get-NetTCPConnection -LocalPort 80 -State Listen`.
- **`.env`:** keep secrets out of source control; `.env` is gitignored; template `.env.example`. Don't overwrite an existing `.env`. Required `POSTGRES_PASSWORD`,`JWT_SECRET`,`ADMIN_EMAIL`,`ADMIN_PASSWORD`. Generate `openssl rand -base64 48` (or PowerShell `[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48))`).
- **API docs in Docker:** `/swagger-ui.html`,`/v3/api-docs`,`/actuator/*` are **not** proxied by Nginx; use the backend directly (`http://localhost:8080` in Mode 1) or `docker exec technova-backend wget -qO- http://127.0.0.1:8080/actuator/health`. `/api/v1/**` + `/uploads/**` **are** proxied at `http://localhost:8088`. See **[API reference](docs/api.md)** + **[Postman collection](postman/)**.

---

## Environment variables

### Database

| Variable | Purpose | Default |
| --- | --- | --- |
| `POSTGRES_DB` | Database name | `software_agency_db` |
| `POSTGRES_USER` | Database user | `agency_user` |
| `POSTGRES_PASSWORD` | Database password; required | — |
| `POSTGRES_PORT` | Host port for PostgreSQL, bound to loopback `127.0.0.1` | `5432` |
| `DB_HOST` | Backend database host; **`localhost` when backend runs on host (Mode 1); `db` inside Docker Compose (Mode 2)** | `localhost` (app) / `db` (compose) |
| `DB_PORT` | Backend database port | `5432` |
| `DB_NAME` | Backend database name | `software_agency_db` |
| `DB_USER` | Backend database user | `agency_user` |
| `DB_PASSWORD` | Backend database password; required | — |

### Authentication

| Variable | Purpose | Default |
| --- | --- | --- |
| `JWT_SECRET` | HMAC signing secret, 32+ characters; required | — |
| `JWT_ACCESS_TTL_SECONDS` | Access-token lifetime | `900` (15 minutes) |
| `JWT_REFRESH_TTL_DAYS` | Refresh-token lifetime | `7` |
| `JWT_ISSUER` | JWT issuer claim | `technova-solutions` |
| `COOKIE_SECURE` | Send refresh cookie over HTTPS only | `false` |
| `COOKIE_SAME_SITE` | Refresh cookie SameSite policy | `Lax` |

### Initial administrator

| Variable | Purpose |
| --- | --- |
| `ADMIN_EMAIL` | First administrator email; required for seeding |
| `ADMIN_PASSWORD` | First administrator password; required for seeding; must satisfy the password policy |
| `ADMIN_NAME` | Display name for the first administrator |

The seeder runs once. To create additional administrators, insert them through a trusted operational process; there is no public registration endpoint.

### Public URLs and CORS

| Variable | Purpose | Local default |
| --- | --- | --- |
| `FRONTEND_URL` | Public frontend URL used in links and notifications | `http://localhost:5173` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated browser origins allowed to call the API directly | `http://localhost:5173` |
| `PUBLIC_BASE_URL` | Canonical public base URL used in emails and generated links | `http://localhost:5173` (local) / `http://localhost:8088` (full-stack) |

When using the Vite proxy or the Nginx proxy, API calls are same-origin, so CORS is not involved. Keep the values aligned with the URL users actually open.

### Ports

| Component | Port | Notes |
| --- | --- | --- |
| Frontend (Vite dev) | **5173** | `npm run dev`; proxies `/api`,`/uploads`→`http://localhost:8080` |
| Frontend (Docker full-stack) | `${FRONTEND_PORT:-8088}` → container `80` | `FRONTEND_PORT=8088`; app `http://localhost:8088`, admin `…/admin/login`; **host port 80 often blocked on Windows** |
| Backend | **8080** | `server.port`; API `/api/v1`; health `/actuator/health`; **in full-stack Docker `8080` is `expose`d, not host-published**; inside Compose `http://backend:8080`; `/actuator`,`/v3`,`/swagger-ui` not proxied by Nginx |
| PostgreSQL | `${POSTGRES_PORT:-5432}` → `5432` | bound `127.0.0.1` only; `technova-postgres`; inside Compose `db:5432` |

### Frontend port

| Variable | Purpose | Default |
| --- | --- | --- |
| `FRONTEND_PORT` | Host port for the Nginx frontend container in full-stack Docker | `8088` |

### Email (optional)

| Variable | Purpose | Default |
| --- | --- | --- |
| `MAIL_ENABLED` | Enable outbound email | `false` |
| `MAIL_HOST` | SMTP host | — |
| `MAIL_PORT` | SMTP port | `587` |
| `MAIL_USERNAME` | SMTP username | — |
| `MAIL_PASSWORD` | SMTP password | — |
| `MAIL_FROM` | From address | `no-reply@example.com` |
| `MAIL_ADMIN_TO` | Admin notification recipient | — |
| `MAIL_SMTP_AUTH` | SMTP authentication | `true` |
| `MAIL_STARTTLS` | STARTTLS | `true` |

Email is fail-safe: the inquiry is committed before the async email listener runs. If SMTP is unavailable, the inquiry remains in the dashboard and the failure is logged.

### Cloudinary (optional)

| Variable | Purpose | Default |
| --- | --- | --- |
| `CLOUDINARY_ENABLED` | Use Cloudinary instead of local uploads | `false` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | — |
| `CLOUDINARY_API_KEY` | Cloudinary API key | — |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | — |
| `CLOUDINARY_FOLDER` | Upload folder | `technova` |
| `UPLOAD_DIR` | Local upload directory | `./uploads` |

Local uploads are served from `/uploads/**`. In Docker, the `uploads_data` volume keeps them across container restarts. For multi-instance deployments, use Cloudinary or shared object storage.

### Frontend build

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_URL` | API base path | `/api/v1` |
| `VITE_SITE_URL` | Canonical site URL used by metadata | `http://localhost` |
| `VITE_SITE_NAME` | Site name used by metadata | `TechNova Solutions` |

---

## Database

- PostgreSQL 17.
- Migrations live in `backend/src/main/resources/db/migration`.
- Flyway is the only mechanism that creates or changes schema objects.
- Hibernate runs with `ddl-auto: validate`, so a schema mismatch fails startup instead of silently changing data.
- The initial migration seeds 10 services, 4 generic blog categories and default site settings.
- It intentionally seeds **no** projects, testimonials or blog posts. Publish only real, verified content.

### Useful database commands

```bash
# Open psql in the running container
docker exec -it technova-postgres psql -U agency_user -d software_agency_db

# List tables
\dt

# Inspect applied migrations
select version, description, success from flyway_schema_history;
```

---

## API overview

All API responses use a consistent envelope:

```json
{
  "success": true,
  "data": {},
  "message": "Optional message",
  "timestamp": "2026-12-03T11:33:39Z"
}
```

Public endpoints:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/services` | Published services |
| `GET` | `/api/v1/services/{slug}` | Service detail |
| `GET` | `/api/v1/projects` | Published projects, paginated |
| `GET` | `/api/v1/projects/featured` | Featured published projects |
| `GET` | `/api/v1/projects/{slug}` | Project detail |
| `GET` | `/api/v1/blog` | Published articles, paginated |
| `GET` | `/api/v1/blog/featured` | Featured published articles |
| `GET` | `/api/v1/blog/categories` | Blog categories |
| `GET` | `/api/v1/blog/{slug}` | Article detail |
| `GET` | `/api/v1/testimonials` | Published testimonials |
| `GET` | `/api/v1/settings/public` | Public website settings |
| `POST` | `/api/v1/inquiries` | Submit an inquiry |

Authentication:

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Sign in; returns an access token and sets the refresh cookie |
| `POST` | `/api/v1/auth/refresh` | Rotate the refresh token and return a new access token |
| `POST` | `/api/v1/auth/logout` | Revoke the refresh token and clear the cookie |
| `GET` | `/api/v1/auth/me` | Current administrator |

Admin endpoints (Bearer access token, `ADMIN` or `SUPER_ADMIN`):

| Area | Paths |
| --- | --- |
| Dashboard | `GET /api/v1/admin/dashboard` |
| Inquiries | `GET /api/v1/admin/inquiries`, `GET /{id}`, `PATCH /{id}/status`, `PATCH /{id}/notes`, `DELETE /{id}` (SUPER_ADMIN only) |
| Services | `GET/POST /api/v1/admin/services`, `GET/PUT/DELETE /{id}` |
| Projects | `GET/POST /api/v1/admin/projects`, `GET/PUT/DELETE /{id}` |
| Blog articles | `GET/POST /api/v1/admin/blog`, `GET/PUT/DELETE /{id}` |
| Blog categories | `GET/POST /api/v1/admin/blog/categories`, `PUT/DELETE /{id}` |
| Testimonials | `GET/POST /api/v1/admin/testimonials`, `GET/PUT/DELETE /{id}` |
| Settings | `GET/PUT /api/v1/admin/settings` (writes are SUPER_ADMIN only) |
| Uploads | `POST /api/v1/admin/uploads` |

Interactive API documentation is available at `/swagger-ui.html` and the OpenAPI JSON at `/v3/api-docs`.

See [docs/api.md](docs/api.md) for request/response examples and error conventions.

---

## Security model

- Access tokens are short-lived and kept in memory by the Axios client. They are never written to `localStorage` or `sessionStorage`.
- Refresh tokens are random opaque values stored hashed in the database. The raw token is sent only in an `HttpOnly` cookie scoped to `/api/v1/auth`.
- Refresh tokens rotate on every refresh; reuse of an old token revokes the session family.
- Passwords are hashed with BCrypt.
- Admin routes require `ROLE_ADMIN` or `ROLE_SUPER_ADMIN`.
- Settings writes and inquiry deletion require `SUPER_ADMIN`.
- Login and public inquiry endpoints are rate limited in memory.
- CORS is restricted to configured origins.
- Uploads are restricted to images, validated by content type and size, and served from a dedicated path.
- Security headers are applied by Spring Security and Nginx.
- Audit entries are written for administrative actions and inquiry creation.

Important deployment notes:

- Set `COOKIE_SECURE=true` and serve the app over HTTPS in production.
- The in-memory rate limiter is suitable for a single backend instance. Use Redis (or another shared store) before scaling horizontally.
- Local uploads are stored on a Docker volume. Use Cloudinary or shared object storage for multiple backend instances.
- Never commit `.env`. Rotate `JWT_SECRET` to invalidate all sessions.

---

## SEO and prerendering

The app is a client-rendered SPA, but important public routes get a build-time HTML metadata shell:

- Unique `<title>`, description, canonical URL, Open Graph, Twitter and robots tags.
- Detail routes for services, projects and articles are included when the API is reachable at build time.
- `sitemap.xml` and `robots.txt` are generated in `frontend/dist`.
- `/admin` is disallowed in `robots.txt` and admin pages use `noindex`.

The generator is `frontend/scripts/prerender.mjs` and runs as part of `npm run build`. It is dependency-free and deliberately fail-open: if the API is unavailable, the static routes are still generated and the build succeeds.

To include dynamic detail routes in a CI build, make the API reachable and set `PRERENDER_API_URL` (defaults to `http://localhost:8080/api/v1`).

---

## Testing

### Backend

```bash
cd backend
mvn test
```

The suite includes unit tests and Testcontainers-based integration tests against PostgreSQL. It covers authentication, refresh rotation, public APIs, inquiry submission, admin inquiry operations, validation and utility behavior.

### Frontend

```bash
cd frontend
npm run typecheck
npm test
```

Vitest + Testing Library cover the article renderer, contact-form validation, SEO head management and utility functions.

### Production build

```bash
cd frontend
npm run build
```

This runs TypeScript checking, the Vite production build and the metadata prerender step.

---

## Operations

- [Deployment guide](docs/deployment.md)
- [Backup and restore](docs/backup-restore.md)
- Health endpoint: `GET /actuator/health` (liveness/readiness groups enabled).
- Logs: Docker Compose logs with `docker compose logs -f backend`; local backend logs to the terminal.
- Audit log: `audit_logs` table.

### Common issues

**Backend starts but database validation fails.**  
Flyway must be allowed to apply the migration. Check `DB_*` values and that PostgreSQL is healthy.

**Inquiries return 403 “Invalid CORS request”.**  
The browser origin is not in `CORS_ALLOWED_ORIGINS`. Use the Vite/Nginx proxy (same-origin) or add the exact scheme, host and port.

**Login succeeds but the dashboard immediately signs out.**  
The refresh cookie may be blocked by `COOKIE_SECURE=true` on plain HTTP, or the frontend/backend are on different sites with `SameSite=Lax`. Use HTTPS in production and keep the API on the same site.

**Email is not delivered.**  
Set `MAIL_ENABLED=true` and all SMTP values. Inquiries are still stored when email is disabled or fails.

**Images upload but do not appear.**  
Check that `/uploads/**` is proxied and that the `uploads_data` volume is mounted. With Cloudinary enabled, verify the cloud name, key and secret.

**Frontend container fails to start: port bind on `0.0.0.0:80`.**  
On Windows, host port `80` may be reserved or require admin. Set `FRONTEND_PORT=8088` (and align `PUBLIC_BASE_URL`/`FRONTEND_URL`/`CORS_ALLOWED_ORIGINS` to `http://localhost:8088`). Check `Get-NetTCPConnection -LocalPort 80 -State Listen`.

---

## Content policy

This repository ships only structural seed data:

- 10 service definitions.
- 4 generic blog categories.
- Default website settings.

It does not ship fabricated projects, testimonials, client logos, statistics or blog posts. Populate those through the admin dashboard only when the content is real and you have permission to publish it.

---

## Deliverables

- Complete React + TypeScript + Vite + Tailwind frontend (public site + admin dashboard). 
- Complete Java 21 + Spring Boot 3.5 modular-monolith backend. 
- PostgreSQL 17 schema + **Flyway** migration (`V1__initial_schema.sql`). 
- Docker Compose (`docker-compose.yml`), backend + frontend **Dockerfile**s, Nginx, `.dockerignore`, `.env.example`, `FRONTEND_PORT`. 
- Admin authentication (JWT + rotating HttpOnly refresh, BCrypt, `ADMIN`/`SUPER_ADMIN`, env-seeded admin). 
- Inquiry & quotation system (spam protection, rate limiting, statuses, internal notes, `inquiry_services`, **fail-safe email**). 
- Portfolio management, blog + categories, testimonials, website settings, dashboard, audit log, **Cloudinary + local upload**. 
- **API documentation:** interactive **Swagger UI** `/swagger-ui.html`, **OpenAPI** `/v3/api-docs`, **[docs/api.md](docs/api.md)**, **[Postman collection](postman/technova-solutions.postman_collection.json) + [environment template](postman/technova-solutions.postman_environment.json) + [postman/README](postman/README.md)**. 
- Automated tests (backend JUnit5/Mockito/Testcontainers; frontend Vitest + Testing Library). 
- **[Deployment guide](docs/deployment.md)**, **[backup & restore](docs/backup-restore.md)**, **[verification report](docs/verification.md)**, **[README](README.md)**, Docker startup + troubleshooting. 
- SEO + prerendering, sitemap, robots, structured data. 

---

## License

Proprietary. All rights reserved unless a separate license is agreed in writing.
