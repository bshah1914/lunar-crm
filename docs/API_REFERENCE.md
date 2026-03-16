# API Reference -- AI-Powered CRM

**Base URL:** `http://localhost:80` (nginx) or `http://localhost:8000` (backend direct)

**API Version:** 1.0.0

---

## Table of Contents

1. [Authentication](#authentication)
2. [Leads](#leads)
3. [Customers](#customers)
4. [Deals](#deals)
5. [Tasks](#tasks)
6. [Activities](#activities)
7. [Campaigns](#campaigns)
8. [Dashboard](#dashboard)
9. [AI Features](#ai-features)
10. [Notifications](#notifications)
11. [Automations](#automations)
12. [Attachments](#attachments)

---

## General Information

### Authentication Scheme

All endpoints (except `POST /auth/login` and `POST /auth/register`) require a **Bearer token** in the `Authorization` header:

```
Authorization: Bearer <access_token>
```

Tokens are JWT tokens signed with HS256 and expire after 30 minutes by default.

### Common Error Responses

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request -- invalid input or business rule violation |
| 401 | Unauthorized -- missing or invalid token |
| 403 | Forbidden -- insufficient role permissions |
| 404 | Not Found -- resource does not exist |
| 422 | Unprocessable Entity -- validation error |

Error response body:

```json
{
  "detail": "Error message describing the problem"
}
```

### Pagination

List endpoints support `skip` and `limit` query parameters:

| Parameter | Type | Default | Range | Description |
|-----------|------|---------|-------|-------------|
| `skip` | int | 0 | >= 0 | Number of records to skip |
| `limit` | int | 50 | 1 -- 200 | Maximum records to return |

### User Roles

| Role | Description |
|------|-------------|
| `admin` | Full access, can delete any resource, manage campaigns, view audit logs |
| `manager` | Can delete leads, customers, deals; view audit logs |
| `sales` | Standard CRUD (create, read, update) on most resources; no delete on leads/customers/deals |

---

## Authentication

### POST /auth/register

Create a new user account.

- **Auth Required:** No
- **Roles:** Any (open registration)

**Request Body (JSON):**

```json
{
  "email": "newuser@example.com",
  "full_name": "Jane Smith",
  "password": "securepassword123",
  "role": "sales"
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `email` | string (email) | Yes | -- | Unique email address |
| `full_name` | string | Yes | -- | User's full name |
| `password` | string | Yes | -- | Plain text password (hashed server-side) |
| `role` | string | No | `"sales"` | One of: `admin`, `manager`, `sales` |

**Response (201 Created):**

```json
{
  "id": 6,
  "email": "newuser@example.com",
  "full_name": "Jane Smith",
  "role": "sales",
  "is_active": true,
  "created_at": "2026-03-16T10:30:00"
}
```

**Error (400):**

```json
{
  "detail": "Email already registered"
}
```

---

### POST /auth/login

Authenticate and receive an access token. **Uses OAuth2 form data (not JSON).**

- **Auth Required:** No
- **Content-Type:** `application/x-www-form-urlencoded`

**Request Body (Form Data):**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `username` | string | Yes | The user's **email** address |
| `password` | string | Yes | The user's password |

**cURL Example:**

```bash
curl -X POST http://localhost:8000/auth/login \
  -d "username=admin@crm.com&password=admin123"
```

**Response (200 OK):**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Error (401):**

```json
{
  "detail": "Incorrect email or password"
}
```

---

### GET /auth/me

Get the current authenticated user's profile.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
{
  "id": 1,
  "email": "admin@crm.com",
  "full_name": "Alex Johnson",
  "role": "admin",
  "is_active": true,
  "created_at": "2026-03-10T08:00:00"
}
```

---

### PUT /auth/me

Update the current user's profile.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "full_name": "Alex J. Johnson"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `full_name` | string | No | Updated name |
| `role` | string | No | Ignored (users cannot change their own role) |
| `is_active` | bool | No | Active status |

**Response (200 OK):**

```json
{
  "id": 1,
  "email": "admin@crm.com",
  "full_name": "Alex J. Johnson",
  "role": "admin",
  "is_active": true,
  "created_at": "2026-03-10T08:00:00"
}
```

---

### PUT /auth/change-password

Change the current user's password.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "current_password": "admin123",
  "new_password": "newSecurePass456"
}
```

**Response (200 OK):**

```json
{
  "message": "Password changed successfully"
}
```

**Error (400):**

```json
{
  "detail": "Current password is incorrect"
}
```

---

## Leads

### GET /leads/

List leads with pagination and optional filters.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `skip` | int | No | Offset (default 0) |
| `limit` | int | No | Limit (default 50, max 200) |
| `status` | string | No | Filter by status: `new`, `contacted`, `qualified`, `proposal_sent`, `won`, `lost` |
| `assigned_to` | int | No | Filter by assigned user ID |
| `source` | string | No | Filter by source: `website`, `referral`, `linkedin`, `cold_call`, `advertisement`, `other` |
| `search` | string | No | Search in name, company, and email fields |

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "name": "Robert Martinez",
    "company": "TechVision Inc",
    "email": "robert@techvision.com",
    "phone": "+1-555-0101",
    "source": "linkedin",
    "status": "qualified",
    "notes": null,
    "company_size": 250,
    "industry": "technology",
    "engagement_level": 85,
    "assigned_to": 3,
    "score": 88,
    "created_at": "2026-02-15T10:30:00",
    "updated_at": "2026-02-18T14:22:00"
  }
]
```

---

### POST /leads/

Create a new lead.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "name": "Robert Martinez",
  "company": "TechVision Inc",
  "email": "robert@techvision.com",
  "phone": "+1-555-0101",
  "source": "linkedin",
  "status": "new",
  "notes": "Met at tech conference",
  "company_size": 250,
  "industry": "technology",
  "engagement_level": 85,
  "assigned_to": 3
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | string | Yes | -- | Lead's full name |
| `company` | string | No | null | Company name |
| `email` | string (email) | No | null | Email address |
| `phone` | string | No | null | Phone number |
| `source` | string | No | null | One of: `website`, `referral`, `linkedin`, `cold_call`, `advertisement`, `other` |
| `status` | string | No | `"new"` | One of: `new`, `contacted`, `qualified`, `proposal_sent`, `won`, `lost` |
| `notes` | string | No | null | Free text notes |
| `company_size` | int | No | null | Number of employees |
| `industry` | string | No | null | Industry sector |
| `engagement_level` | int | No | null | 0--100 engagement score |
| `assigned_to` | int | No | null | User ID of assigned salesperson |

**Response (201 Created):**

```json
{
  "id": 21,
  "name": "Robert Martinez",
  "company": "TechVision Inc",
  "email": "robert@techvision.com",
  "phone": "+1-555-0101",
  "source": "linkedin",
  "status": "new",
  "notes": "Met at tech conference",
  "company_size": 250,
  "industry": "technology",
  "engagement_level": 85,
  "assigned_to": 3,
  "score": null,
  "created_at": "2026-03-16T10:30:00",
  "updated_at": "2026-03-16T10:30:00"
}
```

---

### GET /leads/{lead_id}

Get a single lead by ID.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `lead_id` | int | The lead's unique ID |

**Response (200 OK):**

```json
{
  "id": 1,
  "name": "Robert Martinez",
  "company": "TechVision Inc",
  "email": "robert@techvision.com",
  "phone": "+1-555-0101",
  "source": "linkedin",
  "status": "qualified",
  "notes": null,
  "company_size": 250,
  "industry": "technology",
  "engagement_level": 85,
  "assigned_to": 3,
  "score": 88,
  "created_at": "2026-02-15T10:30:00",
  "updated_at": "2026-02-18T14:22:00"
}
```

---

### PUT /leads/{lead_id}

Update an existing lead. Changing the status automatically creates an activity log entry and sends a notification to the assigned user.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "status": "qualified",
  "engagement_level": 90,
  "notes": "Completed discovery call, ready for proposal"
}
```

All fields from `LeadCreate` are optional in the update. Only include fields you want to change.

**Response (200 OK):** Returns the full updated lead object.

---

### DELETE /leads/{lead_id}

Delete a lead.

- **Auth Required:** Yes
- **Roles:** `admin`, `manager` only

**Response (204 No Content):** Empty body.

**Error (403):** Returned if the user has the `sales` role.

---

### POST /leads/{lead_id}/convert

Convert a lead to a customer. Creates a new Customer record and sets the lead status to `won`.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (201 Created):**

```json
{
  "message": "Lead converted successfully",
  "customer_id": 9,
  "lead_id": 5
}
```

**Error (400):**

```json
{
  "detail": "Lead has already been converted"
}
```

---

### GET /leads/{lead_id}/timeline

Get the activity timeline for a specific lead.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
[
  {
    "id": 12,
    "type": "call",
    "subject": "Discovery call - Robert Martinez",
    "description": "Discovery call with Robert Martinez from TechVision Inc. Discussed project requirements and next steps.",
    "lead_id": 1,
    "customer_id": null,
    "deal_id": null,
    "user_id": 3,
    "created_at": "2026-03-14T09:15:00"
  },
  {
    "id": 8,
    "type": "email",
    "subject": "Follow-up email - Robert Martinez",
    "description": "Follow-up email with Robert Martinez from TechVision Inc. Discussed project requirements and next steps.",
    "lead_id": 1,
    "customer_id": null,
    "deal_id": null,
    "user_id": 4,
    "created_at": "2026-03-10T14:30:00"
  }
]
```

---

### GET /leads/export/csv

Export all leads as a CSV file.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):** Streaming CSV file download with headers:
- `Content-Type: text/csv`
- `Content-Disposition: attachment; filename=leads_export.csv`

CSV columns: `ID, Name, Company, Email, Phone, Source, Status, Score, Industry, Created At`

---

### POST /leads/import/csv

Import leads from a CSV file.

- **Auth Required:** Yes
- **Roles:** Any authenticated user
- **Content-Type:** `multipart/form-data`

**Request:** Upload a CSV file with the field name `file`. Expected columns: `Name, Company, Email, Phone, Source, Industry`.

**Response (200 OK):**

```json
{
  "message": "Imported 15 leads",
  "created": 15,
  "errors": []
}
```

---

### POST /leads/bulk

Perform bulk actions on multiple leads.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "lead_ids": [1, 2, 3, 5],
  "action": "update_status",
  "value": "contacted"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `lead_ids` | list[int] | Yes | IDs of leads to act on |
| `action` | string | Yes | One of: `delete`, `assign`, `update_status` |
| `value` | string | No | For `assign`: user ID as string. For `update_status`: new status string |

**Response (200 OK):**

```json
{
  "message": "Bulk update_status completed",
  "affected": 4
}
```

---

## Customers

### GET /customers/

List customers with pagination.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `skip` | int | No | Offset (default 0) |
| `limit` | int | No | Limit (default 50, max 200) |

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "company_name": "BuildRight Construction",
    "contact_person": "Steven Garcia",
    "email": "steven@buildright.com",
    "phone": "+1-555-0109",
    "address": "456 Builder Ave, Chicago, IL",
    "industry": "other",
    "plan": "enterprise",
    "notes": null,
    "converted_from_lead": 9,
    "created_by": 3,
    "created_at": "2025-11-20T10:00:00",
    "updated_at": "2025-11-20T10:00:00"
  }
]
```

---

### POST /customers/

Create a new customer.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "company_name": "Acme Corp",
  "contact_person": "John Doe",
  "email": "john@acme.com",
  "phone": "+1-555-9999",
  "address": "123 Main St, Springfield, IL",
  "industry": "technology",
  "plan": "pro",
  "notes": "Converted from trade show lead"
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `company_name` | string | Yes | -- | Company name |
| `contact_person` | string | Yes | -- | Primary contact person |
| `email` | string (email) | No | null | Email address |
| `phone` | string | No | null | Phone number |
| `address` | string | No | null | Business address |
| `industry` | string | No | null | Industry sector |
| `plan` | string | No | null | Subscription plan (e.g., `basic`, `pro`, `enterprise`) |
| `notes` | string | No | null | Additional notes |

**Response (201 Created):**

```json
{
  "id": 9,
  "company_name": "Acme Corp",
  "contact_person": "John Doe",
  "email": "john@acme.com",
  "phone": "+1-555-9999",
  "address": "123 Main St, Springfield, IL",
  "industry": "technology",
  "plan": "pro",
  "notes": "Converted from trade show lead",
  "converted_from_lead": null,
  "created_by": 1,
  "created_at": "2026-03-16T11:00:00",
  "updated_at": "2026-03-16T11:00:00"
}
```

---

### GET /customers/{customer_id}

Get a single customer by ID.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):** Returns a full customer object (same shape as the list items above).

---

### PUT /customers/{customer_id}

Update an existing customer.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "plan": "enterprise",
  "notes": "Upgraded from pro plan"
}
```

All fields are optional. Only include fields you want to change.

**Response (200 OK):** Returns the full updated customer object.

---

### DELETE /customers/{customer_id}

Delete a customer.

- **Auth Required:** Yes
- **Roles:** `admin`, `manager` only

**Response (204 No Content):** Empty body.

---

## Deals

### GET /deals/

List deals with pagination and optional stage filter.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `skip` | int | No | Offset (default 0) |
| `limit` | int | No | Limit (default 50, max 200) |
| `stage` | string | No | Filter by stage: `lead`, `qualification`, `proposal`, `negotiation`, `closed_won`, `closed_lost` |

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "title": "BuildRight Enterprise License",
    "value": 125000.00,
    "stage": "closed_won",
    "customer_id": 1,
    "lead_id": 9,
    "notes": null,
    "expected_close_date": null,
    "assigned_to": 3,
    "closed_date": "2026-03-01T00:00:00",
    "created_at": "2026-01-15T09:00:00",
    "updated_at": "2026-03-01T09:00:00"
  }
]
```

---

### POST /deals/

Create a new deal.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "title": "New SaaS License Deal",
  "value": 75000.00,
  "stage": "qualification",
  "customer_id": 3,
  "lead_id": null,
  "notes": "Enterprise tier, 50 seats",
  "expected_close_date": "2026-05-15",
  "assigned_to": 3
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `title` | string | Yes | -- | Deal title |
| `value` | float | Yes | -- | Deal monetary value |
| `stage` | string | No | `"lead"` | Pipeline stage: `lead`, `qualification`, `proposal`, `negotiation`, `closed_won`, `closed_lost` |
| `customer_id` | int | No | null | Associated customer ID |
| `lead_id` | int | No | null | Associated lead ID |
| `notes` | string | No | null | Additional notes |
| `expected_close_date` | date | No | null | Expected close date (YYYY-MM-DD) |
| `assigned_to` | int | No | null | Assigned user ID |

**Response (201 Created):**

```json
{
  "id": 17,
  "title": "New SaaS License Deal",
  "value": 75000.00,
  "stage": "qualification",
  "customer_id": 3,
  "lead_id": null,
  "notes": "Enterprise tier, 50 seats",
  "expected_close_date": "2026-05-15",
  "assigned_to": 3,
  "closed_date": null,
  "created_at": "2026-03-16T12:00:00",
  "updated_at": "2026-03-16T12:00:00"
}
```

---

### GET /deals/{deal_id}

Get a single deal by ID.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):** Returns a full deal object.

---

### PUT /deals/{deal_id}

Update an existing deal. Changing the stage to `closed_won` or `closed_lost` automatically sets the `closed_date`. Stage changes also create an activity log entry and send notifications to the deal owner.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "stage": "closed_won",
  "value": 80000.00
}
```

**Response (200 OK):** Returns the full updated deal object.

---

### DELETE /deals/{deal_id}

Delete a deal.

- **Auth Required:** Yes
- **Roles:** `admin`, `manager` only

**Response (204 No Content):** Empty body.

---

### GET /deals/pipeline/summary

Get count and total value per pipeline stage.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
[
  {
    "stage": "lead",
    "count": 3,
    "total_value": 512000.00
  },
  {
    "stage": "qualification",
    "count": 3,
    "total_value": 450000.00
  },
  {
    "stage": "proposal",
    "count": 3,
    "total_value": 695000.00
  },
  {
    "stage": "negotiation",
    "count": 2,
    "total_value": 395000.00
  },
  {
    "stage": "closed_won",
    "count": 5,
    "total_value": 580000.00
  },
  {
    "stage": "closed_lost",
    "count": 0,
    "total_value": 0.00
  }
]
```

---

## Tasks

### GET /tasks/

List tasks with optional filters.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `skip` | int | No | Offset (default 0) |
| `limit` | int | No | Limit (default 50, max 200) |
| `status` | string | No | Filter: `pending`, `in_progress`, `completed`, `cancelled` |
| `priority` | string | No | Filter: `low`, `medium`, `high`, `urgent` |
| `assigned_to` | int | No | Filter by assigned user ID |
| `due_date` | date | No | Filter by exact due date (YYYY-MM-DD) |

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "title": "Follow up with Jennifer Lee",
    "description": "Discuss CloudFirst proposal pricing and timeline",
    "due_date": "2026-03-16T00:00:00",
    "priority": "high",
    "status": "pending",
    "assigned_to": 4,
    "lead_id": 2,
    "customer_id": null,
    "deal_id": null,
    "created_at": "2026-03-12T08:00:00",
    "updated_at": "2026-03-12T08:00:00"
  }
]
```

---

### POST /tasks/

Create a new task.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "title": "Schedule product demo",
  "description": "Set up demo environment for client presentation",
  "due_date": "2026-03-20T14:00:00",
  "priority": "high",
  "status": "pending",
  "assigned_to": 3,
  "lead_id": 5,
  "customer_id": null,
  "deal_id": null
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `title` | string | Yes | -- | Task title |
| `description` | string | No | null | Task description |
| `due_date` | datetime | No | null | Due date and time |
| `priority` | string | No | `"medium"` | One of: `low`, `medium`, `high`, `urgent` |
| `status` | string | No | `"pending"` | One of: `pending`, `in_progress`, `completed`, `cancelled` |
| `assigned_to` | int | No | null | Assigned user ID |
| `lead_id` | int | No | null | Associated lead ID |
| `customer_id` | int | No | null | Associated customer ID |
| `deal_id` | int | No | null | Associated deal ID |

**Response (201 Created):** Returns the full task object with `id`, `created_at`, and `updated_at`.

---

### GET /tasks/{task_id}

Get a single task by ID.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):** Returns a full task object.

---

### PUT /tasks/{task_id}

Update an existing task.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "status": "completed",
  "priority": "medium"
}
```

**Response (200 OK):** Returns the full updated task object.

---

### DELETE /tasks/{task_id}

Delete a task.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (204 No Content):** Empty body.

---

### GET /tasks/my/today

Get the current user's tasks that are due today or overdue (excluding completed/cancelled).

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
[
  {
    "id": 2,
    "title": "Send contract to Nexus Innovations",
    "description": "Prepare and send the final contract for platform migration",
    "due_date": "2026-03-16T00:00:00",
    "priority": "urgent",
    "status": "in_progress",
    "assigned_to": 2,
    "lead_id": null,
    "customer_id": null,
    "deal_id": 3,
    "created_at": "2026-03-14T09:00:00",
    "updated_at": "2026-03-14T09:00:00"
  }
]
```

---

## Activities

### GET /activities/

List activities with optional entity filters.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `skip` | int | No | Offset (default 0) |
| `limit` | int | No | Limit (default 50, max 200) |
| `lead_id` | int | No | Filter by lead ID |
| `customer_id` | int | No | Filter by customer ID |
| `deal_id` | int | No | Filter by deal ID |

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "type": "call",
    "subject": "Discovery call - Robert Martinez",
    "description": "Discovery call with Robert Martinez from TechVision Inc. Discussed project requirements and next steps.",
    "lead_id": 1,
    "customer_id": null,
    "deal_id": null,
    "user_id": 3,
    "created_at": "2026-03-14T09:15:00"
  }
]
```

---

### POST /activities/

Create a new activity. The `user_id` is automatically set to the authenticated user.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "type": "call",
  "subject": "Follow-up call with prospect",
  "description": "Discussed pricing options and implementation timeline",
  "lead_id": 3,
  "customer_id": null,
  "deal_id": null
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `type` | string | Yes | -- | Activity type: `call`, `email`, `meeting`, `note` |
| `subject` | string | Yes | -- | Short subject line |
| `description` | string | No | null | Detailed description |
| `lead_id` | int | No | null | Associated lead ID |
| `customer_id` | int | No | null | Associated customer ID |
| `deal_id` | int | No | null | Associated deal ID |

**Response (201 Created):**

```json
{
  "id": 55,
  "type": "call",
  "subject": "Follow-up call with prospect",
  "description": "Discussed pricing options and implementation timeline",
  "lead_id": 3,
  "customer_id": null,
  "deal_id": null,
  "user_id": 1,
  "created_at": "2026-03-16T13:45:00"
}
```

---

### GET /activities/{activity_id}

Get a single activity by ID.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):** Returns a full activity object.

---

## Campaigns

### GET /campaigns/

List campaigns with pagination.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `skip` | int | No | Offset (default 0) |
| `limit` | int | No | Limit (default 50, max 200) |

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "campaign_name": "Q1 LinkedIn Outreach",
    "channel": "social",
    "budget": 15000.00,
    "status": "completed",
    "start_date": "2025-12-16",
    "end_date": "2026-02-14",
    "leads_generated": 45,
    "conversion_rate": 12.5,
    "created_by": 2,
    "created_at": "2025-12-10T08:00:00",
    "updated_at": "2025-12-10T08:00:00"
  }
]
```

---

### POST /campaigns/

Create a new campaign.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "campaign_name": "Spring Product Launch",
  "channel": "email",
  "budget": 10000.00,
  "status": "draft",
  "start_date": "2026-04-01",
  "end_date": "2026-04-30"
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `campaign_name` | string | Yes | -- | Campaign name |
| `channel` | string | Yes | -- | Channel: `email`, `social`, `ppc`, `content`, `referral` |
| `budget` | float | No | 0.0 | Campaign budget |
| `status` | string | No | `"draft"` | Status: `draft`, `active`, `paused`, `completed` |
| `start_date` | date | No | null | Start date (YYYY-MM-DD) |
| `end_date` | date | No | null | End date (YYYY-MM-DD) |

**Response (201 Created):**

```json
{
  "id": 9,
  "campaign_name": "Spring Product Launch",
  "channel": "email",
  "budget": 10000.00,
  "status": "draft",
  "start_date": "2026-04-01",
  "end_date": "2026-04-30",
  "leads_generated": 0,
  "conversion_rate": 0.0,
  "created_by": 1,
  "created_at": "2026-03-16T14:00:00",
  "updated_at": "2026-03-16T14:00:00"
}
```

---

### GET /campaigns/{campaign_id}

Get a single campaign by ID.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):** Returns a full campaign object.

