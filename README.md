# AI-Powered CRM System

A full-stack, AI-powered Customer Relationship Management platform built with FastAPI and React. It provides end-to-end management of leads, customers, sales pipelines, tasks, and marketing campaigns, with AI-driven lead scoring, sales assistance, email generation, and business insights baked in. The system uses OpenAI GPT for intelligent analysis and falls back to rule-based engines automatically when no API key is configured, so every feature works out of the box.

---

## Key Features

- **Lead Management** -- full CRUD with AI-powered scoring (0-100), status tracking, and lead-to-customer conversion
- **Customer Management** -- client profiles, contact history, and plan tracking
- **Visual Sales Pipeline** -- drag-and-drop Kanban board with stage-based deal management
- **Task & Follow-up Management** -- due-date tracking, priority levels, and "my tasks today" view
- **Activity Timeline** -- communication log (calls, emails, meetings, notes) per lead, customer, and deal
- **Marketing Campaigns** -- create, track, and manage multi-channel campaigns with ROI metrics
- **AI Lead Scoring** -- weighted scoring based on industry, source, company size, engagement, and contact completeness
- **AI Sales Assistant** -- analyzes lead data and activity history to suggest next actions
- **AI Email Generator** -- GPT-powered or template-based personalised sales email generation
- **AI Business Insights** -- revenue trends, pipeline health, top performers, and conversion predictions
- **Role-Based Access Control** -- admin, manager, and sales roles with granular permissions
- **Audit Logging** -- automatic trail for all create, update, and delete operations
- **Dashboard** -- KPIs, revenue charts, pipeline distribution, and activity summaries

---

## Tech Stack

### Backend

| Component       | Technology                                     |
|-----------------|------------------------------------------------|
| Framework       | FastAPI 0.104                                  |
| Database        | PostgreSQL 15                                  |
| ORM             | SQLAlchemy 2.0                                 |
| Migrations      | Alembic                                        |
| Cache / Broker  | Redis 7                                        |
| Task Queue      | Celery 5.3                                     |
| Authentication  | JWT (python-jose) + Passlib / Bcrypt           |

### Frontend

| Component       | Technology                                     |
|-----------------|------------------------------------------------|
| Framework       | React 18                                       |
| Styling         | TailwindCSS 3.4                                |
| Data Fetching   | React Query (@tanstack/react-query 5)          |
| Charts          | Recharts 2.10                                  |
| Drag & Drop     | react-beautiful-dnd                            |
| Routing         | React Router 6                                 |
| HTTP Client     | Axios                                          |
| Notifications   | react-hot-toast                                |

### AI / ML

| Component       | Technology                                     |
|-----------------|------------------------------------------------|
| LLM             | OpenAI API (GPT-3.5 / GPT-4) with rule-based fallback |
| ML Libraries    | scikit-learn, pandas, NumPy                    |

### Infrastructure

| Component       | Technology                                     |
|-----------------|------------------------------------------------|
| Containers      | Docker & Docker Compose                        |
| Reverse Proxy   | NGINX                                          |

---

## Prerequisites

| Requirement             | Version  | Notes                                    |
|-------------------------|----------|------------------------------------------|
| Docker & Docker Compose | Latest   | Recommended for quickest setup           |
| Node.js                 | 20+      | Only needed for local frontend dev       |
| Python                  | 3.11+    | Only needed for local backend dev        |

---

## Quick Start (Docker)

```bash
# 1. Clone the repository
git clone <repo-url>
cd CRM

# 2. Create your environment file
cp .env.example .env
# Edit .env if you want to add an OpenAI key or change defaults

# 3. Build and start all services
docker compose up --build
```

Wait for all containers to become healthy. The first build may take a few minutes.

---

## Seed Data

Populate the database with realistic sample data (20 leads, 8 customers, 16 deals, 12 tasks, campaigns, activities, and more):

```bash
docker compose exec backend python seed_data.py
```

The seed script is idempotent -- it skips seeding if data already exists.

---

## Default Login Credentials

After seeding, the following accounts are available:

| Name             | Email              | Password      | Role    |
|------------------|--------------------|---------------|---------|
| Alex Johnson     | admin@crm.com      | admin123      | admin   |
| Sarah Williams   | sarah@crm.com      | password123   | manager |
| Mike Chen        | mike@crm.com       | password123   | sales   |
| Emily Davis      | emily@crm.com      | password123   | sales   |
| James Wilson     | james@crm.com      | password123   | sales   |

