# Deployment guide

This guide covers a single-host Docker Compose deployment behind a TLS reverse proxy. The same application can run on a managed container platform; the important pieces are PostgreSQL 17, the Spring Boot API, the static frontend and persistent storage for uploads.

---

## 1. Production checklist

Before exposing the site publicly:

- [ ] Set a strong, unique `POSTGRES_PASSWORD` and `DB_PASSWORD`.
- [ ] Set a random `JWT_SECRET` of at least 32 characters.
- [ ] Set `ADMIN_EMAIL`, `ADMIN_NAME` and a strong `ADMIN_PASSWORD`.
- [ ] Set `PUBLIC_BASE_URL`, `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS` to the real HTTPS origin.
- [ ] Set `COOKIE_SECURE=true`.
- [ ] Keep `COOKIE_SAME_SITE=Lax` unless the frontend and API are on different sites.
- [ ] Configure SMTP or explicitly leave email disabled.
- [ ] Configure Cloudinary or mount persistent storage for local uploads.
- [ ] Populate company email, phone, address, logo, social links and SEO defaults in **Admin → Settings**.
- [ ] Put TLS in front of the app and redirect HTTP to HTTPS.
- [ ] Restrict the PostgreSQL port to the private network. The default Compose file binds it to `127.0.0.1`.
- [ ] Back up the database and uploads volume before the first real content is added.
- [ ] Verify `/actuator/health` returns `UP`.
- [ ] Confirm `/admin` is not indexed and requires authentication.

Never commit `.env` or reuse the example passwords.

---

## 2. Environment for production

Example `.env` values for `https://agency.example.com`:

```dotenv
POSTGRES_DB=software_agency_db
POSTGRES_USER=agency_user
POSTGRES_PASSWORD=<long-random-password>
POSTGRES_PORT=5432

SPRING_PROFILES_ACTIVE=prod
DB_HOST=db
DB_PORT=5432
DB_NAME=software_agency_db
DB_USER=agency_user
DB_PASSWORD=<same-as-POSTGRES_PASSWORD>

JWT_SECRET=<openssl rand -base64 48>
JWT_ACCESS_TTL_SECONDS=900
JWT_REFRESH_TTL_DAYS=7
JWT_ISSUER=technova-solutions
COOKIE_SECURE=true
COOKIE_SAME_SITE=Lax

ADMIN_EMAIL=admin@agency.example.com
ADMIN_NAME=Site Administrator
ADMIN_PASSWORD=<strong-unique-password>

FRONTEND_URL=https://agency.example.com
CORS_ALLOWED_ORIGINS=https://agency.example.com
PUBLIC_BASE_URL=https://agency.example.com

MAIL_ENABLED=true
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USERNAME=<smtp-user>
MAIL_PASSWORD=<smtp-password>
MAIL_FROM=no-reply@agency.example.com
MAIL_ADMIN_TO=admin@agency.example.com
MAIL_SMTP_AUTH=true
MAIL_STARTTLS=true

CLOUDINARY_ENABLED=false
UPLOAD_DIR=/app/uploads

# Host port published for the Nginx frontend container (container port 80).
# Safe default 8088; host port 80 can be unavailable on Windows.
# Full-stack app then served at http://localhost:${FRONTEND_PORT:-8088}
# (and your HTTPS origin in production); align PUBLIC_BASE_URL/FRONTEND_URL/
# CORS_ALLOWED_ORIGINS. Compose derives VITE_SITE_URL from PUBLIC_BASE_URL.
FRONTEND_PORT=8088
```

If Cloudinary is enabled, set `CLOUDINARY_ENABLED=true` and the three Cloudinary credentials. Cloudinary is recommended when running more than one backend instance.

---

## 3. Start the stack

```bash
docker compose --profile full up -d --build
docker compose --profile full ps
```

The frontend container waits for the backend health check. The backend waits for PostgreSQL.

Open the site at the configured public URL and sign in at `/admin/login`.

### Health checks

**The bundled inner Nginx does not proxy `/actuator`.** `curl https://agency.example.com/actuator/health` returns the SPA, **not** `{"status":"UP"}`, unless your **outer** reverse proxy routes `/actuator/*` to the backend. Verify against the backend service directly:

```bash
docker compose exec backend wget -qO- http://127.0.0.1:8080/actuator/health
# or `docker exec technova-backend wget -qO- http://127.0.0.1:8080/actuator/health`
```

Expected:

```json
{"status":"UP","groups":["liveness","readiness"]}
```

`GET /actuator/health/liveness` + `/actuator/health/readiness`; mail health disabled. If `/actuator` is proxied, `curl -fsS https://agency.example.com/actuator/health` should then return `{"status":"UP"}`. **`/api/v1/**` + `/uploads/**` are proxied** at `http://localhost:${FRONTEND_PORT:-8088}` / your HTTPS origin.

### Logs