---

### PUT /campaigns/{campaign_id}

Update an existing campaign.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "status": "active",
  "budget": 12000.00,
  "leads_generated": 25,
  "conversion_rate": 15.5
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `campaign_name` | string | No | Campaign name |
| `channel` | string | No | Channel type |
| `budget` | float | No | Budget |
| `status` | string | No | Status |
| `start_date` | date | No | Start date |
| `end_date` | date | No | End date |
| `leads_generated` | int | No | Number of leads generated |
| `conversion_rate` | float | No | Conversion rate percentage |

**Response (200 OK):** Returns the full updated campaign object.

---

### DELETE /campaigns/{campaign_id}

Delete a campaign.

- **Auth Required:** Yes
- **Roles:** `admin` only

**Response (204 No Content):** Empty body.

---

## Dashboard

### GET /dashboard/stats

Get aggregate dashboard statistics.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
{
  "total_leads": 20,
  "new_leads_this_month": 5,
  "conversion_rate": 10.0,
  "total_revenue": 580000.00,
  "pipeline_value": 2052000.00,
  "active_deals": 11,
  "tasks_due_today": 3,
  "top_sources": [
    { "source": "referral", "count": 5 },
    { "source": "linkedin", "count": 5 },
    { "source": "website", "count": 4 },
    { "source": "cold_call", "count": 3 },
    { "source": "advertisement", "count": 3 }
  ]
}
```

---

### GET /dashboard/revenue-chart

Get monthly revenue data for the last 12 months (closed-won deals).

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
[
  { "month": "Apr 2025", "revenue": 0.0 },
  { "month": "May 2025", "revenue": 0.0 },
  { "month": "Jun 2025", "revenue": 0.0 },
  { "month": "Jul 2025", "revenue": 0.0 },
  { "month": "Aug 2025", "revenue": 0.0 },
  { "month": "Sep 2025", "revenue": 0.0 },
  { "month": "Oct 2025", "revenue": 0.0 },
  { "month": "Nov 2025", "revenue": 0.0 },
  { "month": "Dec 2025", "revenue": 65000.0 },
  { "month": "Jan 2026", "revenue": 115000.0 },
  { "month": "Feb 2026", "revenue": 315000.0 },
  { "month": "Mar 2026", "revenue": 210000.0 }
]
```

