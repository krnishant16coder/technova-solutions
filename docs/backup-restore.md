# Backup and restore

Back up two things together:

1. The PostgreSQL database.
2. The uploaded media volume (unless Cloudinary is used).

Keep backups outside the Docker host and test restores periodically. A backup that has never been restored is only a hope.

---

## 1. Database backup

### Logical backup with `pg_dump`

```bash
mkdir -p backups
docker exec technova-postgres pg_dump \
  -U agency_user \
  -d software_agency_db \
  --format=custom \
  --file=/tmp/software_agency_db.dump

docker cp technova-postgres:/tmp/software_agency_db.dump \
  backups/software_agency_db_$(date +%Y%m%d_%H%M%S).dump

docker exec technova-postgres rm /tmp/software_agency_db.dump
```

The custom format is compressed and supports selective restore with `pg_restore`.

### Plain SQL backup

Useful for small databases and quick inspection:

```bash
docker exec technova-postgres pg_dump \
  -U agency_user \
  -d software_agency_db \
  --no-owner \
  --no-privileges \
  > backups/software_agency_db_$(date +%Y%m%d_%H%M%S).sql
```

### PowerShell equivalents

```powershell
New-Item -ItemType Directory -Force backups | Out-Null
$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
docker exec technova-postgres pg_dump -U agency_user -d software_agency_db --format=custom --file=/tmp/software_agency_db.dump
docker cp technova-postgres:/tmp/software_agency_db.dump "backups/software_agency_db_$stamp.dump"
docker exec technova-postgres rm /tmp/software_agency_db.dump
```

---

## 2. Uploads backup

If `CLOUDINARY_ENABLED=false`, uploads live in the `technova_uploads_data` volume.

### Archive the volume

```bash
mkdir -p backups
docker run --rm \
  -v technova_uploads_data:/data:ro \
  -v "$PWD/backups":/backup \
  alpine \
  tar czf /backup/uploads_$(date +%Y%m%d_%H%M%S).tar.gz -C /data .
```

PowerShell:

```powershell
$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
docker run --rm -v technova_uploads_data:/data:ro -v "${PWD}/backups:/backup" alpine tar czf "/backup/uploads_$stamp.tar.gz" -C /data .
```

If Cloudinary is enabled, back up the Cloudinary account according to your provider's retention policy; there is no local uploads volume to archive.

---

## 3. Restore the database

### Stop the backend first

Stop application traffic so no writes occur during the restore:

```bash
docker compose stop backend frontend
```

### Restore into a clean database

The safest approach is to restore into a new database, verify it, then switch the application to it.

```bash
# Create a fresh database
docker exec -it technova-postgres psql -U agency_user -d postgres \
  -c "create database software_agency_db_restore;"

# Restore the custom-format dump
docker cp backups/software_agency_db_YYYYMMDD_HHMMSS.dump \
  technova-postgres:/tmp/restore.dump

docker exec -it technova-postgres pg_restore \
  -U agency_user \
  -d software_agency_db_restore \
  --no-owner \
  --no-privileges \
  /tmp/restore.dump

docker exec technova-postgres rm /tmp/restore.dump
```

Inspect the restored data:

```bash
docker exec -it technova-postgres psql -U agency_user -d software_agency_db_restore \
  -c "select count(*) from services; select count(*) from inquiries;"
```

To replace the live database, rename the databases during a maintenance window:

```sql
-- Connect as a superuser, for example the default postgres user.
select pg_terminate_backend(pid)
from pg_stat_activity
where datname = 'software_agency_db';

alter database software_agency_db rename to software_agency_db_old;
alter database software_agency_db_restore rename to software_agency_db;
```

Then start the backend and verify Flyway and health:

```bash
docker compose start backend frontend
docker compose logs -f backend
curl -fsS http://localhost:8080/actuator/health
```

Keep the old database until you have verified the restored site, then drop it when appropriate.

### Restore a plain SQL dump

```bash
docker exec -i technova-postgres psql -U agency_user -d software_agency_db_restore \
  < backups/software_agency_db_YYYYMMDD_HHMMSS.sql
```

---

## 4. Restore uploads

```bash
docker run --rm \
  -v technova_uploads_data:/data \
  -v "$PWD/backups":/backup \
  alpine \
  sh -c "cd /data && tar xzf /backup/uploads_YYYYMMDD_HHMMSS.tar.gz"
```

PowerShell:

```powershell
docker run --rm -v technova_uploads_data:/data -v "${PWD}/backups:/backup" alpine sh -c "cd /data && tar xzf /backup/uploads_YYYYMMDD_HHMMSS.tar.gz"
```

Restoring uploads overwrites files in the volume. Stop the backend first if you need a consistent snapshot.

---

## 5. Verification after restore

- [ ] Backend starts without Flyway or Hibernate validation errors.
- [ ] `/actuator/health` returns `UP`.
- [ ] The home page loads services and settings.
- [ ] The admin dashboard shows the expected counts.
- [ ] A known inquiry is present with the correct status and notes.
- [ ] A known image URL returns the file.
- [ ] Admin login works with the restored user table.
- [ ] Create and delete a disposable test record to confirm writes work.

If the restored database came from a different environment, check `site_settings` for public URLs and confirm `CORS_ALLOWED_ORIGINS` matches the new host.

---

## 6. Retention and automation

Suggested baseline:

- Daily database backups, retained for 14–30 days.
- Weekly full backup retained for 3 months.
- Uploads volume archived on the same schedule.
- One off-site copy.
- Quarterly restore drill into a non-production environment.

Example cron entry for a Linux host:

```cron
15 2 * * * cd /srv/technova-solutions && ./scripts/backup.sh >> /var/log/technova-backup.log 2>&1
```

If you add a backup script, make it fail loudly on errors, verify the archive is non-empty, and alert when a backup does not run.

---

## 7. Disaster recovery notes

- The database and uploads volume must be restored together; image URLs in the database assume the matching upload files exist.
- If Cloudinary is enabled, the database is the only local state that needs backup.
- Keep the `.env` file in a secure secret store. Losing `JWT_SECRET` invalidates sessions but does not lose data; losing the database password requires a credential reset.
- Do not store backups inside the Docker volumes you are backing up.
- Encrypt backups at rest if they contain inquiry personal data.