---

## Service URLs

| Service              | URL                          |
|----------------------|------------------------------|
| Frontend             | http://localhost:3000         |
| Backend API          | http://localhost:8000         |
| Swagger (API Docs)   | http://localhost:8000/docs    |
| ReDoc                | http://localhost:8000/redoc   |
| NGINX (Reverse Proxy)| http://localhost              |

---

## Project Structure

```
CRM/
├── docker-compose.yml
├── .env.example
├── README.md
├── nginx/
│   └── nginx.conf
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── seed_data.py                   # Database seeder
│   └── app/
│       ├── main.py                    # FastAPI entry point
│       ├── config.py                  # Settings / environment variables
│       ├── database.py                # SQLAlchemy engine & session
│       ├── models/
│       │   ├── user.py                # User (roles, auth)
│       │   ├── lead.py                # Lead
│       │   ├── customer.py            # Customer
│       │   ├── deal.py                # Deal / pipeline stage
│       │   ├── task.py                # Task
│       │   ├── activity.py            # Activity / communication log
│       │   ├── campaign.py            # Marketing campaign
│       │   ├── notification.py        # Notification
│       │   ├── automation.py          # Automation rules
│       │   └── audit_log.py           # Audit trail
│       ├── schemas/                   # Pydantic request/response schemas
│       ├── routers/
│       │   ├── auth.py                # Authentication
│       │   ├── leads.py               # Lead CRUD + convert + timeline
│       │   ├── customers.py           # Customer CRUD
│       │   ├── deals.py               # Deal CRUD + pipeline summary
│       │   ├── tasks.py               # Task CRUD + my/today
│       │   ├── activities.py          # Activity endpoints
│       │   ├── campaigns.py           # Campaign CRUD
│       │   ├── dashboard.py           # Dashboard stats & charts
│       │   └── ai_router.py           # AI-powered endpoints
│       ├── ai/
│       │   ├── lead_scoring.py        # Rule-based lead scoring (0-100)
│       │   ├── sales_assistant.py     # Lead analysis & recommendations
│       │   ├── email_generator.py     # GPT / template email generation
│       │   └── insights_engine.py     # Business insights & predictions
│       ├── services/
│       └── utils/
│           ├── auth.py                # JWT helpers, password hashing, RBAC
│           └── audit.py               # Audit log helper
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── nginx.conf                     # Production NGINX config
    └── src/
        ├── App.js
        ├── index.js
        ├── index.css
        ├── services/                  # API client modules
        │   ├── api.js                 # Axios instance
        │   ├── auth.js
        │   ├── leads.js
        │   ├── customers.js
        │   ├── deals.js
        │   ├── tasks.js
        │   ├── campaigns.js
        │   ├── dashboard.js
        │   └── ai.js
        ├── pages/
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── DashboardPage.js
        │   ├── LeadsPage.js
        │   ├── LeadDetailPage.js
        │   ├── CustomersPage.js
        │   ├── CustomerDetailPage.js
        │   ├── PipelinePage.js        # Kanban board
        │   ├── DealDetailPage.js
        │   ├── TasksPage.js
        │   ├── CampaignsPage.js
        │   ├── AIInsightsPage.js
        │   └── SettingsPage.js
        ├── components/
        │   ├── layout/                # Sidebar, TopBar, Layout
        │   ├── common/                # DataTable, Modal, StatusBadge, LoadingSpinner
        │   ├── dashboard/             # StatsCard, RevenueChart, PipelineChart
        │   ├── leads/                 # LeadForm
        │   ├── customers/             # CustomerForm
        │   ├── pipeline/              # DealCard, DealForm
        │   ├── tasks/                 # TaskForm
        │   └── marketing/             # CampaignForm
        ├── hooks/
        │   └── useAuth.js
        └── utils/
            └── constants.js
```

---

## API Endpoints

All endpoints except authentication require a valid JWT Bearer token.

### Authentication (`/auth`)

| Method | Route              | Description                    |
|--------|--------------------|--------------------------------|
| POST   | `/auth/register`   | Register a new user            |
| POST   | `/auth/login`      | Login (returns JWT token)      |
| GET    | `/auth/me`         | Get current authenticated user |

### Leads (`/leads`)

