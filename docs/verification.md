# Verification report

Date: 2026-12-04  
Environment: Windows, Docker Desktop 29.9.2, Docker Compose v5.6.1, PostgreSQL 17, Java 21, Node 22

This report records what was actually executed against the current codebase. It is not a checklist of intentions.

---

## 1. Automated tests

| Suite | Command | Result |
| --- | --- | --- |
| Backend unit + integration tests | `mvn -B test` | **31 passed**, 0 failures, 0 errors, 0 skipped |
| Frontend type check | `npm run typecheck` | **passed** |
| Frontend unit tests | `npm test` | **11 passed** across 4 test files |
| Frontend production build | `npm run build` | **passed** (TypeScript, Vite, metadata prerender) |
| Docker image builds | `docker compose --profile full build` | **passed** |

The backend integration tests use Testcontainers PostgreSQL 17. The suite covers authentication, refresh-token rotation, public APIs, inquiry submission, admin inquiry operations, validation and utility behavior.

---

## 2. Full-stack Docker verification

The full stack was started from a production-style environment:

- `SPRING_PROFILES_ACTIVE=prod`
- `PUBLIC_BASE_URL=http://localhost:8088`
- `FRONTEND_URL=http://localhost:8088`
- `CORS_ALLOWED_ORIGINS=http://localhost:8088,http://127.0.0.1:8088`
- `FRONTEND_PORT=8088`

Container state:

| Container | State |
| --- | --- |
| `technova-postgres` | Up, healthy |
| `technova-backend` | Up, healthy |
| `technova-frontend` | Up, healthy, published on `8088` |

Backend checks:

- `/actuator/health` returns `UP`.
- `/actuator/health/readiness` returns `UP`.
- Flyway validated and applied migration `V1__initial_schema.sql`.
- Hibernate schema validation passed at startup.
- No errors, 500s, 502s or 504s in the recent backend/frontend logs.

Database after verification:

| Table | Count |
| --- | --- |
| Services | 10 |
| Projects | 0 |
| Blog posts | 0 |
| Categories | 4 |
| Testimonials | 0 |
| Inquiries | 0 |

The zero counts for projects, posts, testimonials and inquiries are intentional: no fabricated content is shipped, and every test record was cleaned up.

---

## 3. Browser end-to-end checks

A headless Chrome suite ran against `http://127.0.0.1:8088`, through the production Nginx proxy.

Result: **25/25 checks passed**

Covered:

- All public routes: home, about, services, service detail, portfolio, blog, contact, privacy, terms and 404.
- Services are loaded from the API.
- No fabricated client logos.
- Contact form submits successfully and returns a reference.
- Admin login reaches the dashboard.
- No access token or refresh token is present in `localStorage` or `sessionStorage`.
- The refresh cookie restores the admin session.
- Admin pages load for inquiries, services, projects, blog, blog categories, testimonials and settings.
- The submitted inquiry is visible to the admin.
- The disposable inquiry is deleted at the end.

---

## 4. Admin API CRUD checks

A separate API suite exercised the admin write paths through Nginx.

Result: **27/27 checks passed**

Covered:

- Unauthenticated admin requests are rejected with `401`.
- Dashboard returns real database counts.
- Blog category create, update and delete.
- Blog article create, publish, public read, update and delete.
- Service create, public read, update, unpublish and delete.
- Unpublished services are hidden from the public API with `404`.
- Project create, public read, update and delete.
- Testimonial create, public read, update, unpublish and delete.
- Settings read, update, public reflection and restore.
- All temporary records were removed.

---

## 5. SEO checks

Build-time metadata shells are generated for the eight static public routes. When the API is reachable during the build, service, project and article detail routes are also included.

Verified static shells:

- `/` — unique title, description, canonical, Open Graph, robots.
- `/about` — unique metadata.
- `/services` — unique metadata.
- `/portfolio` — unique metadata.
- `/blog` — unique metadata.
- `/contact` — unique metadata.
- `/privacy` — unique metadata.
- `/terms` — unique metadata.
- `sitemap.xml` and `robots.txt` are generated.
- `/admin` is disallowed in `robots.txt`.

