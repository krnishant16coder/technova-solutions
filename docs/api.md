# API reference

Base URL: `/api/v1`

All responses are JSON. Authenticated admin requests use:

```http
Authorization: Bearer <access-token>
```

Interactive documentation is available at `/swagger-ui.html`; the OpenAPI document is at `/v3/api-docs`.

---

## Response envelope

Successful responses:

```json
{
  "success": true,
  "data": {},
  "message": "Optional human-readable message",
  "timestamp": "2026-12-03T11:33:39.593Z"
}
```

Errors:

```json
{
  "success": false,
  "message": "One or more fields are invalid.",
  "code": "VALIDATION_FAILED",
  "timestamp": "2026-12-03T11:33:39.593Z",
  "fieldErrors": {
    "email": "Enter a valid email address"
  },
  "retryAfterSeconds": null
}
```

Common error codes:

| Code | HTTP | Meaning |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Request body or query parameter validation failed |
| `BAD_REQUEST` | 400 | Business rule rejected the request |
| `UNAUTHORIZED` | 401 | Missing, invalid or expired access token |
| `FORBIDDEN` | 403 | Authenticated but insufficient role |
| `NOT_FOUND` | 404 | Resource does not exist |
| `CONFLICT` | 409 | Business-rule / unique-state conflict (`ConflictException`) |
| `DATA_CONFLICT` | 409 | Database `DataIntegrityViolationException` (unique/FK/restrict) |
| `RATE_LIMITED` | 429 | Too many attempts; inspect `Retry-After` and `retryAfterSeconds` |
| `INTERNAL_ERROR` | 500 | Unexpected server error |
| `INVALID_BODY` | 400 | Malformed JSON / unsupported value |
| `FILE_TOO_LARGE` | 413 | Upload exceeds 5 MB (`max-file-size`); Spring `max-request-size` 6 MB |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | Unsupported upload/content type |

Paginated responses use:

```json
{
  "content": [],
  "page": 0,
  "size": 20,
  "totalElements": 0,
  "totalPages": 0,
  "first": true,
  "last": true
}
```

---

## Authentication

### `POST /auth/login`

```json
{
  "email": "admin@example.com",
  "password": "your-password"
}
```

Response `200`:

```json
{
  "success": true,
  "data": {
    "accessToken": "<jwt>",
    "expiresIn": 900,
    "user": {
      "id": "0b7f...",
      "email": "admin@example.com",
      "fullName": "Site Administrator",
      "role": "SUPER_ADMIN"
    }
  },
  "timestamp": "..."
}
```

The response also sets an `HttpOnly` refresh cookie scoped to `/api/v1/auth`. The browser must send credentials (`withCredentials: true`). The access token is intentionally returned in the body; store it in memory only.

Auth response field is **`expiresIn`** (access-token lifetime in seconds; `900` by default). It is **not** named `expiresInSeconds`. (`docs` previously mis-stated `expiresInSeconds`.) The cookie name is `technova_refresh`; `HttpOnly`, `SameSite=Lax` by default (`COOKIE_SAME_SITE`, also `Strict`/`None`), `Secure` per `COOKIE_SECURE` (`true` in production), `Path=/api/v1/auth`, `Max-Age=JWT_REFRESH_TTL_DAYS`. Refresh tokens rotate; reuse of a revoked token revokes the session family.

### `POST /auth/refresh`

No body. Uses the refresh cookie. Returns a new access token and rotates the refresh token.

### `POST /auth/logout`

No body. Revokes the current refresh token and clears the cookie.

### `GET /auth/me`

Returns the current administrator. Requires a Bearer token.

---

## Public endpoints

### Services

- `GET /services` — published services ordered by `displayOrder`.
- `GET /services/{slug}` — published service detail.

### Projects

- `GET /projects?page=0&size=9&category=...` — published projects (`size` default **9**, capped; `category` optional).
- `GET /projects/featured?limit=6` — featured published projects (`limit` default **6**).
- `GET /projects/categories` — project categories in use.
- `GET /projects/{slug}` — published project detail.

### Blog

- `GET /blog?page=0&size=9&q=...&category=...` — published articles.
- `GET /blog/featured?limit=3` — featured published articles.
- `GET /blog/categories` — blog categories.
- `GET /blog/{slug}` — published article detail.

### Testimonials and settings