| Method | Route                        | Description                                                  |
|--------|------------------------------|--------------------------------------------------------------|
| GET    | `/leads/`                    | List leads (paginated, filterable by status, source, assigned_to) |
| POST   | `/leads/`                    | Create a new lead                                            |
| GET    | `/leads/{lead_id}`           | Get lead by ID                                               |
| PUT    | `/leads/{lead_id}`           | Update a lead                                                |
| DELETE | `/leads/{lead_id}`           | Delete a lead (admin/manager only)                           |
| POST   | `/leads/{lead_id}/convert`   | Convert lead to customer                                     |
| GET    | `/leads/{lead_id}/timeline`  | Get activity timeline for a lead                             |

### Customers (`/customers`)

| Method | Route                            | Description                              |
|--------|----------------------------------|------------------------------------------|
| GET    | `/customers/`                    | List customers (paginated)               |
| POST   | `/customers/`                    | Create a new customer                    |
| GET    | `/customers/{customer_id}`       | Get customer by ID                       |
| PUT    | `/customers/{customer_id}`       | Update a customer                        |
| DELETE | `/customers/{customer_id}`       | Delete a customer (admin/manager only)   |

### Deals (`/deals`)

| Method | Route                       | Description                                        |
|--------|-----------------------------|----------------------------------------------------|
| GET    | `/deals/pipeline/summary`   | Count and total value per pipeline stage            |
| GET    | `/deals/`                   | List deals (paginated, filterable by stage)         |
| POST   | `/deals/`                   | Create a new deal                                  |
| GET    | `/deals/{deal_id}`          | Get deal by ID                                     |
| PUT    | `/deals/{deal_id}`          | Update a deal (including stage changes)             |
| DELETE | `/deals/{deal_id}`          | Delete a deal (admin/manager only)                 |

### Tasks (`/tasks`)

| Method | Route                | Description                                                  |
|--------|----------------------|--------------------------------------------------------------|
| GET    | `/tasks/my/today`    | Current user's tasks due today or overdue                    |
| GET    | `/tasks/`            | List tasks (filterable by status, priority, assigned_to, due_date) |
| POST   | `/tasks/`            | Create a new task                                            |
| GET    | `/tasks/{task_id}`   | Get task by ID                                               |
| PUT    | `/tasks/{task_id}`   | Update a task                                                |
| DELETE | `/tasks/{task_id}`   | Delete a task                                                |

### Activities (`/activities`)

| Method | Route                          | Description                                             |
|--------|--------------------------------|---------------------------------------------------------|
| GET    | `/activities/`                 | List activities (filterable by lead_id, customer_id, deal_id) |
| POST   | `/activities/`                 | Create a new activity                                   |
| GET    | `/activities/{activity_id}`    | Get activity by ID                                      |

### Campaigns (`/campaigns`)

| Method | Route                            | Description                          |
|--------|----------------------------------|--------------------------------------|
| GET    | `/campaigns/`                    | List campaigns (paginated)           |
| POST   | `/campaigns/`                    | Create a new campaign                |
| GET    | `/campaigns/{campaign_id}`       | Get campaign by ID                   |
| PUT    | `/campaigns/{campaign_id}`       | Update a campaign                    |
| DELETE | `/campaigns/{campaign_id}`       | Delete a campaign (admin only)       |

### Dashboard (`/dashboard`)

| Method | Route                        | Description                                          |
|--------|------------------------------|------------------------------------------------------|
| GET    | `/dashboard/stats`           | Aggregate KPIs (leads, revenue, pipeline value, conversion rate) |
| GET    | `/dashboard/revenue-chart`   | Monthly revenue data for the last 12 months          |
| GET    | `/dashboard/pipeline-chart`  | Pipeline stage distribution (count and value)        |

### AI (`/ai`)

| Method | Route                          | Description                                          |
|--------|--------------------------------|------------------------------------------------------|
| POST   | `/ai/score-lead`               | Score a single lead (0-100) and persist the result   |
| POST   | `/ai/score-all-leads`          | Batch-score all unscored leads                       |
| POST   | `/ai/analyze-lead/{lead_id}`   | AI analysis, suggestions, and next action for a lead |
| POST   | `/ai/generate-email`           | Generate a personalised sales email for a lead       |
| GET    | `/ai/insights`                 | AI-generated business insights and predictions       |
| GET    | `/ai/recommendations`          | Follow-up recommendations for stale leads            |

---

## Environment Variables

Create a `.env` file in the project root using `.env.example` as a template.

