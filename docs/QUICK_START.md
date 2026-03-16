# Quick Start Guide

Get the CRM running in under 5 minutes.

---

## Step 1: Setup

```bash
cd CRM
cp .env.example .env
```

## Step 2: Start the Application

```bash
docker compose up --build -d
```

Wait 30–60 seconds for all services to start. You can check with:

```bash
docker compose ps
```

All 5 containers (db, redis, backend, frontend, nginx) should show **Up**.

## Step 3: Load Sample Data

```bash
docker compose exec backend python seed_data.py
```

This creates:

| Data | Count |
|------|-------|
| Users | 5 |
| Leads | 20 |
| Customers | 8 |
| Deals | 16 |
| Tasks | 12 |
| Activities | 65 |
| Campaigns | 8 |
| Notifications | 8 |
| Automation Rules | 3 |

## Step 4: Open the CRM

Open your browser and go to: **http://localhost:3000**

## Step 5: Login

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@crm.com` | `admin123` |
| Manager | `sarah@crm.com` | `password123` |
| Sales Rep | `mike@crm.com` | `password123` |
| Sales Rep | `emily@crm.com` | `password123` |
| Sales Rep | `james@crm.com` | `password123` |

## Step 6: Explore!

Here's what to check out first:

1. **Dashboard** — See KPIs, revenue charts, pipeline overview, and today's tasks
2. **Leads** — Browse 20 sample leads, filter by status or source, click any lead for details
3. **Pipeline** — Visual Kanban board — drag deals between stages (Lead → Won/Lost)
4. **Tasks** — See assigned tasks with priorities and due dates
5. **Customers** — View converted customers with company details
6. **Campaigns** — Browse 8 marketing campaigns with ROI tracking
7. **AI Insights** — See AI-generated business insights, lead scoring, and email generation

---

## Stopping the Application

```bash
docker compose down
```

## Resetting Everything

Start fresh with a clean database:

```bash
docker compose down
docker volume rm crm_postgres_data
docker compose up --build -d
# Wait 30 seconds, then:
docker compose exec backend python seed_data.py
```

---

## Service URLs

| Service | URL |
|---------|-----|
| CRM Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |

---

## Need More Help?

| Document | What it covers |
|----------|---------------|
| [User Guide](USER_GUIDE.md) | Step-by-step walkthrough of every feature |
| [Admin Guide](ADMIN_GUIDE.md) | Deployment, configuration, database management |
| [API Reference](API_REFERENCE.md) | Complete API documentation with examples |
| [README](../README.md) | Project overview and tech stack |