---

### GET /dashboard/pipeline-chart

Get pipeline stage distribution (count and value per stage).

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
[
  { "stage": "lead", "count": 3, "value": 512000.0 },
  { "stage": "qualification", "count": 3, "value": 450000.0 },
  { "stage": "proposal", "count": 3, "value": 695000.0 },
  { "stage": "negotiation", "count": 2, "value": 395000.0 },
  { "stage": "closed_won", "count": 5, "value": 580000.0 }
]
```

---

### GET /dashboard/search

Global search across leads, customers, deals, and tasks.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | Yes | Search term (minimum 1 character) |

**Response (200 OK):**

```json
{
  "leads": [
    { "id": 1, "name": "Robert Martinez", "type": "lead", "subtitle": "TechVision Inc" }
  ],
  "customers": [
    { "id": 3, "name": "Nexus Innovations", "type": "customer", "subtitle": "Laura Hernandez" }
  ],
  "deals": [
    { "id": 8, "name": "TechVision Consulting", "type": "deal", "subtitle": "$75,000" }
  ],
  "tasks": []
}
```

---

### GET /dashboard/audit-logs

Get audit log entries. Restricted to admin and manager roles.

- **Auth Required:** Yes
- **Roles:** `admin`, `manager` only

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `skip` | int | No | Offset (default 0) |
| `limit` | int | No | Limit (default 50, max 200) |
| `entity_type` | string | No | Filter: `lead`, `customer`, `deal`, `task`, `activity`, `campaign` |

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "user_id": 1,
    "action": "create",
    "entity_type": "lead",
    "entity_id": 21,
    "details": { "name": "Robert Martinez" },
    "created_at": "2026-03-16T10:30:00"
  }
]
```