| Variable                      | Default                                              | Description                                                    |
|-------------------------------|------------------------------------------------------|----------------------------------------------------------------|
| `DATABASE_URL`                | `postgresql://crm_user:crm_pass@db:5432/crm_db`     | PostgreSQL connection string                                   |
| `REDIS_URL`                   | `redis://redis:6379/0`                               | Redis connection string                                        |
| `SECRET_KEY`                  | `your-secret-key-change-in-production`               | Secret for JWT signing -- **change in production**             |
| `ALGORITHM`                   | `HS256`                                              | JWT signing algorithm                                          |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30`                                                 | JWT token expiry in minutes                                    |
| `OPENAI_API_KEY`              | *(none)*                                             | OpenAI API key (optional -- AI falls back to rules if not set) |
| `OPENAI_MODEL`                | `gpt-3.5-turbo`                                      | OpenAI model for AI features                                   |
| `APP_NAME`                    | `AI-Powered CRM`                                     | Application display name                                       |

---

## Roles & Permissions

| Role      | Permissions                                                                                   |
|-----------|-----------------------------------------------------------------------------------------------|
| `admin`   | Full access -- manage users, all CRUD operations, delete campaigns, system configuration      |
| `manager` | Team management -- CRUD on leads, customers, deals; delete leads/customers/deals              |
| `sales`   | Standard CRM operations -- create and update leads, customers, deals, tasks, and activities   |

---

## AI Features

### Lead Scoring

A rule-based scoring engine that converts lead attributes into a 0-100 numeric score. Features evaluated:

- **Industry** -- technology and finance score highest
- **Source** -- referrals and LinkedIn leads are weighted more heavily
- **Company size** -- normalised to a 0-5 scale (capped at 1000+ employees)
- **Engagement level** -- normalised from a 0-100 raw value
- **Contact completeness** -- bonus points for having email and phone

Scores map to categories: **Hot** (80+), **Warm** (60-79), **Nurture** (40-59), **Low Priority** (below 40).

### Sales Assistant

Analyzes a lead's profile and activity history to produce up to five actionable suggestions (e.g., "No contact in 14 days -- re-engage immediately"), a priority level (high / medium / low), and a recommended next action. Uses OpenAI GPT when configured; falls back to rule-based logic that considers days since last contact, lead score, status, and missing information.

### Email Generator

Generates personalised sales emails with support for multiple tones: `professional`, `friendly`, `formal`, `follow_up`, and `cold_outreach`. When OpenAI is configured, emails are generated dynamically via GPT. Otherwise, the system uses built-in templates with variable substitution for lead name, company, and product.

### Insights Engine

Queries CRM data to surface actionable business insights:

- **Top Lead Sources** -- highest-performing acquisition channels
- **Average Conversion Time** -- mean days from lead creation to deal close
- **Best Performing Reps** -- ranking by deals won and revenue generated
- **Revenue Trends** -- comparison of the last 90 days against the prior period
- **Pipeline Health** -- summary of active deals across pipeline stages
- **Conversion Predictions** -- predicted conversion rates by source and stage based on historical data

---

## Local Development

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Make sure PostgreSQL and Redis are running locally, then:
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000` with interactive docs at `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
npm start
```

The dev server runs at `http://localhost:3000` and proxies API requests to the backend.

---

## Troubleshooting

| Issue                                        | Solution                                                                                                    |
|----------------------------------------------|-------------------------------------------------------------------------------------------------------------|
| **Port already in use**                      | Stop other services on ports 80, 3000, 8000, 5432, or 6379, or change the port mappings in `docker-compose.yml`. |
| **Database connection refused**              | Ensure the `db` container is healthy: `docker compose ps`. PostgreSQL may need a few seconds to start.       |
| **Frontend can't reach API**                 | Verify the backend container is running and check NGINX config in `nginx/nginx.conf`.                        |
| **Seed script says "already has data"**      | The seeder is idempotent. To re-seed, drop the database volume: `docker compose down -v` then start again.   |
| **AI features return rule-based results**    | Set a valid `OPENAI_API_KEY` in your `.env` file. Without it, all AI endpoints use built-in fallback logic.  |
| **Docker build fails on M1/M2 Mac**         | Add `platform: linux/amd64` to the service in `docker-compose.yml` or ensure images support ARM.             |
| **Slow first build**                         | Initial builds download base images and install dependencies. Subsequent builds use Docker layer caching.     |
| **Redis connection errors**                  | Confirm the Redis container is running: `docker compose logs redis`. Check `REDIS_URL` in `.env`.            |

---

## License

MIT