- `GET /testimonials` — published testimonials.
- `GET /settings/public` — public website settings. **Returns a typed `PublicSettingsResponse`, not a key/value map:** `companyName`, `legalName`, `tagline`, `email`, `phone`, `whatsapp`, `address`, `logoUrl`, `faviconUrl`, `socialLinks` (string→string map), `footerAbout`, `footerCopyright`, `seoDefaultTitle`, `seoDefaultDescription`, `seoOgImageUrl`, `businessHours`, `legalLastUpdated`. (The **key/value map** form applies to `GET /admin/settings`, which returns `{ "settings": { ... } }`.)

### Submit an inquiry

`POST /inquiries`

```json
{
  "fullName": "Ada Lovelace",
  "email": "ada@example.com",
  "phone": "+91 98765 43210",
  "company": "Analytical Engines",
  "country": "India",
  "serviceIds": ["<published-service-uuid>"],
  "budgetCurrency": "INR",
  "budgetMin": 50000,
  "budgetMax": 200000,
  "projectDescription": "We need a customer portal with role-based access and billing integration.",
  "expectedTimeline": "1-2 months",
  "source": "WEBSITE",
  "consent": true,
  "website": "",
  "formStartedAt": 1764750000000
}
```

Rules (verified against `InquiryRequest` + `InquiryService`):

- `fullName`, `email`, `phone`, `country`, `budgetCurrency`, `projectDescription`, `expectedTimeline`, `consent`, and `serviceIds` are **required** (`consent` must be `true`; `@NotBlank`/`@NotNull` + `@AssertTrue`).
- **At least one published service is required:** `serviceIds` non-empty, **at most 10** (`@Size(max=10)`, nulls/empties removed, de-duplicated); every id must exist **and be published**; `serviceTitle` is snapshotted.
- `projectDescription` must be **30–5000** characters; `expectedTimeline` non-blank ≤100; `company` optional ≤180; `phone` matches `^[+()\-\s0-9]{6,40}$`; `email` ≤255.
- `budgetCurrency` **one of `INR`, `USD`, `EUR`, `GBP`, `AUD`, `CAD`, `SGD`, `AED`**; `budgetMin`/`budgetMax` optional, `≥0`, `@Digits(integer=12,fraction=2)`; **`budgetMax >= budgetMin`** when both present.
- `source` optional; **one of `WEBSITE`, `CONTACT`, `REFERRAL`, `OTHER`** (default `WEBSITE`).
- **`formStartedAt` is optional server-side.** It is a **millisecond** timestamp set when the form is rendered. **If present**, it is validated: submissions **faster than 2.5 s** (`elapsed < 2500`) or **older than 2 days** are rejected. If omitted, no time check runs. (`docs` previously implied it was mandatory.)
- `website` is a honeypot. Leave it empty; a non-empty value is rejected.
- **Rate limiting** (in-memory fixed window): **5 submissions per IP per hour** + **3 per email per day**; `429 RATE_LIMITED` + `Retry-After`.
- The inquiry is committed (`saveAndFlush`) **before** email notifications run (`AFTER_COMMIT` async); **email failure never removes the inquiry.**

Response `201`:

```json
{
  "success": true,
  "data": {
    "id": "65856269-312b-449e-967c-eb3f974b8bba",
    "reference": "INQ-2026-001002",
    "message": "Thank you. Your inquiry has been received..."
  },
  "message": "Thank you. Your inquiry has been received...",
  "timestamp": "..."
}
```

---

## Admin endpoints

All routes below require `ROLE_ADMIN` or `ROLE_SUPER_ADMIN`.

### Dashboard

`GET /admin/dashboard` — real counts from the database plus recent inquiries and status distribution.