---

## AI Features

All AI endpoints work in two modes:
1. **With OpenAI API Key:** Uses the configured OpenAI model (e.g., `gpt-3.5-turbo`) for intelligent analysis.
2. **Without API Key:** Falls back to rule-based heuristics that still provide useful results.

### POST /ai/score-lead

Score a single lead by ID and persist the score to the database.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "lead_id": 1
}
```

**Response (200 OK):**

```json
{
  "lead_id": 1,
  "score": 88,
  "factors": {
    "company_size": 20,
    "engagement_level": 25,
    "source_quality": 15,
    "industry_fit": 18,
    "data_completeness": 10
  },
  "recommendation": "High-priority lead. Schedule a demo and send a personalized proposal within the next 48 hours."
}
```

---

### POST /ai/score-all-leads

Batch-score all leads that have not been scored yet (score equals 0).

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body:** None (empty POST).

**Response (200 OK):**

```json
[
  {
    "lead_id": 6,
    "score": 42,
    "factors": {
      "company_size": 8,
      "engagement_level": 10,
      "source_quality": 12,
      "industry_fit": 7,
      "data_completeness": 5
    },
    "recommendation": "Low-priority lead. Add to nurture campaign and monitor engagement over the next 30 days."
  }
]
```

Returns an empty array `[]` if all leads are already scored.

---

### POST /ai/analyze-lead/{lead_id}

Get AI-powered analysis and suggestions for a specific lead, including recent activity history.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `lead_id` | int | The lead's unique ID |

**Response (200 OK):**

```json
{
  "lead_id": 1,
  "suggestions": [
    "Schedule a technical deep-dive meeting to address specific requirements",
    "Send case studies from similar technology companies",
    "Introduce the lead to a solutions architect for technical validation",
    "Prepare a customized ROI analysis based on their company size"
  ],
  "priority": "high",
  "next_action": "Schedule a product demo within the next 3 business days and send a tailored proposal."
}
```

---

### POST /ai/generate-email

Generate a personalized sales email for a lead.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "lead_id": 1,
  "product": "CRM Enterprise Suite",
  "tone": "professional"
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `lead_id` | int | Yes | -- | Target lead ID |
| `product` | string | Yes | -- | Product/service name to pitch |
| `tone` | string | No | `"professional"` | Email tone (e.g., `professional`, `friendly`, `casual`) |

**Response (200 OK):**

```json
{
  "subject": "Elevate TechVision's Operations with Our CRM Enterprise Suite",
  "body": "Dear Robert,\n\nI hope this message finds you well. I wanted to reach out regarding how our CRM Enterprise Suite could help TechVision Inc streamline operations and drive growth...\n\nWould you be available for a brief call this week to discuss how we can support your team's goals?\n\nBest regards",
  "lead_name": "Robert Martinez",
  "company": "TechVision Inc"
}
```

---

### GET /ai/insights

Get AI-generated business insights from CRM data, including conversion predictions.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
{
  "insights": [
    {
      "category": "revenue",
      "title": "Strong Q1 Performance",
      "description": "Total closed revenue of $580,000 across 5 deals this quarter.",
      "priority": "info"
    },
    {
      "category": "pipeline",
      "title": "Large Pipeline Value",
      "description": "Active pipeline worth $2.05M across 11 open deals.",
      "priority": "positive"
    },
    {
      "category": "leads",
      "title": "Referral Source Performing Best",
      "description": "Referral leads have the highest conversion rate at 22.8%.",
      "priority": "positive"
    }
  ],
  "conversion_predictions": [
    {
      "lead_id": 2,
      "lead_name": "Jennifer Lee",
      "company": "CloudFirst Solutions",
      "predicted_probability": 0.92,
      "estimated_value": 320000.0
    },
    {
      "lead_id": 7,
      "lead_name": "Chris Brown",
      "company": "DataStream Analytics",
      "predicted_probability": 0.88,
      "estimated_value": 145000.0
    }
  ]
}
```

