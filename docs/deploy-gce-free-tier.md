# Free deployment on Google Cloud (GCE e2-micro) — Docker Compose

This project is ready for a single-VM Docker Compose deployment (frontend + backend + Postgres). This is the easiest free-tier Google option because it uses the existing `docker-compose.yml` as-is (including the dockerized Postgres DB).

> Free tier note: GCE e2-micro Always Free eligibility depends on Google’s current rules (region/usage limits). You need a GCP account with billing enabled. Keep usage within free-tier limits to avoid charges.

## What gets deployed
- `frontend` (Nginx serving the React build, proxies `/api` and `/uploads` to backend)
- `backend` (Spring Boot API)
- `db` (Postgres 17, dockerized, persistent volume)

## 1) Create the VM (Google Cloud Console)
1. Create/select a GCP project.
2. Compute Engine → **Create instance**.
3. Recommended (free-tier eligible):
   - Machine type: **e2-micro**
   - Region/zone: an Always Free eligible US region (commonly `us-central1`, `us-west1`, or `us-east1`)
   - Boot disk: **Ubuntu LTS**, 30 GB standard persistent disk (within free-tier limits)
   - Firewall: allow **HTTP** and **HTTPS**
4. Create the VM and note its external IP.

## 2) Install Docker + Compose (on the VM)
SSH into the VM, then run:

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker $USER
newgrp docker
docker --version
docker compose version
```

## 3) Get the project
```bash
git clone https://github.com/krnishant16coder/technova-solutions.git
cd technova-solutions
```

## 4) Create production `.env`
Create `.env` in the project root (do not commit it). Example:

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

JWT_SECRET=<long-random-secret-at-least-32-chars>
JWT_ACCESS_TTL_SECONDS=900
JWT_REFRESH_TTL_DAYS=7
JWT_ISSUER=technova-solutions

# Use true when serving over HTTPS
COOKIE_SECURE=false
COOKIE_SAME_SITE=Lax

ADMIN_EMAIL=admin@example.com
ADMIN_NAME=Site Administrator
ADMIN_PASSWORD=<strong-unique-password>

# Replace with your VM IP/domain (use https:// when TLS is configured)
PUBLIC_BASE_URL=http://<VM_EXTERNAL_IP>
FRONTEND_URL=http://<VM_EXTERNAL_IP>
CORS_ALLOWED_ORIGINS=http://<VM_EXTERNAL_IP>

MAIL_ENABLED=false

CLOUDINARY_ENABLED=false
UPLOAD_DIR=/app/uploads

# Serve on port 80 (open in GCE firewall)
FRONTEND_PORT=80
```

Generate secrets on the VM:
```bash
openssl rand -base64 48   # JWT_SECRET
openssl rand -base64 24   # passwords
```

## 5) Start the app
```bash
docker compose --profile full up -d --build
docker compose --profile full ps
docker compose --profile full logs -f backend
```

Open:
- Site: `http://<VM_EXTERNAL_IP>/`
- Admin: `http://<VM_EXTERNAL_IP>/admin/login`

Health check (backend container):
```bash
docker compose exec backend wget -qO- http://127.0.0.1:8080/actuator/health
```

## 6) (Recommended) Add HTTPS
For a real domain, point DNS to the VM IP and put TLS in front (Caddy/Nginx/Certbot). After HTTPS is enabled:
- set `PUBLIC_BASE_URL`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS` to `https://your-domain`
- set `COOKIE_SECURE=true`
- restart: `docker compose --profile full up -d`

## Notes / limits
- **e2-micro has 1 GB RAM**. Java + Postgres can be tight. If the backend is OOM-killed, add swap (2 GB) and/or lower JVM memory (e.g., `JAVA_TOOL_OPTIONS=-Xms128m -Xmx384m` in backend env) and monitor with `docker stats`.
- The dockerized Postgres data is stored in the `postgres_data` volume. Back it up before upgrades.
- Do not expose Postgres publicly (compose already binds it to `127.0.0.1`).