Runtime checks on the production stack confirmed that client-side SEO is also correct for detail pages. For example, `/services/web-development` sets its own title, description, canonical (`http://localhost:8088/services/web-development`), Open Graph title and JSON-LD after JavaScript runs.

Known limitation: the Docker frontend build does not have access to the backend API, so detail-page-specific **pre-JavaScript** shells are not generated inside the image. Static routes are fully prerendered; detail routes use the SPA shell and then set metadata in React. To generate detail shells at build time, build with the API reachable and set `PRERENDER_API_URL` (for example in CI before `npm run build`).

---

## 6. Security and data checks

Confirmed:

- Access tokens are short-lived and held in memory only.
- Refresh tokens are stored hashed and delivered in an `HttpOnly` cookie scoped to `/api/v1/auth`.
- Refresh tokens rotate; the browser E2E confirmed session restoration.
- BCrypt password hashing is used.
- Admin endpoints require `ADMIN` or `SUPER_ADMIN`.
- Settings writes and inquiry deletion require `SUPER_ADMIN`.
- Public inquiry submission is rate limited and protected by consent, honeypot and minimum fill time.
- Inquiry persistence happens before the async email listener, so email failure cannot lose an inquiry.
- The database port is bound to `127.0.0.1` only.
- Backend and frontend containers run with health checks.

---

## 7. What must change before public hosting

The application is functionally ready, but the current `.env` is a development configuration. Before exposing it publicly:

1. **Use a fresh production database and set the final admin password before the first boot.** The seeder creates the first `SUPER_ADMIN` only when no admin exists. Changing `ADMIN_PASSWORD` later does not update the existing account, and there is no in-app password-change screen. If the password must be rotated later, update the stored BCrypt hash directly or recreate the administrator.
2. **Set real public URLs.**
   ```dotenv
   PUBLIC_BASE_URL=https://your-domain.example
   FRONTEND_URL=https://your-domain.example
   CORS_ALLOWED_ORIGINS=https://your-domain.example
   FRONTEND_PORT=8088   # or 80 behind a reverse proxy
   ```
   Rebuild the frontend after changing `PUBLIC_BASE_URL` so canonical URLs and metadata use the real domain:
   ```bash
   docker compose --profile full up -d --build
   ```
3. **Set `SPRING_PROFILES_ACTIVE=prod`.**
4. **Set `COOKIE_SECURE=true` and serve the site over HTTPS.** The refresh cookie must not travel over plain HTTP in production.
5. **Use strong, unique secrets.** Replace the development `POSTGRES_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Never commit `.env`.
6. **Configure email if you want notifications.** Set `MAIL_ENABLED=true` and the SMTP values. With email disabled, inquiries are still stored safely, but no admin/customer emails are sent.
7. **Decide on media storage.** Local uploads work on a single host via the `uploads_data` volume. Use Cloudinary for multiple backend instances or shared object storage.
8. **Put TLS in front of the stack.** The bundled Nginx serves HTTP only. Terminate TLS with Caddy, Traefik, a cloud load balancer or a front Nginx instance, and set `COOKIE_SECURE=true`.
9. **Back up the database and uploads volume.** See [backup-restore.md](backup-restore.md). Test a restore before launch.
10. **Keep the database private and review exposure.** The Compose file binds PostgreSQL to loopback. Do not publish the backend port publicly; route traffic through the frontend proxy.
11. **Consider disabling Swagger/Actuator in production.** Nginx does not proxy `/swagger-ui.html`, `/v3/api-docs` or `/actuator/**`, but if you expose the backend directly, disable or restrict them.
12. **Add real content and contact details.** The repository intentionally ships no projects, testimonials or blog posts, and the company email, phone, address, logo and social links are blank. Populate them in **Admin → Settings** and publish only verified content through the admin area.

---

## 8. Known non-blocking limitations

- The public JavaScript bundle is approximately 696 kB minified / 220 kB gzipped. It works, but further route-level code splitting would improve first-load performance.
- The in-memory rate limiter is per backend instance. Use a shared store such as Redis before scaling horizontally.
- Bulk/automated backups and external monitoring are documented but not scheduled by the repository.
- Detail-page metadata shells in the Docker image require an API reachable at build time, as noted above.