---

### GET /ai/recommendations

Get follow-up recommendations for leads that have gone stale (no recent activity).

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
{
  "recommendations": [
    {
      "lead_id": 11,
      "lead_name": "Ryan Hughes",
      "company": "LogiTrans Shipping",
      "days_since_contact": 12,
      "recommended_action": "Send a check-in email referencing their logistics challenges",
      "urgency": "high"
    },
    {
      "lead_id": 6,
      "lead_name": "Amanda Foster",
      "company": "GreenEnergy Co",
      "days_since_contact": 8,
      "recommended_action": "Schedule an introductory call to understand their needs",
      "urgency": "medium"
    }
  ],
  "total": 2
}
```

---

### GET /ai/detect-duplicates

Detect potential duplicate leads based on email and name matching.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
{
  "duplicates": [
    {
      "type": "email_match",
      "lead_1": { "id": 3, "name": "David Thompson", "email": "david@financehub.com" },
      "lead_2": { "id": 22, "name": "Dave Thompson", "email": "david@financehub.com" },
      "confidence": 95
    }
  ],
  "total": 1
}
```

---

## Notifications

### GET /notifications/

List notifications for the current user.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `unread_only` | bool | No | false | If true, return only unread notifications |
| `skip` | int | No | 0 | Offset |
| `limit` | int | No | 20 | Max 100 |

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "title": "New lead assigned",
    "message": "Robert Martinez from TechVision Inc has been assigned to Mike Chen",
    "type": "info",
    "is_read": false,
    "link": "/leads/1",
    "created_at": "2026-03-15T14:30:00"
  },
  {
    "id": 2,
    "title": "Deal closed!",
    "message": "BuildRight Enterprise License worth $125,000 has been closed",
    "type": "success",
    "is_read": false,
    "link": "/deals/1",
    "created_at": "2026-03-15T10:00:00"
  }
]
```

---

### GET /notifications/count

Get the count of unread notifications for the current user.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
{
  "unread_count": 4
}
```

