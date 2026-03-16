# Administration Guide -- AI-Powered CRM

This guide covers installation, configuration, user management, AI setup, monitoring, troubleshooting, and security best practices for the AI-Powered CRM system.

---

## Table of Contents

1. [Installation and Deployment](#1-installation-and-deployment)
2. [Database Management](#2-database-management)
3. [User Management](#3-user-management)
4. [AI Configuration](#4-ai-configuration)
5. [Monitoring and Logs](#5-monitoring-and-logs)
6. [Troubleshooting](#6-troubleshooting)
7. [Security Checklist](#7-security-checklist)

---

## 1. Installation and Deployment

### Prerequisites

- Docker Engine 20.10+ and Docker Compose v2+
- At least 2 GB of free RAM
- Ports 80, 3000, 5432, 6379, and 8000 available (configurable)
- (Optional) An OpenAI API key for AI-powered features

### Step-by-Step Docker Compose Setup

**1. Clone the repository:**

```bash
git clone <repository-url>
cd CRM
```

**2. Create the environment file:**

```bash
cp .env.example .env
```

**3. Edit the `.env` file with your settings:**

```bash
nano .env
```

**4. Start all services:**

```bash
docker compose up -d
```

This launches five containers:

| Container | Image | Port | Description |
|-----------|-------|------|-------------|
| `db` | postgres:15 | 5432 | PostgreSQL database |
| `redis` | redis:7-alpine | 6379 | Redis cache |
| `backend` | Custom (FastAPI) | 8000 | Python API server |
| `frontend` | Custom (React) | 3000 | Web application |
| `nginx` | nginx:alpine | 80 | Reverse proxy |

**5. Verify all containers are running:**

```bash
docker compose ps
```

All services should show status `Up` or `running`.

**6. Seed the database with sample data (optional):**

```bash
docker compose exec backend python seed_data.py
```

**7. Access the application:**

- Web UI: `http://localhost` (via nginx) or `http://localhost:3000` (frontend direct)
- API: `http://localhost:8000`
- API Docs (Swagger): `http://localhost:8000/docs`
- API Docs (ReDoc): `http://localhost:8000/redoc`

### Environment Variables

The `.env` file at the project root configures all services. The backend also reads from `backend/.env` if present.

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | `postgresql://crm_user:crm_pass@db:5432/crm_db` | PostgreSQL connection string. When running via Docker Compose, use `db` as the hostname. |
| `REDIS_URL` | Yes | `redis://redis:6379/0` | Redis connection string. When running via Docker Compose, use `redis` as the hostname. |
| `SECRET_KEY` | Yes | `your-secret-key-change-in-production` | JWT signing key. **Must be changed in production.** Use a random 32+ character string. |
| `OPENAI_API_KEY` | No | `None` | OpenAI API key for AI features. If not set, the system falls back to rule-based heuristics. |
| `OPENAI_MODEL` | No | `gpt-3.5-turbo` | OpenAI model to use. Options include `gpt-3.5-turbo`, `gpt-4`, `gpt-4-turbo`, `gpt-4o`. |

**Docker Compose also sets these environment variables directly (overriding .env for the backend service):**

| Variable | Value | Description |
|----------|-------|-------------|
| `DATABASE_URL` | `postgresql://crm_user:crm_pass@db:5432/crm_db` | Ensures the backend connects to the Docker Compose `db` service |
| `REDIS_URL` | `redis://redis:6379/0` | Ensures the backend connects to the Docker Compose `redis` service |

**PostgreSQL environment variables (set in docker-compose.yml for the `db` service):**

| Variable | Default | Description |
|----------|---------|-------------|
| `POSTGRES_USER` | `crm_user` | Database user |
| `POSTGRES_PASSWORD` | `crm_pass` | Database password |
| `POSTGRES_DB` | `crm_db` | Database name |

### Generating a Secure SECRET_KEY

```bash
# Using Python
python -c "import secrets; print(secrets.token_urlsafe(32))"

# Using OpenSSL
openssl rand -base64 32
```

### Production Deployment Checklist

Before deploying to production, complete every item on this checklist:

- [ ] **Change `SECRET_KEY`** -- Replace the default value with a cryptographically random string (32+ characters).
- [ ] **Change database passwords** -- Update `POSTGRES_PASSWORD` in `docker-compose.yml` and the corresponding `DATABASE_URL` in `.env`.
- [ ] **Configure HTTPS** -- Place an SSL-terminating reverse proxy (e.g., Traefik, Caddy, or nginx with certbot) in front of the application. Update the nginx config to redirect HTTP to HTTPS.
- [ ] **Restrict CORS origins** -- In `backend/app/main.py`, change `allow_origins=["*"]` to your actual domain(s).
- [ ] **Set strong user passwords** -- Change the default seeded passwords immediately after first login.
- [ ] **Set `OPENAI_API_KEY`** -- If you want AI-powered features (lead scoring with LLM, email generation, insights), add a valid OpenAI API key.
- [ ] **Use Docker volumes for persistence** -- The default `docker-compose.yml` already uses a named volume (`postgres_data`) for the database.
- [ ] **Set up automated backups** -- Configure scheduled database backups (see [Database Management](#2-database-management)).
- [ ] **Keep Docker images updated** -- Regularly pull updated base images and rebuild.
- [ ] **Limit exposed ports** -- In production, only expose port 80/443 via the reverse proxy. Remove direct port mappings for 8000, 5432, 6379, and 3000.

---

## 2. Database Management

### Database Architecture

The CRM uses PostgreSQL 15 with the following tables:

| Table | Description |
|-------|-------------|
| `users` | User accounts and authentication |
| `leads` | Sales leads with scoring and status tracking |
| `customers` | Converted customers |
| `deals` | Sales deals with pipeline stages |
| `tasks` | Tasks assigned to users |
| `activities` | Activity log (calls, emails, meetings, notes) |
| `campaigns` | Marketing campaigns |
| `notifications` | User notifications |
| `automation_rules` | Workflow automation rules |
| `audit_logs` | Audit trail for all CRUD operations |
| `attachments` | File attachments |

### Seeding Sample Data

To populate the database with realistic sample data (20 leads, 8 customers, 16 deals, 12 tasks, 50+ activities, 8 campaigns, etc.):

```bash
docker compose exec backend python seed_data.py
```

The seed script is idempotent -- it checks if data already exists and skips seeding if the database is not empty.

### Resetting the Database

To completely reset the database and start fresh:

```bash
# Stop all containers and remove the PostgreSQL data volume
docker compose down
docker volume rm crm_postgres_data

# Restart (tables are auto-created on startup)
docker compose up -d

# Optionally re-seed
docker compose exec backend python seed_data.py
```

> **Warning:** This permanently deletes all data. Make a backup first if needed.

### Connecting to PostgreSQL Directly

```bash
docker compose exec db psql -U crm_user -d crm_db
```

Once connected, useful commands:

```sql
-- List all tables
\dt

-- Check row counts
SELECT 'leads' AS table_name, COUNT(*) FROM leads
UNION ALL SELECT 'customers', COUNT(*) FROM customers
UNION ALL SELECT 'deals', COUNT(*) FROM deals
UNION ALL SELECT 'users', COUNT(*) FROM users;

-- View lead pipeline
SELECT status, COUNT(*), AVG(score) FROM leads GROUP BY status;

-- View deal pipeline
SELECT stage, COUNT(*), SUM(value) FROM deals GROUP BY stage;

-- Exit
\q
```

### Backing Up the Database

```bash
# Full backup to a SQL file
docker compose exec db pg_dump -U crm_user crm_db > backup.sql

# Compressed backup
docker compose exec db pg_dump -U crm_user crm_db | gzip > backup_$(date +%Y%m%d).sql.gz

# Backup specific tables only
docker compose exec db pg_dump -U crm_user -t leads -t deals crm_db > leads_deals_backup.sql
```

### Restoring from Backup

```bash
# Restore from a SQL file (database must exist)
cat backup.sql | docker compose exec -T db psql -U crm_user -d crm_db

# Restore from compressed backup
gunzip -c backup_20260316.sql.gz | docker compose exec -T db psql -U crm_user -d crm_db

# Full restore (drop and recreate database first)
docker compose exec db dropdb -U crm_user crm_db
docker compose exec db createdb -U crm_user crm_db
cat backup.sql | docker compose exec -T db psql -U crm_user -d crm_db
```

### Scheduled Backups (Cron Example)

Add to the host machine's crontab (`crontab -e`):

```cron
# Daily backup at 2 AM
0 2 * * * cd /path/to/CRM && docker compose exec -T db pg_dump -U crm_user crm_db | gzip > /backups/crm_$(date +\%Y\%m\%d).sql.gz
```

---

## 3. User Management

### Roles and Permissions

| Permission | admin | manager | sales |
|------------|-------|---------|-------|
| Create leads, customers, deals, tasks, activities | Yes | Yes | Yes |
| Read all data | Yes | Yes | Yes |
| Update leads, customers, deals, tasks | Yes | Yes | Yes |
| Delete leads | Yes | Yes | No |
| Delete customers | Yes | Yes | No |
| Delete deals | Yes | Yes | No |
| Delete tasks | Yes | Yes | Yes |
| Delete campaigns | Yes | No | No |
| View audit logs | Yes | Yes | No |
| Access AI features | Yes | Yes | Yes |

### Creating Users via API

```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@company.com",
    "full_name": "New User",
    "password": "securePassword123",
    "role": "sales"
  }'
```

Available roles: `admin`, `manager`, `sales` (default is `sales`).

### Default Accounts (After Seeding)

The `seed_data.py` script creates the following user accounts:

| Email | Name | Role | Password |
|-------|------|------|----------|
| `admin@crm.com` | Alex Johnson | admin | `admin123` |
| `sarah@crm.com` | Sarah Williams | manager | `password123` |
| `mike@crm.com` | Mike Chen | sales | `password123` |
| `emily@crm.com` | Emily Davis | sales | `password123` |
| `james@crm.com` | James Wilson | sales | `password123` |

> **Important:** Change all default passwords immediately after the first deployment.

### Changing a User's Role

There is no dedicated admin endpoint to change another user's role. To update a user's role, connect to the database directly:

```bash
docker compose exec db psql -U crm_user -d crm_db
```

```sql
UPDATE users SET role = 'manager' WHERE email = 'mike@crm.com';
```

### Deactivating a User

Similarly, to deactivate a user account:

```sql
UPDATE users SET is_active = false WHERE email = 'olduser@company.com';
```

Deactivated users will receive a `401 Unauthorized` response when attempting to log in.

---

## 4. AI Configuration

### Overview

The CRM includes AI-powered features for:

- **Lead Scoring** -- Automatically score leads based on multiple factors
- **Lead Analysis** -- Get AI suggestions and next actions for individual leads
- **Email Generation** -- Generate personalized sales emails
- **Business Insights** -- AI-generated insights from CRM data
- **Follow-up Recommendations** -- Identify stale leads and suggest actions
- **Duplicate Detection** -- Find potential duplicate leads

### Mode 1: With OpenAI API Key (LLM-Powered)

For the best AI experience, configure an OpenAI API key:

**1. Get an API key from [platform.openai.com](https://platform.openai.com/api-keys).**

**2. Add it to the `.env` file:**

```
OPENAI_API_KEY=sk-proj-your-actual-api-key-here
OPENAI_MODEL=gpt-3.5-turbo
```

**3. Restart the backend:**

```bash
docker compose restart backend
```

**Available Models:**

| Model | Cost | Quality | Speed |
|-------|------|---------|-------|
| `gpt-3.5-turbo` | Low | Good | Fast |
| `gpt-4` | High | Excellent | Slower |
| `gpt-4-turbo` | Medium | Excellent | Medium |
| `gpt-4o` | Medium | Excellent | Fast |

To switch models, update `OPENAI_MODEL` in `.env` and restart:

```bash
# Edit .env
OPENAI_MODEL=gpt-4o

# Restart
docker compose restart backend
```

### Mode 2: Without API Key (Rule-Based Fallback)

If no `OPENAI_API_KEY` is set (or it is set to the default placeholder), all AI endpoints still work using rule-based heuristics:

- **Lead Scoring:** Uses a weighted formula based on company size, engagement level, source quality, industry fit, and data completeness.
- **Lead Analysis:** Provides suggestions based on lead status, score, and activity history.
- **Email Generation:** Uses template-based email generation with lead and product details filled in.
- **Insights:** Generates insights from database aggregations (revenue trends, pipeline health, source performance).
- **Recommendations:** Identifies stale leads based on days since last activity.

No configuration changes are needed. Simply leave `OPENAI_API_KEY` unset or set to the default placeholder value.

### Verifying AI Configuration

Check if AI features are working:

```bash
# Login first
TOKEN=$(curl -s -X POST http://localhost:8000/auth/login \
  -d "username=admin@crm.com&password=admin123" | python -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

# Test lead scoring
curl -X POST http://localhost:8000/ai/score-lead \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"lead_id": 1}'

# Test insights
curl http://localhost:8000/ai/insights \
  -H "Authorization: Bearer $TOKEN"
```

---

## 5. Monitoring and Logs

### Viewing Container Logs

```bash
# All services
docker compose logs -f

# Backend only (most useful for debugging)
docker compose logs -f backend

# Database only
docker compose logs -f db

# Last 100 lines of backend logs
docker compose logs --tail=100 backend

# Logs since a specific time
docker compose logs --since="2026-03-16T10:00:00" backend
```

### Checking Container Health

```bash
# View container status and resource usage
docker compose ps
docker stats
```

### Audit Trail

All CRUD operations (create, update, delete) across leads, customers, deals, tasks, activities, and campaigns are automatically logged in the `audit_logs` table. Each audit log entry includes:

- `user_id` -- Who performed the action
- `action` -- What was done (create, update, delete, convert, import, bulk_*)
- `entity_type` -- Which resource type (lead, customer, deal, etc.)
- `entity_id` -- Which specific record
- `details` -- JSON with additional context (e.g., updated fields, old values)
- `created_at` -- When the action occurred

**Viewing audit logs via API (admin/manager only):**

```bash
curl "http://localhost:8000/dashboard/audit-logs?limit=20" \
  -H "Authorization: Bearer $TOKEN"

# Filter by entity type
curl "http://localhost:8000/dashboard/audit-logs?entity_type=deal" \
  -H "Authorization: Bearer $TOKEN"
```

**Viewing audit logs via database:**

```bash
docker compose exec db psql -U crm_user -d crm_db \
  -c "SELECT id, user_id, action, entity_type, entity_id, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 20;"
```

### API Documentation (Swagger)

The auto-generated Swagger UI is available at `http://localhost:8000/docs`. This provides interactive documentation for every endpoint, including the ability to try requests directly from the browser.

---

## 6. Troubleshooting

### Container Won't Start

**Symptom:** `docker compose up` fails or a container repeatedly restarts.

**Diagnosis:**

```bash
docker compose logs backend
docker compose logs db
```

**Common causes and fixes:**

| Cause | Fix |
|-------|-----|
| `.env` file missing | Run `cp .env.example .env` and configure it |
| Port already in use | Change the port in `docker-compose.yml` or stop the conflicting process |
| Python dependency error | Rebuild: `docker compose build --no-cache backend` |

---

### Database Connection Error

**Symptom:** Backend logs show `could not connect to server` or `Connection refused`.

**Diagnosis:**

```bash
# Check if the db container is running and healthy
docker compose ps db

# Check db logs
docker compose logs db
```

**Fixes:**

| Cause | Fix |
|-------|-----|
| `db` container not started yet | The backend depends on `db` but Docker Compose does not wait for readiness. Restart: `docker compose restart backend` |
| Wrong DATABASE_URL | Verify the hostname is `db` (not `localhost`) in Docker Compose, and credentials match `POSTGRES_USER`/`POSTGRES_PASSWORD` |
| Database volume corrupted | Reset: `docker compose down && docker volume rm crm_postgres_data && docker compose up -d` |

---

### Frontend Shows Blank Page

**Symptom:** The browser shows a white/blank page at `http://localhost` or `http://localhost:3000`.

**Diagnosis:**

```bash
# Check frontend container
docker compose logs frontend

# Check nginx container
docker compose logs nginx

# Verify nginx config
docker compose exec nginx cat /etc/nginx/conf.d/default.conf
```

**Fixes:**

| Cause | Fix |
|-------|-----|
| Nginx misconfigured | Check `nginx/nginx.conf` for correct proxy_pass targets |
| Frontend build failed | Rebuild: `docker compose build --no-cache frontend` |
| Backend API unreachable | Ensure the backend is running and the frontend's API URL is correct |

---

### AI Features Not Working

**Symptom:** AI endpoints return errors or unexpected results.

**Diagnosis:**

```bash
# Check backend logs for OpenAI errors
docker compose logs backend | grep -i "openai\|api_key\|error"

# Test the AI endpoint
curl -X POST http://localhost:8000/ai/score-lead \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"lead_id": 1}'
```

**Fixes:**

| Cause | Fix |
|-------|-----|
| Invalid or missing OPENAI_API_KEY | Set a valid key in `.env` or remove it entirely to use rule-based fallback |
| OpenAI rate limit exceeded | Wait and retry, or switch to rule-based mode |
| OpenAI API outage | The system will fall back to rule-based scoring automatically |
| Wrong model name | Verify `OPENAI_MODEL` is a valid model (e.g., `gpt-3.5-turbo`, `gpt-4`, `gpt-4o`) |

**Rule-based fallback always works** -- if you do not need LLM-powered responses, simply leave `OPENAI_API_KEY` unset.

---

### Redis Connection Error

**Symptom:** Backend logs show Redis connection errors.

**Fixes:**

```bash
# Check Redis container
docker compose ps redis
docker compose logs redis

# Test Redis connectivity
docker compose exec redis redis-cli ping
# Should respond: PONG

# Restart Redis
docker compose restart redis
```

---

### API Returns 401 Unauthorized

**Common causes:**

| Cause | Fix |
|-------|-----|
| Token expired | Tokens expire after 30 minutes. Log in again to get a new token. |
| Wrong credentials | Verify email and password. Login uses email as `username`. |
| User deactivated | Check `is_active` in the database. |

---

### Slow API Performance

**Diagnosis:**

```bash
# Check container resource usage
docker stats

# Check database connection count
docker compose exec db psql -U crm_user -d crm_db \
  -c "SELECT count(*) FROM pg_stat_activity;"
```

**Fixes:**

- Increase Docker memory allocation
- Add database indexes for frequently queried fields
- Increase PostgreSQL connection limits in Docker configuration

---

## 7. Security Checklist

Use this checklist to harden your CRM deployment. Every item marked as **Critical** must be addressed before production use.

### Authentication and Secrets

| Priority | Item | Action |
|----------|------|--------|
| **Critical** | Change default SECRET_KEY | Replace `your-secret-key-change-in-production` with output of `python -c "import secrets; print(secrets.token_urlsafe(32))"` |
| **Critical** | Change default database passwords | Update `POSTGRES_PASSWORD` in `docker-compose.yml` and the `DATABASE_URL` in `.env` |
| **Critical** | Change default user passwords | After seeding, immediately change `admin123` and `password123` for all accounts |
| High | Use strong passwords | Enforce minimum 12 characters with mixed case, numbers, and symbols |
| High | Rotate SECRET_KEY periodically | Changing this invalidates all active JWT tokens, forcing re-login |

### Network Security

| Priority | Item | Action |
|----------|------|--------|
| **Critical** | Use HTTPS in production | Configure SSL certificates with Let's Encrypt / certbot or a managed certificate service |
| **Critical** | Restrict CORS origins | Change `allow_origins=["*"]` in `backend/app/main.py` to your specific domain(s) |
| High | Limit exposed ports | In production, only expose port 80 and 443. Remove port mappings for 8000, 5432, 6379, 3000 in `docker-compose.yml` |
| High | Use a firewall | Configure host firewall (ufw/iptables) to restrict access to Docker ports |
| Medium | Enable rate limiting | Add rate limiting to nginx to prevent brute-force attacks |

### Infrastructure

| Priority | Item | Action |
|----------|------|--------|
| High | Keep Docker images updated | Regularly run `docker compose pull && docker compose up -d` |
| High | Set up automated backups | Configure scheduled `pg_dump` backups (see [Database Management](#2-database-management)) |
| Medium | Monitor container health | Set up health checks and alerting |
| Medium | Use Docker secrets | For sensitive values, use Docker secrets instead of environment variables |
| Medium | Restrict container capabilities | Use `security_opt` and `cap_drop` in `docker-compose.yml` |

### Application Security

| Priority | Item | Action |
|----------|------|--------|
| High | Review audit logs regularly | Check `/dashboard/audit-logs` for suspicious activity |
| High | Deactivate unused accounts | Set `is_active = false` for former employees |
| Medium | Protect the OpenAI API key | Do not commit the real key to version control. Use `.env` (which is gitignored) |
| Medium | Set appropriate token expiry | Default is 30 minutes (`ACCESS_TOKEN_EXPIRE_MINUTES` in `config.py`). Adjust based on your security requirements. |

### Quick Security Hardening Script

Run these commands after initial deployment:

```bash
# 1. Generate a secure SECRET_KEY
NEW_SECRET=$(python3 -c "import secrets; print(secrets.token_urlsafe(32))")
echo "Generated SECRET_KEY: $NEW_SECRET"

# 2. Update .env file
sed -i "s|SECRET_KEY=.*|SECRET_KEY=$NEW_SECRET|" .env

# 3. Restart to apply
docker compose restart backend

# 4. Change admin password via API
TOKEN=$(curl -s -X POST http://localhost:8000/auth/login \
  -d "username=admin@crm.com&password=admin123" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

curl -X PUT http://localhost:8000/auth/change-password \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"current_password": "admin123", "new_password": "YourNewSecurePassword!2026"}'
```

---

## Appendix: Architecture Overview

```
                    +--------+
                    | Client |
                    +---+----+
                        |
                   Port 80/443
                        |
                  +-----v-----+
                  |   nginx    |  Reverse proxy
                  +--+----+---+
                     |    |
           +---------+    +---------+
           |                        |
     +-----v------+         +------v------+
     |  frontend   |         |   backend   |
     | (React/Vite)|         |  (FastAPI)  |
     |  Port 3000  |         |  Port 8000  |
     +-------------+         +------+------+
                                    |
                          +---------+---------+
                          |                   |
                    +-----v-----+      +------v-----+
                    | PostgreSQL |      |   Redis    |
                    |  Port 5432 |      | Port 6379  |
                    +------------+      +------------+
```

All services are orchestrated via Docker Compose, with data persisted in the `postgres_data` named volume.