```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db
```

---

## 4. TLS reverse proxy

The bundled Nginx container serves the SPA and proxies `/api` and `/uploads`. Terminate TLS in front of it with Caddy, Traefik, a cloud load balancer or another Nginx instance.

Example Nginx virtual host:

```nginx
server {
    listen 80;
    server_name agency.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name agency.example.com;

    ssl_certificate     /etc/letsencrypt/live/agency.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/agency.example.com/privkey.pem;

    client_max_body_size 6m;

    location / {
        proxy_pass http://127.0.0.1:8088;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }
}
```

Replace `8088` with the **host port mapped to the frontend container** (`FRONTEND_PORT`, default **8088**; the frontend container itself listens on `80`). The frontend Nginx then forwards `/api` and `/uploads` to `http://backend:8080` over the Compose network. **Do not `proxy_pass` to backend `127.0.0.1:8080`** for site traffic; backend `8080` is `expose`d, not host-published. **`/actuator`, `/v3/api-docs`, `/swagger-ui*` are not proxied by the inner Nginx**; route those at the outer proxy to the backend or use `docker compose exec backend wget -qO- http://127.0.0.1:8080/actuator/health`, and/or block them in production.

Important proxy behavior:

- Preserve `Host`.
- Set `X-Forwarded-Proto`.
- Forward client IPs in `X-Forwarded-For` so rate limiting sees the real client.
- Allow at least 6 MB request bodies for image uploads.
- Do not cache `/api/**` or `/admin/**`.

Spring Boot uses `server.forward-headers-strategy: framework`, so forwarded headers are honored.

---

## 5. Database operations

### Apply migrations

Flyway runs automatically at backend startup. Migrations are validated before they are applied. Do not edit an already-applied migration; add a new versioned file.

### Connect

```bash
docker compose exec db psql -U agency_user -d software_agency_db
```

### Verify schema

```sql
select version, description, success
from flyway_schema_history
order by installed_rank;
```

### Connection pool

The backend uses HikariCP with a maximum pool size of 15. For a small single-host deployment this is sufficient. If you run multiple backend replicas, size the pool against PostgreSQL's `max_connections`.

---

## 6. Uploads

Local uploads are written to `UPLOAD_DIR` and stored in the `uploads_data` volume.

- The volume survives container restarts and `docker compose down`.
- `docker compose down -v` deletes it.
- Back it up together with the database; see [backup-restore.md](backup-restore.md).
- For multi-instance deployments, use Cloudinary or shared object storage. Local disk is not shared between replicas.

The backend only accepts image uploads up to 5 MB. Nginx allows 6 MB request bodies.

---

## 7. Email

Email is optional. Inquiries are always stored even when SMTP is unavailable.

If email is enabled:

- Use a transactional provider or a dedicated SMTP account.
- Set `MAIL_FROM` to a verified sender.
- Set `MAIL_ADMIN_TO` to the inbox that should receive new-inquiry alerts.
- Send a test inquiry after deployment and confirm both the admin notification and customer confirmation arrive.
- Monitor backend logs for `InquiryEmailListener` warnings.

The mail health indicator is disabled so a temporary SMTP outage does not make the whole application unhealthy.

---

## 8. Updates and rollbacks

### Update

```bash
git pull
docker compose --profile full up -d --build
```

Flyway applies new migrations during backend startup. Take a database backup before deploying a migration.

### Roll back application code

Check out the previous revision and rebuild:

```bash
git checkout <previous-revision>
docker compose --profile full up -d --build
```

Database migrations are forward-only. If a migration is not backward-compatible, restore the pre-deployment backup or write a compensating migration.

### Restart a single service

```bash
docker compose restart backend
docker compose restart frontend
```

---

## 9. Security hardening

- Serve only over HTTPS in production and set `COOKIE_SECURE=true`.
- Keep PostgreSQL bound to loopback or a private network.
- Do not expose the backend port directly; route traffic through the frontend Nginx or your reverse proxy.
- Restrict `/actuator/**` and `/swagger-ui.html` at the proxy or disable Swagger in production:
  ```yaml
  springdoc:
    api-docs:
      enabled: false
    swagger-ui:
      enabled: false
  ```
- Rotate `JWT_SECRET` to invalidate all sessions.
- Use a unique administrator password and store it in a password manager.
- Review `audit_logs` for administrative actions.
- Keep the base images updated and rebuild regularly.
- The in-memory rate limiter is per instance. Replace it with a shared Redis-backed limiter before scaling horizontally.

---

## 10. Monitoring

Minimum checks:

- `GET /actuator/health` every 30–60 seconds.
- Container restart count and CPU/memory.
- Disk usage for PostgreSQL and the uploads volume.
- Backend error logs.
- Failed login and rate-limit events.
- Database connection count.

The dashboard shows operational counts from the database, but it is not a replacement for infrastructure monitoring.