---

### PUT /notifications/{notification_id}/read

Mark a single notification as read.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `notification_id` | int | The notification's unique ID |

**Response (200 OK):**

```json
{
  "message": "Marked as read"
}
```

---

### PUT /notifications/read-all

Mark all notifications as read for the current user.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
{
  "message": "All notifications marked as read"
}
```

---

## Automations

Automation rules allow you to define trigger-action workflows that execute automatically when specific CRM events occur. For example, you can automatically assign a lead to a sales rep when its score exceeds a threshold, or create a follow-up task when a deal changes stage.

**Trigger Types:**

| Value | Description |
|-------|-------------|
| `lead_score_above` | Fires when a lead's score exceeds a configured threshold |
| `lead_status_change` | Fires when a lead's status changes |
| `deal_stage_change` | Fires when a deal moves to a different pipeline stage |
| `task_overdue` | Fires when a task passes its due date |
| `no_contact_days` | Fires when a lead has had no activity for N days |

**Action Types:**

| Value | Description |
|-------|-------------|
| `assign_to` | Assign the entity to a specific user |
| `change_status` | Update the entity's status |
| `create_task` | Create a new task linked to the entity |
| `send_notification` | Send a notification to a user |

---

### GET /automations/

List all automation rules, ordered by most recently created.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "name": "High-Score Lead Assignment",
    "description": "Automatically assign leads to senior sales rep when score exceeds 80",
    "trigger": "lead_score_above",
    "trigger_config": { "threshold": 80 },
    "action": "assign_to",
    "action_config": { "user_id": 3 },
    "is_active": true,
    "created_by": 1,
    "created_at": "2026-03-10T09:00:00",
    "updated_at": "2026-03-10T09:00:00"
  },
  {
    "id": 2,
    "name": "Stale Lead Follow-Up",
    "description": "Create a follow-up task when a lead has no contact for 7 days",
    "trigger": "no_contact_days",
    "trigger_config": { "days": 7 },
    "action": "create_task",
    "action_config": { "title": "Follow up with stale lead", "priority": "high" },
    "is_active": true,
    "created_by": 1,
    "created_at": "2026-03-08T14:30:00",
    "updated_at": "2026-03-08T14:30:00"
  }
]
```

