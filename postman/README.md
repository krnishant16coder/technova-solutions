# Postman

API testing for **TechNova Solutions** (`/api/v1`, Postman Collection **v2.1.0**). Recovered/recreated artifact — see project `docs/api.md`, **Swagger UI** at `{{backendUrl}}/swagger-ui.html`, and **OpenAPI** at `{{backendUrl}}/v3/api-docs` (also `docs/api.md`; `docs/api.md` has been corrected to match the code; notes below re-state accurately).

## Files

- `technova-solutions.postman_collection.json` — collection (folders: **Auth**, **Public**, **Admin**, **Operational**).
- `technova-solutions.postman_environment.json` — local environment template. **No real secrets.**

## Use

1. Postman → **Import** both files.
2. Select environment **TechNova Solutions Local**.
3. Set `adminEmail` + `adminPassword` to your seeded admin (`.env` `ADMIN_EMAIL` / `ADMIN_PASSWORD`; never commit real values; the template ships placeholders). `adminPassword`/`accessToken` are marked `secret`.
4. Run **Auth → Login** first; it saves `{{accessToken}}`. Admin requests inherit Bearer `{{accessToken}}`. **Refresh/Logout** use Postman's cookie jar (HttpOnly `technova_refresh`, path `/api/v1/auth`, `SameSite=Lax`; enable Postman **cookie interceptor** / store cookies if your setup requires).
5. Convenience scripts save `{{serviceId}}`, `{{serviceSlug}}`, `{{inquiryId}}`, set `{{formStartedAt}}`.

## Variables

- `{{baseUrl}}` — `/api/v1` root. Full Docker stack: `http://localhost:8088` (nginx proxies `/api`,`/uploads`). Host backend: `http://localhost:8080`.
- `{{backendUrl}}` — backend root for `/actuator`, `/v3/api-docs`, `/swagger-ui.html`: `http://localhost:8080`. **Full Docker mode does not publish backend `8080` on the host**; check `docker exec technova-backend wget -qO- http://127.0.0.1:8080/actuator/health`, run **Mode 1** (host backend), or add `"8080:8080"`. nginx does **not** proxy `/actuator` or `/v3` at `{{baseUrl}}`.
- `{{accessToken}}`, `{{serviceId}}`, `{{serviceSlug}}`, `{{projectId}}`, `{{projectSlug}}`, `{{inquiryId}}`, `{{blogId}}`, `{{blogSlug}}`, `{{categoryId}}`, `{{testimonialId}}`, `{{formStartedAt}}`.

## Notes (verified against code)

- **Auth response field is `expiresIn`, not `expiresInSeconds`.** (`docs/api.md` has been corrected.) `data.accessToken`, `data.expiresIn`, `data.user{id,email,fullName,role}`. Access token in memory; never `localStorage`. Public admin registration: none.
- **Roles:** `ADMIN`, `SUPER_ADMIN`. Content CRUD `ADMIN`+`SUPER_ADMIN`. **SUPER_ADMIN only:** `DELETE /admin/inquiries/{id}`, `PUT /admin/settings`. Unknown settings keys rejected; keys dot-namespaced.
- **Inquiry statuses (actual `InquiryStatus` enum):** `NEW`, `CONTACTED`, `IN_DISCUSSION`, `PROPOSAL_SENT`, **`CONVERTED`, `REJECTED`, `CLOSED`**. (`docs/api.md` has been corrected; earlier `WON`/`LOST`/`SPAM` was inaccurate.)
- **Submit inquiry** `POST /api/v1/inquiries` (201): `consent=true`; `projectDescription` 30–5000; `expectedTimeline`; `budgetCurrency` `INR|USD|EUR|GBP|AUD|CAD|SGD|AED`; `source` `WEBSITE|CONTACT|REFERRAL|OTHER`; honeypot `website` empty; **`serviceIds` required: at least one published service id, up to 10 (`@Size(max=10)`; ids must exist and be published);** `formStartedAt` epoch ms — optional server-side, but **if present** must be ≥2.5s old & <2 days (`docs/api.md` has been corrected); `budgetMax >= budgetMin`; rate limit 5/IP/hr + 3/email/day; inquiry committed before email; email failure never loses it.
- **Pagination** envelope `data`: `content`,`page`,`size`,`totalElements`,`totalPages`,`first`,`last`. **Responses** `success`,`data`,`message`,`timestamp`; errors `success=false`,`message`,`code`,`timestamp`,`fieldErrors`,`retryAfterSeconds`,`Retry-After`.
- **Uploads:** `multipart/form-data` `file`; JPEG/PNG/WebP/GIF; ≤5MB; Cloudinary or local `/uploads`.
- **Full Docker URLs:** app `http://localhost:8088`, admin `http://localhost:8088/admin/login`; **`FRONTEND_PORT=8088`** (`.env.example` + Compose default; don't overwrite an existing `.env`). **`FRONTEND_PORT`** `8088` on this Windows host (port 80 binding fails).

No secrets are embedded in this collection; no fake projects, testimonials, client names, or statistics.