### Inquiries

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/admin/inquiries?page=0&size=20&q=&status=&from=&to=` | Search and filter |
| `GET` | `/admin/inquiries/{id}` | Detail |
| `PATCH` | `/admin/inquiries/{id}/status` | Body: `{ "status": "CONTACTED" }` |
| `PATCH` | `/admin/inquiries/{id}/notes` | Body: `{ "internalNotes": "..." }` |
| `DELETE` | `/admin/inquiries/{id}` | `SUPER_ADMIN` only |

Statuses (actual `InquiryStatus` enum; `docs` previously listed `WON`/`LOST`/`SPAM`, which are **not** valid): **`NEW`, `CONTACTED`, `IN_DISCUSSION`, `PROPOSAL_SENT`, `CONVERTED`, `REJECTED`, `CLOSED`.** New inquiries start `NEW`. Unknown values → `400`.

### Services

`GET/POST /admin/services`, `GET/PUT/DELETE /admin/services/{id}`.

Service writes (`ServiceRequest`) accept `title` (req), `slug`, `shortDescription` (req), `description` (req), `detailedInformation`, `icon`, `imageUrl`, **`features`**, **`technologies`**, **`benefits`** (string lists, ≤30), `seoTitle`, `seoDescription`, `ctaLabel`, `ctaUrl`, `published`, `displayOrder`. (`docs` previously omitted SEO/CTA/features/benefits and used `tech stack`.)

### Projects

`GET/POST /admin/projects`, `GET/PUT/DELETE /admin/projects/{id}`.

Project writes (`ProjectRequest`) accept `title` (req), `slug`, `summary` (req), `description` (req), `category` (req), `coverImageUrl`, **`demoUrl`, `githubUrl`**, `technologies`, `challenge`, `solution`, `outcome`, **`clientDisplayName`**, **`completedYear`**, `featured`, `published`, `displayOrder`, `seoTitle`, `seoDescription`, **`images`** (`ProjectImageRequest` list: `imageUrl`,`altText`,`displayOrder`, ≤20). (`docs` previously said `client name`, `project URL`, `gallery`, `completion date`.)

### Blog

`GET/POST /admin/blog`, `GET/PUT/DELETE /admin/blog/{id}`.

Article writes (`BlogPostRequest`) accept `title` (req), `slug`, `excerpt` (req), `content` (req, Markdown-lite), `coverImageUrl`, **`categoryId`**, `authorName` (req), `authorRole`, `authorAvatarUrl`, **status (`DRAFT`/`PUBLISHED`, `BlogStatus`, req)**, `publishedAt` (ISO-8601 instant/null), `readingMinutes`, `tags`, `seoTitle`, `seoDescription`, `featured`. (`docs` previously said `category`, `publish date`, omitted author/reading fields.)

Categories: `GET/POST /admin/blog/categories`, `PUT/DELETE /admin/blog/categories/{id}`. A category with articles cannot be deleted.

### Testimonials

`GET/POST /admin/testimonials`, `GET/PUT/DELETE /admin/testimonials/{id}`.

Testimonial writes (`TestimonialRequest`) accept `clientName` (req), `clientRole`, `clientCompany`, **`content`** (req; `docs` said `quote`), `rating` (1–5), `avatarUrl`, `published`, `displayOrder`. Publish only verified feedback.

### Settings

`GET /admin/settings` — all settings as a key/value map.

`PUT /admin/settings` — `SUPER_ADMIN` only.

```json
{
  "settings": {
    "company.name": "TechNova Solutions",
    "seo.defaultTitle": "TechNova Solutions"
  }
}
```

Keys are dot-namespaced and validated against the allowed set. Unknown keys are rejected.

### Uploads

`POST /admin/uploads` with `multipart/form-data` field `file`.

Accepted: **JPEG, PNG, WebP, GIF** (content type + extension; SVG blocked; Cloudinary mode allows raster `image/*`, excludes `image/svg+xml`). **Maximum size: 5 MB** (`max-file-size`; request ≤6 MB). **Returns `{ "url": "...", "publicId": "..." }`** (`StoredImage`; `docs` previously said only "returns a URL"). The `url` can be stored on a service, project, article or setting. `413 FILE_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE`, `400` otherwise.

When Cloudinary is enabled (`CLOUDINARY_ENABLED=true` + credentials), the URL is a Cloudinary `secure_url`. Otherwise it is a local `/uploads/...` URL served by the backend (`/uploads/**`, and proxied by Nginx `/uploads/` in Docker); local files persist on the `uploads_data` volume.

---

## Docker networking & ports (verified against `docker-compose.yml`, `frontend/nginx.conf`, `application.yml`)

**Compose:** project `name: technova-solutions`; services **`db`, `backend`, `frontend`**; `backend`+`frontend` are `profiles: ["full"]`. Local DB-only: `docker compose up -d db`. Full stack: `docker compose --profile full up -d --build`. `docker compose config -q` validates (needs `POSTGRES_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, …; `.env` auto-loaded; no `FRONTEND_PORT` required — `FRONTEND_PORT=8088` in `.env.example`, Compose default `:-8088`; **plain `docker compose config` prints resolved `.env` secrets**, use `-q`).

**Ports:**

| Piece | Listen | Host exposure |
| --- | --- | --- |
| PostgreSQL `technova-postgres` (`postgres:17-alpine`) | `5432` | `127.0.0.1:${POSTGRES_PORT:-5432}:5432` (loopback only); not public; persistent `technova_postgres_data` |
| Backend `technova-backend` | `8080` (`server.port`) | **Mode 1 (host backend): `http://localhost:8080`, API `http://localhost:8080/api/v1`.** **Mode 2 (full Docker): `expose: 8080`, not host-published**; `technova-backend` reachable as **`http://backend:8080` inside `agency_net`** |
| Frontend dev (Vite) | `5173` | `http://localhost:5173`; proxies `/api`,`/uploads`→`http://localhost:8080` |
| Frontend `technova-frontend` (Nginx) | `80` | `"${FRONTEND_PORT:-8088}:80"`; app `http://localhost:${FRONTEND_PORT:-8088}`, admin `…/admin/login` |

**Nginx (full stack):** `location /api/ proxy_pass http://backend:8080`, `location /uploads/ proxy_pass http://backend:8080`, SPA `try_files $uri $uri/index.html $uri/ /index.html`, `error_page 404 /404.html`. **Only `/api/**` + `/uploads/**` are proxied**; `/actuator/*`, `/v3/api-docs`, `/swagger-ui*` are **not** (use `{{backendUrl}}`/host backend or `docker exec technova-backend wget -qO- http://127.0.0.1:8080/actuator/health`).

**DB host:** Mode 1 `DB_HOST=localhost`, `DB_PORT=5432`; Mode 2 `DB_HOST=db` (Compose service name; **not `localhost`**; `DB_PORT=5432`); `DB_NAME`,`DB_USER`,`DB_PASSWORD`. `POSTGRES_PASSWORD` must match `DB_PASSWORD` for the Docker DB. `spring.config.import` loads root `.env`; OS/Docker env takes precedence. `PGDATA`/volume persistent; production DB not exposed publicly.

**URL/CORS:** full-stack is same-origin (`http://localhost:${FRONTEND_PORT}`); still set `PUBLIC_BASE_URL`,`FRONTEND_URL`,`CORS_ALLOWED_ORIGINS` consistently; defaults `http://localhost:5173`; **full-stack example `http://localhost:${FRONTEND_PORT:-8088}`**; `COOKIE_SECURE=true` behind HTTPS; `COOKIE_SAME_SITE`.

**Windows + `FRONTEND_PORT`:** `FRONTEND_PORT` is read by Compose (`${FRONTEND_PORT:-8088}`); set `FRONTEND_PORT=8088`. **Publishing host port `80` can fail on Windows** (`bind … forbidden`/admin/`winnat` reservation); use `8088`. `$env:FRONTEND_PORT='8088'; docker compose --profile full up -d` works per-invocation; `FRONTEND_PORT=8088` ships in `.env.example`; persist `FRONTEND_PORT=8088` in `.env` (adding it is not overwriting; **not** required since Compose default is `8088`; `.env` itself need not change). `FRONTEND_PORT` does **not** change Vite dev (`5173`) or backend `8080`. Troubleshooting: `docker compose ps`, `docker compose logs -f backend`, `docker compose config -q`, `docker exec technova-postgres pg_isready -U agency_user -d software_agency_db`, `docker exec technova-backend wget -qO- http://127.0.0.1:8080/actuator/health`. (Postman base `{{baseUrl}}`+`/api/v1`, `{{backendUrl}}`.)

## Operational endpoints

| Path | Purpose |
| --- | --- |
| `GET /actuator/health` | Overall health |
| `GET /actuator/health/liveness` | Liveness probe |
| `GET /actuator/health/readiness` | Readiness probe |
| `GET /v3/api-docs` | OpenAPI JSON |
| `GET /swagger-ui.html` | Interactive API documentation |
| `GET /uploads/{...}` | Local uploaded media |

Mail health is disabled by design because email is optional. A missing SMTP server must not mark the application unhealthy.