---

### POST /automations/

Create a new automation rule. The `created_by` field is automatically set to the authenticated user.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Request Body (JSON):**

```json
{
  "name": "Deal Stage Notification",
  "description": "Notify the account manager when a deal moves to negotiation stage",
  "trigger": "deal_stage_change",
  "trigger_config": { "stage": "negotiation" },
  "action": "send_notification",
  "action_config": { "message": "Deal has entered negotiation stage" },
  "is_active": true
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | string | Yes | -- | Rule name |
| `description` | string | No | null | Human-readable description of the rule |
| `trigger` | string | Yes | -- | Trigger type (see table above) |
| `trigger_config` | object | No | `{}` | Trigger-specific configuration (e.g., threshold values) |
| `action` | string | Yes | -- | Action type (see table above) |
| `action_config` | object | No | `{}` | Action-specific configuration (e.g., target user, task details) |
| `is_active` | bool | No | `true` | Whether the rule is enabled |

**Response (201 Created):**

```json
{
  "id": 3,
  "name": "Deal Stage Notification",
  "description": "Notify the account manager when a deal moves to negotiation stage",
  "trigger": "deal_stage_change",
  "trigger_config": { "stage": "negotiation" },
  "action": "send_notification",
  "action_config": { "message": "Deal has entered negotiation stage" },
  "is_active": true,
  "created_by": 1,
  "created_at": "2026-03-16T11:00:00",
  "updated_at": "2026-03-16T11:00:00"
}
```

---

### PUT /automations/{rule_id}

Update an existing automation rule. Only the fields provided in the request body are updated.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `rule_id` | int | The automation rule's unique ID |

**Request Body (JSON):**

```json
{
  "description": "Updated: assign to senior rep when score exceeds 85",
  "trigger_config": { "threshold": 85 },
  "is_active": false
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | No | Rule name |
| `description` | string | No | Rule description |
| `trigger_config` | object | No | Updated trigger configuration |
| `action_config` | object | No | Updated action configuration |
| `is_active` | bool | No | Enable or disable the rule |

**Response (200 OK):**

```json
{
  "id": 1,
  "name": "High-Score Lead Assignment",
  "description": "Updated: assign to senior rep when score exceeds 85",
  "trigger": "lead_score_above",
  "trigger_config": { "threshold": 85 },
  "action": "assign_to",
  "action_config": { "user_id": 3 },
  "is_active": false,
  "created_by": 1,
  "created_at": "2026-03-10T09:00:00",
  "updated_at": "2026-03-16T11:30:00"
}
```

**Error (404 Not Found):**

```json
{
  "detail": "Rule not found"
}
```

---

### DELETE /automations/{rule_id}

Delete an automation rule. Restricted to admin and manager roles.

- **Auth Required:** Yes
- **Roles:** `admin`, `manager` only

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `rule_id` | int | The automation rule's unique ID |

**Response (204 No Content):** Empty body.

**Error (404 Not Found):**

```json
{
  "detail": "Rule not found"
}
```

---

## Attachments

File attachments can be linked to any CRM entity (leads, customers, or deals) via the `entity_type` and `entity_id` parameters. Files are uploaded using multipart form data and stored on the server filesystem.

**Supported Entity Types:**

| Value | Description |
|-------|-------------|
| `lead` | Attach file to a lead |
| `customer` | Attach file to a customer |
| `deal` | Attach file to a deal |

---

### POST /attachments/

Upload a file attachment linked to a CRM entity. The file is sent as multipart form data, with the entity reference passed as query parameters.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `entity_type` | string | Yes | Entity type: `lead`, `customer`, or `deal` |
| `entity_id` | int | Yes | ID of the entity to attach the file to |

**Request:** `multipart/form-data`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | file | Yes | The file to upload |

**Example (cURL):**

```bash
curl -X POST "http://localhost:8000/attachments/?entity_type=deal&entity_id=3" \
  -H "Authorization: Bearer <access_token>" \
  -F "file=@/path/to/proposal.pdf"
```

**Response (201 Created):**

```json
{
  "id": 1,
  "filename": "proposal.pdf",
  "file_size": 245830,
  "mime_type": "application/pdf",
  "entity_type": "deal",
  "entity_id": 3,
  "uploaded_by": 1,
  "created_at": "2026-03-16T12:00:00"
}
```

---

### GET /attachments/

List attachments for a specific CRM entity, ordered by most recently uploaded.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `entity_type` | string | Yes | Entity type: `lead`, `customer`, or `deal` |
| `entity_id` | int | Yes | ID of the entity to list attachments for |

**Example Request:**

```
GET /attachments/?entity_type=deal&entity_id=3
```

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "filename": "proposal.pdf",
    "file_size": 245830,
    "mime_type": "application/pdf",
    "entity_type": "deal",
    "entity_id": 3,
    "uploaded_by": 1,
    "created_at": "2026-03-16T12:00:00"
  },
  {
    "id": 2,
    "filename": "meeting-notes.docx",
    "file_size": 18204,
    "mime_type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "entity_type": "deal",
    "entity_id": 3,
    "uploaded_by": 2,
    "created_at": "2026-03-15T16:45:00"
  }
]
```

---

### DELETE /attachments/{attachment_id}

Delete an attachment. Removes both the database record and the file from the server filesystem.

- **Auth Required:** Yes
- **Roles:** Any authenticated user

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `attachment_id` | int | The attachment's unique ID |

**Response (204 No Content):** Empty body.

**Error (404 Not Found):**

```json
{
  "detail": "Attachment not found"
}
```
