# Free deployment on Oracle Cloud Always Free VM — Docker Compose

This runs the full stack on one free VM using the existing `docker-compose.yml` (frontend + backend + dockerized Postgres). No GCP billing required.

> Always Free availability/limits depend on Oracle Cloud’s current rules and region capacity.

## 1) Create an Always Free VM (Oracle Cloud Console)
1. Sign up / log in to Oracle Cloud.
2. Create a Compute instance:
   - Image: **Ubuntu** (LTS)
   - Shape: **Always Free eligible** (Ampere `VM.Standard.A1.Flex` if available; or Always Free micro)
   - Add your SSH public key
   - Assign a public IP
3. Note the VM public IP.

## 2) Open ports (Oracle + VM firewall)
In Oracle Console (VCN → Subnet → Security List / NSG), allow inbound:
- TCP **22** (SSH)
- TCP **80** (HTTP)
- TCP **443** (HTTPS)

On the Ubuntu VM, also open firewall (Oracle images often use iptables):
```bash
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save || true
```
(If `netfilter-persistent` is missing: `sudo apt-get install -y iptables-persistent`.)

## 3) Install Docker + Compose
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
```

## 4) Clone the project
```bash
git clone https://github.com/krnishant16coder/technova-solutions.git
cd technova-solutions
```

## 5) Create `.env` (do not commit)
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

COOKIE_SECURE=false
COOKIE_SAME_SITE=Lax

ADMIN_EMAIL=admin@example.com
ADMIN_NAME=Site Administrator
ADMIN_PASSWORD=<strong-unique-password>

PUBLIC_BASE_URL=http://<VM_PUBLIC_IP>
FRONTEND_URL=http://<VM_PUBLIC_IP>
CORS_ALLOWED_ORIGINS=http://<VM_PUBLIC_IP>

MAIL_ENABLED=false
CLOUDINARY_ENABLED=false
UPLOAD_DIR=/app/uploads

FRONTEND_PORT=80
```

Generate secrets:
```bash
openssl rand -base64 48
openssl rand -base64 24
```

## 6) Run
```bash
docker compose --profile full up -d --build
docker compose --profile full ps
docker compose --profile full logs -f backend
```

Open:
- Site: `http://<VM_PUBLIC_IP>/`
- Admin: `http://<VM_PUBLIC_IP>/admin/login`

Health check:
```bash
docker compose exec backend wget -qO- http://127.0.0.1:8080/actuator/health
```

## Notes
- If the VM is small (1 GB RAM), add swap and consider `JAVA_TOOL_OPTIONS=-Xms128m -Xmx384m` for the backend.
- After adding a domain + HTTPS, set `PUBLIC_BASE_URL/FRONTEND_URL/CORS_ALLOWED_ORIGINS` to `https://...` and `COOKIE_SECURE=true`, then restart.
- Postgres data persists in the `postgres_data` Docker volume; back it up before upgrades.
