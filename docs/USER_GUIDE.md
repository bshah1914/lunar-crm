# AI-Powered CRM - User Guide

Welcome to the AI-Powered CRM! This guide will walk you through every feature of the system in plain, easy-to-follow language. Whether you have never used a CRM before or you are switching from another system, this guide is written for you. Take your time reading through each section, and feel free to come back to any part whenever you need a refresher.

---

## Table of Contents

1. [Getting Started](#1-getting-started)
2. [Dashboard](#2-dashboard)
3. [Managing Leads](#3-managing-leads)
4. [Managing Customers](#4-managing-customers)
5. [Sales Pipeline](#5-sales-pipeline)
6. [Tasks & Follow-ups](#6-tasks--follow-ups)
7. [Marketing Campaigns](#7-marketing-campaigns)
8. [AI Features](#8-ai-features)
9. [Reports & Analytics](#9-reports--analytics)
10. [Settings](#10-settings)
11. [User Roles Explained](#11-user-roles-explained)
12. [Registration & Account Creation](#12-registration--account-creation)
13. [Notifications](#13-notifications)
14. [Automations & Workflow Rules](#14-automations--workflow-rules)
15. [File Attachments](#15-file-attachments)
16. [Audit Trail](#16-audit-trail)
17. [Tips & Best Practices](#17-tips--best-practices)
18. [FAQ](#18-faq)

---

## 1. Getting Started

### How to Access the CRM

1. Open your web browser (Chrome, Firefox, Safari, or Edge all work well).
2. Type the CRM web address (URL) into the address bar at the top of the browser. Your administrator will provide this URL -- it typically looks something like `http://yourcompany.com` or `http://localhost:3000` if you are running locally.
3. Press **Enter** on your keyboard.
4. The login page will appear.

### Login Page Walkthrough

The login page is split into two halves:

- **Left side**: A blue/indigo panel showing the CRM brand name and a list of key features (Lead Management, Sales Pipeline, Task Management, Email Integration, Analytics & Reports, and AI-Powered Insights). This is just for information -- you do not need to click anything here.
- **Right side**: This is where you sign in. You will see:
  - A "Welcome Back" heading
  - An **Email address** field (with an envelope icon)
  - A **Password** field (with a lock icon and an eye icon to show/hide your password)
  - A **Remember me** checkbox (check this if you want to stay logged in on your computer)
  - A **Forgot password?** link
  - A blue **Sign in** button
  - Options to sign in with Google or Microsoft (if configured by your admin)
  - A **Sign up** link at the bottom if you need to create a new account

### First Login with Default Credentials

If this is a fresh installation and no accounts have been created yet, use these default credentials:

- **Email**: `admin@crm.com`
- **Password**: `admin123`

**Step-by-step first login:**

1. In the **Email address** field, type: `admin@crm.com`
2. In the **Password** field, type: `admin123`
3. Click the blue **Sign in** button.
4. You will be taken to the Dashboard.

> **Important**: For security, change your password immediately after your first login. See [Section 10: Settings](#10-settings) for instructions.

### Understanding the Interface Layout

Once you are logged in, the interface has three main areas:

#### Sidebar (Left Side)
A dark navigation panel on the left side of the screen. It is organized into three sections:

- **MAIN**
  - **Dashboard** -- Your home page with an overview of everything
  - **Leads** -- Manage potential customers
  - **Customers** -- Manage confirmed customers

- **MANAGEMENT**
  - **Pipeline** -- Visual board to track deals through stages
  - **Tasks** -- To-do items and follow-ups
  - **Campaigns** -- Marketing campaign tracking
  - **Automations** -- Automation rules for your workflow

- **INTELLIGENCE**
  - **AI Insights** -- AI-powered recommendations and email generation
  - **Reports** -- Detailed analytics and charts
  - **Audit Trail** -- History of all actions taken in the system
  - **Settings** -- Your profile and preferences

At the bottom of the sidebar, you will see your name, your role badge (Admin, Manager, or Sales), and a logout button (door icon).

#### Top Bar
The bar along the top of the page. It contains search functionality and notifications.

#### Main Content Area
The large area to the right of the sidebar. This is where the page content appears -- dashboards, forms, tables, and charts all display here.

---

## 2. Dashboard

The Dashboard is the first thing you see when you log in. It gives you a quick snapshot of your sales performance and activity. Think of it as the "home screen" of your CRM.

### Welcome Banner

At the very top, you will see a personalized greeting:
- It says "Good morning," "Good afternoon," or "Good evening" along with your first name.
- It shows today's date.
- It tells you how many **active deals** you have and their total **pipeline value** (the combined dollar amount of all deals currently in progress).

### KPI Cards (Key Performance Indicators)

Below the welcome banner are four colorful cards. Each one shows an important number about your business:

| Card | What It Means |
|------|---------------|
| **Total Leads** | The total number of leads (potential customers) in the system. Below it shows how many are new this month. |
| **Conversion Rate** | The percentage of leads that have become customers. For example, if 10 out of 100 leads became customers, your conversion rate is 10%. |
| **Revenue** | The total dollar amount from all closed (won) deals. This is the money your team has brought in. |
| **Pipeline Value** | The total dollar amount of all deals currently in progress (not yet won or lost). Below it shows the number of active deals. |

Each card also has a small sparkline (a tiny line chart) showing the trend over time.

### Quick Actions

Below the KPI cards are four shortcut buttons to help you do things faster:

1. **Add Lead** -- Click to jump to the Leads page and create a new lead.
2. **Create Deal** -- Click to go to the Pipeline page and start a new deal.
3. **New Task** -- Click to go to the Tasks page and create a follow-up task.
4. **AI Insights** -- Click to view AI-powered recommendations and analysis.

### Revenue Overview Chart

A large line chart showing your revenue over time. It displays months along the bottom and dollar amounts on the left side. Use this to see if your revenue is trending upward or downward.

### Lead Sources Chart

A chart showing where your leads come from (Website, Referral, Social Media, Email Campaign, Cold Call, Trade Show, or Other). This helps you understand which channels bring in the most leads so you can invest more in what works.

### Pipeline Distribution Chart

A chart showing how your deals are distributed across the different pipeline stages (Lead, Qualification, Proposal, Negotiation, Closed Won, Closed Lost). This tells you where most of your deals are sitting right now.

### My Tasks Today

A widget showing tasks that are due today. Each task displays its title, due time, and priority level. Use this to plan your day and make sure you do not miss any follow-ups.

### Top Leads

A section showing your highest-scoring leads. Each entry shows the lead's name, company, and their AI score. The color indicates quality:
- **Green (70+)**: High-quality lead, likely to convert
- **Amber (40-69)**: Medium quality, needs more nurturing
- **Gray (below 40)**: Lower priority

### Recent Activity

A feed of the latest actions taken in the CRM, such as leads being created, deals being updated, or tasks being completed. This keeps your team aligned on what is happening.

---

## 3. Managing Leads

### What Is a Lead?

A **lead** is a person or company that has shown some interest in your product or service, but has not yet become a paying customer. Think of leads as "potential customers." For example:
- Someone who filled out a form on your website
- A person you met at a trade show who gave you their business card
- Someone a colleague recommended you speak with

Your goal is to learn more about each lead, build a relationship, and eventually convert them into a paying customer.

### Viewing All Leads

1. Click **Leads** in the sidebar.
2. You will see the **Lead Management** page with a header showing the total number of leads.
3. Below the header is a filter bar and then a table (or grid) of all your leads.

#### The Leads Table -- Columns Explained

| Column | What It Shows |
|--------|---------------|
| **Name** | The lead's full name and company. An avatar with their initials is shown to the left. |
| **Email** | Their email address. Hover over a row to see a copy button -- click it to copy the email to your clipboard. |
| **Status** | A colored badge showing where the lead is in your process (see status descriptions below). |
| **Score** | A progress bar and number (0-100) showing how likely this lead is to become a customer. Higher is better. |
| **Source** | Where this lead came from (Website, Referral, Social Media, etc.). |
| **Last Activity** | How long ago the lead record was last updated (e.g., "2h ago," "3d ago"). |

#### Switching Between List and Grid View

In the top-right corner of the filter bar, you will see two small icons:
- **List icon** (horizontal lines) -- Shows leads in a table format. Best for scanning many leads quickly.
- **Grid icon** (squares) -- Shows leads as individual cards. Best for a visual overview.

Click either icon to switch views.

### Filtering Leads

Use the filter bar to narrow down your leads:

#### By Status
Click the **All Statuses** dropdown and select one:
- **New** -- A fresh lead that has not been contacted yet.
- **Contacted** -- You have reached out to this lead at least once.
- **Qualified** -- After talking to them, you have determined they are a good fit for your product.
- **Lost** -- This lead is not interested or not a good fit.
- **Converted** -- This lead has become a paying customer. Congratulations!

#### By Source
Click the **All Sources** dropdown and select one:
- **Website** -- They found you through your website.
- **Referral** -- Someone recommended them to you.
- **Social Media** -- They came from a social media platform.
- **Email Campaign** -- They responded to a marketing email.
- **Cold Call** -- You reached out to them proactively.
- **Trade Show** -- You met them at a trade show or event.
- **Other** -- Any other source.

#### By AI Score
Click the **All Scores** dropdown and select:
- **High (>60)** -- Best leads, most likely to convert.
- **Medium (30-60)** -- Decent leads, worth nurturing.
- **Low (<30)** -- Lower-priority leads.

#### Searching Leads
Type a name, email, or company name into the **Search** bar. The list updates in real time as you type.

#### Clearing Filters
If you have applied any filters, a red **Clear Filters** button will appear. Click it to remove all filters and see every lead again.

### Creating a New Lead

1. On the Leads page, click the white **Add Lead** button in the top-right corner.
2. A popup (modal) window will appear titled "Add New Lead."
3. Fill in the form:

| Field | Required? | Description |
|-------|-----------|-------------|
| **Name** | Yes | The lead's full name (e.g., "John Doe"). |
| **Company** | No | The company they work for (e.g., "Acme Inc."). |
| **Email** | No | Their email address (e.g., "john@example.com"). |
| **Phone** | No | Their phone number (e.g., "+1 (555) 123-4567"). |
| **Source** | No | Where the lead came from. Select from the dropdown. |
| **Status** | No | The current status. Defaults to "New." |
| **Industry** | No | The industry they work in (e.g., "Technology"). |
| **Company Size** | No | How many employees (e.g., "50-100"). |
| **Assigned To** | No | The User ID of the team member responsible for this lead. |
| **Engagement Level** | No | A slider from 0% to 100% indicating how engaged the lead is. |
| **Notes** | No | Any extra information about the lead. |

4. Click the blue **Create Lead** button at the bottom of the form.
5. You will see a success message, and the new lead will appear in your list.

### Editing a Lead

1. Click on the lead's row in the table (or card in grid view) to open their detail page.
2. On the right side under "Quick Actions," click **Edit Lead**.
3. The edit form will appear with all the current information pre-filled.
4. Make your changes.
5. Click **Update Lead** to save.

### Deleting a Lead

1. Open the lead's detail page by clicking on them in the list.
2. Under "Quick Actions" on the right side, click **Delete Lead** (red button).
3. A confirmation popup will ask "Are you sure?" along with the lead's name.
4. Click **Delete** to permanently remove the lead, or **Cancel** to go back.

> **Warning**: Deleting a lead cannot be undone. All information about this lead will be permanently removed.

### Lead Detail Page

When you click on a lead, you are taken to their detail page. Here is what you will find:

#### Lead Information Card (Left Side)
Displays all the key details about the lead:
- Email (with envelope icon)
- Phone (with phone icon)
- Industry (with building icon)
- Company Size (with chart icon)
- Source (where they came from)
- Created Date (when the lead was added)

#### Notes Section
Shows any notes that were added when the lead was created or edited. This is a great place to log important details about conversations or needs.

#### Activity Timeline
A chronological list of everything that has happened with this lead. Each entry shows:
- What happened (e.g., "Lead created," "Status changed to Contacted")
- When it happened
- Who did it

#### Lead Score (Right Side)
A large circular display showing the lead's AI-generated score from 0 to 100:

| Score Range | Label | What It Means |
|-------------|-------|---------------|
| **80-100** | Hot | This lead is highly likely to become a customer. Reach out immediately! |
| **60-79** | Warm | Good potential. Schedule a follow-up within 48 hours. |
| **40-59** | Cool | Needs more nurturing. Add them to a drip campaign and monitor engagement. |
| **0-39** | Cold | Low priority. Keep them in the pipeline, but focus your energy elsewhere. |

A progress bar below the score gives you a visual representation.

#### Quick Actions (Right Side)
- **Edit Lead** -- Opens the edit form.
- **Convert to Customer** -- Turns this lead into a customer (see below).
- **AI Analysis** -- Asks the AI to analyze this lead and provide suggestions (see AI Features section).
- **Delete Lead** -- Removes this lead.

#### Converting a Lead to Customer

"Converting" a lead means officially recognizing that this lead has become a paying customer. Here is when to do it:
- The lead has signed a contract or made a purchase.
- The lead has agreed to your proposal and is now onboarded.

**How to convert:**
1. Open the lead's detail page.
2. Click the green **Convert to Customer** button in the Quick Actions panel.
3. The system will create a new customer record from the lead's information.
4. You will be redirected to the new customer's page.
5. The lead's status will change to "Converted."

> **Note**: Once a lead is converted, the Convert button becomes disabled. You cannot convert a lead twice.

---

## 4. Managing Customers

### What Is a Customer vs. a Lead?

- A **lead** is someone who *might* buy from you. They are still in the "considering" stage.
- A **customer** is someone who *has* bought from you or signed up for your service. They are an active, paying client.

Think of it this way: leads are in your "maybe" pile, and customers are in your "yes, they are working with us" pile.

### Viewing All Customers

1. Click **Customers** in the sidebar.
2. You will see a page with a table listing all your customers.
3. The table columns are:

| Column | What It Shows |
|--------|---------------|
| **Company** | The customer's company name. |
| **Contact Person** | The name of the main person you deal with. |
| **Email** | Their email address. |
| **Phone** | Their phone number. |
| **Industry** | The industry they work in. |
| **Plan** | Their subscription plan (Basic, Pro, or Enterprise), shown as a colored badge. |

#### Searching Customers
Type into the **Search customers...** box to find customers by name, company, or email.

#### Filtering by Industry
Use the **All Industries** dropdown to show only customers in a specific industry.

### Creating a Customer Manually

While customers are often created by converting leads, you can also add one directly:

1. Click the blue **Add Customer** button in the top-right corner.
2. Fill in the form:

| Field | Required? | Description |
|-------|-----------|-------------|
| **Company Name** | Yes | The name of the company (e.g., "Acme Inc."). |
| **Contact Person** | Yes | The name of the main contact (e.g., "Jane Doe"). |
| **Email** | No | Their email address. |
| **Phone** | No | Their phone number. |
| **Industry** | No | The industry they work in. |
| **Plan** | No | Their subscription plan. Defaults to "Basic." |
| **Address** | No | Their physical address. |
| **Notes** | No | Any additional information. |

3. Click **Create Customer**.

### Customer Plans

Customers can be on one of three plans:

| Plan | Description |
|------|-------------|
| **Basic** | Entry-level plan. Shown with a gray badge. |
| **Pro** | Mid-tier plan with more features. Shown with a blue badge. |
| **Enterprise** | Full-featured plan for larger organizations. Shown with a purple badge. |

### Customer Detail Page

Click on any customer row to see their full details. The customer detail page includes:

- **Company Info**: Company name, industry, address, and plan.
- **Contact Details**: Contact person's name, email, and phone.
- **Associated Deals**: Any deals connected to this customer (linked from the Pipeline).
- **Activity History**: A timeline of all interactions and changes.

### Editing and Deleting Customers

- **To edit**: Open the customer detail page, click **Edit**, make your changes, and click **Update Customer**.
- **To delete**: Open the customer detail page, click **Delete**, and confirm. This action is permanent.

---

## 5. Sales Pipeline

### What Is a Sales Pipeline?

A **sales pipeline** is a visual way to track your deals from the first contact all the way to closing the sale. Imagine a series of columns, each representing a stage in your sales process. Deals start on the left and (hopefully!) move to the right as you make progress.

The pipeline uses a **Kanban board** -- a system where each deal is shown as a card, and you drag cards between columns to move them through stages.

### Pipeline Stages Explained

Your pipeline has six stages. Here is what each one means:

| Stage | What It Means |
|-------|---------------|
| **Lead** | The very beginning. You have made initial contact but have not evaluated whether this deal is worth pursuing. |
| **Qualification** | You are evaluating if this prospect is a good fit. Do they have the budget? Do they need your product? Is the timing right? |
| **Proposal** | You have sent a formal proposal or quote to the prospect. You are waiting for their response. |
| **Negotiation** | The prospect is interested, and you are discussing terms, pricing, timelines, or contract details. |
| **Closed Won** | The deal was successfully closed! The prospect signed the contract, made the purchase, or agreed to move forward. |
| **Closed Lost** | The deal did not close. The prospect decided not to move forward. This happens -- learn from it and move on. |

### Using the Kanban Board

When you click **Pipeline** in the sidebar, you will see a board with six columns (one for each stage).

#### Reading the Board
- Each **column** represents a pipeline stage.
- At the top of each column is the stage name, the number of deals in that stage, and the total dollar value of those deals.
- Each **card** in a column represents a deal. It shows the deal title, value, associated company, and assigned team member.

#### Drag and Drop Deals Between Stages
This is the most powerful feature of the pipeline:

1. Click and hold on a deal card.
2. Drag it to the column representing its new stage.
3. Release (drop) the card.
4. A success message will confirm the move.

For example, if you sent a proposal to a prospect, drag their deal card from "Qualification" to "Proposal."

### Pipeline Summary Stats

At the top of the Pipeline page, four stat boxes give you a quick overview:

| Stat | What It Shows |
|------|---------------|
| **Total Deals** | The total number of deals across all stages. |
| **Total Value** | The combined dollar value of all deals. |
| **Avg Deal Size** | The average dollar value per deal. |
| **Win Rate** | The percentage of closed deals that were won (Closed Won divided by all Closed deals). |

### Creating a New Deal

You can create a deal from the Pipeline page in two ways:

**Method 1: From the top of a column**
1. Inside any stage column, click the **+ Add Deal** button (dashed border button near the top of the column).
2. The deal will be pre-set to that stage.

**Method 2: From anywhere**
1. The "Create New Deal" popup will appear.
2. Fill in the form:

| Field | Required? | Description |
|-------|-----------|-------------|
| **Title** | Yes | A short name for this deal (e.g., "Acme Enterprise Package"). |
| **Value ($)** | Yes | The dollar amount of the deal (e.g., 50000). |
| **Stage** | No | Which pipeline stage to place it in. Defaults to "Lead." |
| **Customer ID** | No | The ID number of the related customer, if known. |
| **Lead ID** | No | The ID number of the related lead, if known. |
| **Expected Close Date** | No | When you expect to close this deal. Click the field to pick a date. |
| **Notes** | No | Any extra details about the deal. |

3. Click **Create Deal**.

### Deal Value Tracking

Every deal has a dollar value. The pipeline automatically totals these values for each stage, so you can see at a glance:
- How much money is in each stage
- What your total pipeline value is
- What your average deal size is

### Expected Close Dates

When creating or editing a deal, you can set an **Expected Close Date**. This helps you:
- Plan your revenue forecast
- Prioritize deals that are due to close soon
- Identify deals that are overdue

---

## 6. Tasks & Follow-ups

### What Are Tasks?

Tasks are to-do items that help you stay organized and never miss a follow-up. A task might be:
- "Call John at Acme Inc. to follow up on the proposal"
- "Send pricing information to Jane"
- "Prepare demo for Friday meeting"

### Viewing All Tasks

1. Click **Tasks** in the sidebar.
2. You will see the **Task Manager** page.
3. At the top, five stat boxes show your task overview:

| Stat | What It Shows |
|------|---------------|
| **Total Tasks** | How many tasks exist in total. |
| **Pending** | Tasks that have not been started yet. |
| **In Progress** | Tasks that someone is currently working on. |
| **Completed** | Tasks that are finished. |
| **Overdue** | Tasks that are past their due date and not yet completed. Shown in red. |

### Filtering Tasks

#### By Status
Use the tab pills at the top of the filter section:
- **All** -- Shows every task.
- **Pending** -- Only shows tasks waiting to be started.
- **In Progress** -- Only shows tasks someone is actively working on.
- **Completed** -- Only shows finished tasks.

Each tab shows a count of how many tasks are in that status.

#### By Priority
Use the **All Priorities** dropdown:
- **Low** -- Not urgent, can wait.
- **Medium** -- Normal priority.
- **High** -- Important, should be done soon.
- **Urgent** -- Needs immediate attention!

#### By Date
Use the date filter dropdown:
- **All Dates** -- Shows tasks with any due date.
- **Due Today** -- Only tasks due today.
- **This Week** -- Tasks due within the next 7 days.
- **Overdue** -- Tasks that are past their due date.

### Creating a New Task

1. Click the **Add Task** button in the top-right corner of the Tasks page.
2. A popup form will appear.
3. Fill in the fields:

| Field | Required? | Description |
|-------|-----------|-------------|
| **Title** | Yes | A short description of what needs to be done (e.g., "Follow up with Acme Inc."). |
| **Description** | No | More details about the task. |
| **Due Date** | No | When the task should be completed by. Click the field to pick a date and time. |
| **Priority** | No | How urgent this task is: Low, Medium, High, or Urgent. Defaults to "Medium." |
| **Status** | No | The current status: Pending, In Progress, Completed, or Cancelled. Defaults to "Pending." |
| **Assigned To (User ID)** | No | The ID number of the team member responsible for this task. |
| **Lead ID** | No | Link this task to a specific lead (enter the lead's ID number). |
| **Customer ID** | No | Link this task to a specific customer (enter the customer's ID number). |
| **Deal ID** | No | Link this task to a specific deal (enter the deal's ID number). |

4. Click **Create Task**.

### Editing Tasks

1. Hover over a task card to reveal the **Edit** and **Delete** buttons at the bottom.
2. Click **Edit**.
3. The edit form will appear with the current information pre-filled.
4. Make your changes and click **Update Task**.

### Marking Tasks Complete

There are two ways to mark a task as completed:

**Quick Method:**
- Click the **circle icon** (checkmark) on the left side of any task card.
- If the task was not completed, it becomes completed (green checkmark).
- If it was already completed, clicking it again sets it back to pending.

**Edit Method:**
- Click **Edit** on the task card.
- Change the **Status** dropdown to "Completed."
- Click **Update Task**.

Completed tasks appear faded with a strikethrough on the title, so you can easily tell them apart from active tasks.

### Deleting Tasks

1. Hover over the task card.
2. Click the red **Delete** button.
3. A confirmation dialog will ask if you are sure.
4. Click **OK** to delete, or **Cancel** to keep it.

### My Tasks Today Widget on Dashboard

Back on the Dashboard (your home page), the "Tasks Due Today" widget shows all tasks due today. This gives you a quick daily checklist without needing to navigate to the full Tasks page.

---

## 7. Marketing Campaigns

### What Are Campaigns?

Campaigns are organized marketing efforts designed to attract new leads and customers. Examples include:
- An email newsletter sent to potential customers
- A social media advertising campaign
- A Google Ads (PPC) campaign
- A blog content series
- A referral program

Tracking campaigns in the CRM helps you understand which marketing efforts are working and which are not.

### Viewing All Campaigns

1. Click **Campaigns** in the sidebar.
2. You will see the **Marketing Campaigns** page.
3. At the top, four stat boxes summarize your campaigns:

| Stat | What It Shows |
|------|---------------|
| **Total Campaigns** | Total number of campaigns. |
| **Active** | How many campaigns are currently running. |
| **Total Budget** | The combined budget across all campaigns. |
| **Avg Conversion** | The average conversion rate across campaigns with data. |

4. Below the stats, campaign cards show each campaign with its details.

### Campaign Statuses

| Status | What It Means |
|--------|---------------|
| **Draft** | The campaign is being planned but has not started yet. |
| **Active** | The campaign is currently running. |
| **Paused** | The campaign was active but has been temporarily stopped. |
| **Completed** | The campaign has finished running. |

### Filtering Campaigns

- **By Status**: Use the tab pills (All, Active, Draft, Paused, Completed).
- **By Channel**: Use the dropdown to filter by Email, Social, PPC, Content, or Referral.

### Creating a New Campaign

1. Click the **New Campaign** button in the top-right corner.
2. Fill in the form:

| Field | Required? | Description |
|-------|-----------|-------------|
| **Campaign Name** | Yes | A descriptive name (e.g., "Spring Email Blast 2026"). |
| **Channel** | No | The marketing channel: Email, Social Media, PPC, Content, or Referral. Defaults to "Email." |
| **Status** | No | The campaign status: Draft, Active, Paused, or Completed. Defaults to "Draft." |
| **Budget ($)** | No | How much money is allocated to this campaign. |
| **Start Date** | No | When the campaign begins. |
| **End Date** | No | When the campaign ends. |

3. Click **Create Campaign**.

> **Note**: The "Leads Generated" and "Conversion Rate" fields only appear when editing an existing campaign. These are updated as the campaign runs.

### Tracking Campaign ROI

Each campaign card shows three key metrics:
- **Budget**: How much you spent.
- **Leads**: How many leads the campaign generated.
- **Conversion Rate**: What percentage of those leads converted to customers.

A progress bar also visually shows the conversion rate. Compare budget spent vs. leads generated to understand your return on investment.

### Editing and Deleting Campaigns

- **To edit**: Hover over a campaign card and click **Edit**. Update the fields and click **Update Campaign**.
- **To view details**: Hover over a campaign card and click **View Details**.
- Editing also allows you to update the **Leads Generated** and **Conversion Rate** fields as your campaign produces results.

---

## 8. AI Features

The CRM includes several AI-powered features to help you work smarter, not harder. You can find most of these by clicking **AI Insights** in the sidebar.

### AI Lead Scoring

#### What It Does
AI Lead Scoring automatically evaluates each lead and assigns a score from 0 to 100. A higher score means the lead is more likely to become a paying customer.

#### What Factors Affect the Score

The AI considers these factors when calculating a score:

| Factor | How It Helps |
|--------|-------------|
| **Industry** | Some industries (e.g., Technology, Finance, Healthcare) score higher because they tend to convert better. |
| **Lead Source** | Referrals score highest, followed by LinkedIn, Website, Advertisements, and Cold Calls. |
| **Company Size** | Larger companies may have bigger budgets and more need for your product. |
| **Engagement Level** | How actively the lead interacts with your communications. Higher engagement = higher score. |
| **Has Email** | Leads with an email address score slightly higher (you can reach them more easily). |
| **Has Phone** | Leads with a phone number also get a small boost. |

#### Score Meanings

| Score | Label | What To Do |
|-------|-------|------------|
| **80-100** | Hot Lead | This lead is highly likely to convert. Drop everything and reach out immediately! |
| **60-79** | Warm Lead | Good potential. Schedule a follow-up within 48 hours. |
| **40-59** | Needs Nurturing | This lead needs more attention. Add them to a drip email campaign and monitor their engagement over time. |
| **Below 40** | Low Priority | Keep this lead in your pipeline, but focus your time and energy on higher-scoring leads. |

#### How to Trigger Scoring

**Score all leads at once:**
1. Go to **AI Insights** (click in the sidebar).
2. Scroll down to the **Lead Scoring** section.
3. Click the golden **Score All Leads** button.
4. Wait for the AI to process. You will see a spinner while it works.
5. A results table will appear showing each lead's old score, new score, and a recommendation.

**Score a single lead:**
1. Open the lead's detail page.
2. Under Quick Actions on the right, click the purple **AI Analysis** button.
3. The AI will score the lead and provide detailed analysis including:
   - The new score out of 100
   - A recommendation (e.g., "Hot lead - prioritize immediate outreach")
   - Priority level
   - Suggested next action
   - Additional suggestions for engaging this lead

### AI Sales Assistant (Recommendations)

#### What It Does
The AI Sales Assistant analyzes your leads and pipeline data, then generates actionable recommendations telling you what to do next. These recommendations are prioritized by urgency.

#### Where to Find Recommendations
1. Go to **AI Insights** in the sidebar.
2. Scroll down to the **Recommendations** section.
3. You will see cards, each representing one recommendation.

#### Understanding Recommendation Cards

Each recommendation card shows:
- **Urgency level** (High, Medium, or Low) -- indicated by color:
  - Red = High urgency (act now!)
  - Amber = Medium urgency (act soon)
  - Green = Low urgency (act when convenient)
- **Lead name** -- which lead this is about
- **Title/Action** -- what the AI recommends you do
- **Description/Reason** -- why the AI is making this recommendation
- **Days since contact** -- how long it has been since you last reached out to this lead
- **Take Action** button -- click to acknowledge the recommendation

### AI Email Generator

#### What It Does
The AI Email Generator creates personalized sales emails for your leads. Instead of writing emails from scratch, you pick a lead, choose a tone, and the AI writes the email for you.

#### How to Generate a Sales Email

1. Go to **AI Insights** in the sidebar.
2. Scroll down to the **AI Email Generator** section.
3. Fill in the form on the left side:
   - **Select Lead** (required): Pick the lead you want to email from the dropdown list.
   - **Product / Service**: Type the name of the product or service you want to promote (e.g., "CRM Software," "Marketing Suite").
   - **Tone**: Click on one of the tone cards to select how the email should sound:

| Tone | Style |
|------|-------|
| **Professional** | Corporate and polished -- great for B2B communications. |
| **Friendly** | Warm and approachable -- good for building rapport. |
| **Persuasive** | Compelling and action-driven -- designed to get a response. |
| **Formal** | Traditional and respectful -- suitable for executive-level contacts. |
| **Casual** | Relaxed and conversational -- works well for established relationships. |

4. Click the blue **Generate Email** button.
5. Wait a moment while the AI creates your email.

#### Using the Generated Email

The generated email appears on the right side in a realistic email preview format:
- **To**: Shows the lead's name and email.
- **Subject**: The AI-generated subject line.
- **Body**: The full email text.

At the top of the preview, you will find:
- **Copy button** (clipboard icon) -- Click to copy the entire email (subject + body) to your clipboard. You can then paste it into your email client (Gmail, Outlook, etc.).
- **Send button** -- A placeholder for future direct-send functionality.

### AI Business Insights

#### Where to Find Insights
1. Go to **AI Insights** in the sidebar.
2. The **Insights Overview** section is at the top of the page.

#### What Insights Are Available

The AI generates various business insights displayed as cards, including:

- **Top Performing Lead Sources** -- Which channels bring in the best leads.
- **Average Conversion Time** -- How long it typically takes to convert a lead to a customer.
- **Revenue Trends** -- Whether revenue is going up or down, with trend indicators (up arrow = positive, down arrow = negative).
- **Pipeline Health** -- An assessment of how your pipeline is performing overall.
- **Conversion Predictions** -- AI-predicted conversion rates broken down by:
  - **Overall rate** -- Displayed as a circular gauge
  - **By Source** -- Progress bars showing conversion rate per lead source
  - **By Stage** -- A funnel visualization showing conversion rate at each pipeline stage

Click the **Refresh All** button at the top of the page to update insights with the latest data.

---

## 9. Reports & Analytics

### Reports Page Overview

Click **Reports** in the sidebar to access the full analytics page. This page pulls together data from across the entire CRM and presents it in charts and tables.

### Header Section

At the top is a header with:
- **Date Range Selector**: Tab pills to change the time period -- This Week, This Month, This Quarter, or This Year.
- **Export Report** button: Click to download all report data as a CSV file that you can open in Excel or Google Sheets.

### KPI Summary Cards

Four cards show your key metrics:

| Card | What It Shows |
|------|---------------|
| **Total Revenue** | Revenue from closed deals, with a percentage change indicator. |
| **Total Leads** | Number of leads in the system, with a percentage change indicator. |
| **Conversion Rate** | Percentage of leads that converted, with a change indicator. |
| **Avg Deal Size** | Average dollar value per deal. |

Green up arrows mean improvement; red down arrows mean decline.

### Available Charts

The Reports page includes four main charts:

1. **Revenue Over Time** -- An area chart showing monthly revenue. The shaded area under the line helps you visualize total revenue. Hover over any point to see the exact dollar amount.

2. **Lead Conversion Funnel** -- A horizontal bar chart showing how leads progress through stages (New, Contacted, Qualified, Proposal, Won). Wider bars mean more leads at that stage. This helps you identify where leads are dropping off.

3. **Lead Sources Distribution** -- A donut (ring) chart showing the breakdown of leads by source. Hover over any segment to see the count. The legend at the bottom labels each color.

4. **Deals by Stage** -- A horizontal bar chart showing how many deals are in each pipeline stage. This gives you a quick view of pipeline distribution.

### Performance Tables

Below the charts are two data tables:

1. **Top Sales Reps** -- Shows each team member's performance:
   - Name
   - Number of deals
   - Total revenue generated
   - Conversion percentage

2. **Lead Source ROI** -- Shows the effectiveness of each lead source:
   - Source name
   - Number of leads
   - Number of conversions
   - Conversion percentage
   - Cost per lead (CPL)

### Exporting Data

To export report data:
1. Click the **Export Report** button in the page header.
2. A CSV file will automatically download to your computer.
3. Open it in Excel, Google Sheets, or any spreadsheet program.
4. The CSV includes KPI summaries, revenue over time, lead sources, and deals by stage.

---

## 10. Settings

Click **Settings** in the sidebar to manage your account. The Settings page has three tabs.

### Profile Settings

This is the first tab you see.

1. **Avatar**: Shows your initials in a blue circle. Click **Change Avatar** to update it (if supported).
2. **Full Name**: Edit your display name and click **Save Changes**.
3. **Email**: Your email address is displayed but cannot be changed here. Contact your administrator if you need to change it.
4. **Role**: Shows your role (Admin, Manager, or Sales) as a badge. This can only be changed by an administrator.

### Changing Password (Security Tab)

1. Click the **Security** tab.
2. Fill in three fields:
   - **Current Password**: Type your existing password.
   - **New Password**: Type your new password (minimum 6 characters).
   - **Confirm New Password**: Type the new password again to make sure it matches.
3. A **strength indicator** will appear as you type:
   - Red = Weak (short or simple password)
   - Amber = Medium (decent, but could be stronger)
   - Green = Strong (long with a mix of uppercase, lowercase, numbers, and special characters)
4. Click the orange **Change Password** button.
5. You will see a success message.

**Tips for a strong password:**
- Use at least 10 characters.
- Include uppercase and lowercase letters.
- Include at least one number.
- Include at least one special character (!, @, #, $, etc.).

### Preferences Tab

1. **Theme**: Choose between Light, Dark, or System (follows your computer's setting).
2. **Notifications**: Toggle on or off:
   - **Email Notifications** -- Receive updates via email.
   - **Push Notifications** -- Browser popup notifications.
   - **SMS Notifications** -- Text message alerts.
3. **Language**: Select your preferred language from the dropdown (English, Spanish, French, German, Portuguese, Japanese, Chinese).
4. Click **Save Preferences** when you are done.

### Application Info

At the bottom of the Settings page, you can see:
- **Version**: The current CRM version (e.g., v1.0.0).
- **API Status**: Whether the backend is connected (a green pulsing dot means connected).
- **Last Sync**: The last time data was synced.

---

## 11. User Roles Explained

The CRM has three roles, each with different levels of access:

### Admin

Administrators have full, unrestricted access to every feature of the CRM.

- Can view, create, edit, and delete all leads, customers, deals, tasks, and campaigns.
- Can manage users (create new accounts, change roles, deactivate accounts).
- Can access the Audit Trail to see who did what.
- Can configure automation rules.
- Can view all reports and analytics.
- Can change system settings.

**Who should be an Admin?** Business owners, IT administrators, or CRM managers.

### Manager

Managers have broad access to oversee their team's work.

- Can view all data across the system.
- Can create, edit, and delete leads, customers, deals, tasks, and campaigns.
- Can view reports and analytics.
- Can access AI features.
- Cannot manage user accounts or change system-level settings.

**Who should be a Manager?** Sales team leads, department heads, or senior staff.

### Sales

Sales users have standard access for their daily work.

- Can create and edit leads, customers, deals, and tasks.
- Can view the pipeline, campaigns, and reports.
- Can use AI features (scoring, email generation, insights).
- Cannot delete records created by others (depending on configuration).
- Cannot manage users or system settings.

**Who should be a Sales user?** Sales representatives, account executives, or business development reps.

---

## 12. Registration & Account Creation

If you do not have an account yet, you can create one right from the login screen. Here is how:

### Creating a New Account

1. Open the CRM in your browser and navigate to the login page.
2. Click the **Sign in** link text that says "Already have an account? Sign in" -- but first, look below it. On the login page you will find a link that says something like "Create an account" or "Register." Click that link, or navigate directly to the registration URL (e.g., `http://localhost:3000/register`).
3. You will see a clean registration form with the heading **Create an account**.

### Filling Out the Registration Form

1. **Full name** -- Type your first and last name (e.g., "Jane Smith"). This is how your name will appear throughout the CRM when you are assigned to leads, tasks, or deals.
2. **Email address** -- Enter a valid email address (e.g., `jane@example.com`). This will be your login username, so make sure you can remember it.
3. **Password** -- Choose a password that is at least **6 characters** long. Pick something secure but memorable.
4. **Confirm password** -- Re-type the same password to make sure you did not make a typo.
5. Click the **Create account** button.

### What Happens Next

- If everything looks good, you will see a success message: "Account created successfully! Please sign in."
- The system will redirect you to the login page where you can sign in with your new email and password.
- If the passwords do not match, you will see an error message right on the form asking you to fix it. The same goes for a password that is too short.
- If an account with that email already exists, the system will let you know so you can try signing in instead.

> **Note for administrators:** If you are an admin creating accounts for team members through the Settings page, you can also assign a role (Admin, Manager, or Sales) at creation time. Users who register themselves through the public registration page are given a default role.

---

## 13. Notifications

The CRM keeps you informed about important events through its built-in notification system. You will never have to wonder whether something changed -- the system tells you.

### Where to Find Notifications

1. Look at the **top navigation bar** of the CRM. You will see a small **bell icon** in the upper-right area.
2. If you have unread notifications, a **red badge** with a number will appear on the bell icon. That number shows how many unread notifications you have.
3. Click the bell icon to open the notifications panel.

### Types of Notifications

Notifications come in different types, each with its own color so you can quickly tell what is going on:

- **Info** (blue) -- General updates, such as a new lead being assigned to you or a record being changed.
- **Success** (green) -- Good news, like a deal being marked as won or a task being completed.
- **Warning** (orange/yellow) -- Something that needs your attention, like a task that is overdue or a lead that has not been contacted in a while.

Each notification includes a **title** and an optional **message** with more details.

### Reading and Managing Notifications

1. **Mark a single notification as read:** Click on any notification in the list. It will be marked as read and the unread count badge will decrease by one.
2. **Mark all notifications as read:** Look for the **Mark all as read** option at the top of the notifications panel. Click it to clear the unread count in one go.
3. **Navigate to the related page:** Many notifications include a **link**. Clicking the notification will take you directly to the relevant page -- for example, clicking a notification about a deal update will open that deal's detail page.
4. **Filter unread only:** You can choose to show only unread notifications to focus on what is new.

> **Tip:** Check your notifications regularly. They are the fastest way to learn about changes that other team members have made to your leads, deals, and tasks.

---

## 14. Automations & Workflow Rules

Automations let you set up rules that trigger actions automatically, so you can spend less time on repetitive tasks and more time closing deals.

### What Are Automations?

An automation rule is a simple "when this happens, do that" instruction. For example: "When a lead's score goes above 80, automatically assign it to the senior sales rep." The CRM watches for the trigger event and performs the action for you.

### Viewing Your Automation Rules

1. Click **Automations** (or **Workflow Automation**) in the left sidebar menu.
2. You will land on the Automations page, which shows a header with the title "Workflow Automation" and a summary bar with three stats:
   - **Total Rules** -- the number of automation rules you have created.
   - **Active Rules** -- how many of those rules are currently turned on.
   - **Triggers Today** -- how many times rules have fired today.
3. Below the stats, each rule is displayed as a card showing its name, description, trigger, action, active/inactive status, and creation date.

### Creating a New Automation Rule

1. Click the **Create Rule** button in the top-right corner of the Automations page.
2. A modal (pop-up form) will appear with the title "Create Automation Rule."
3. Fill in the following fields:

   **Rule Name** -- Give your rule a short, descriptive name (e.g., "Auto-assign high-value leads").

   **Description** -- Optionally describe what this rule does and why. This helps your teammates understand the rule later.

   **Trigger Type** -- Select when the rule should fire. The available triggers are:
   - **Lead Score Above** -- Fires when a lead's AI-generated score exceeds a threshold you set (e.g., 80).
   - **Lead Status Change** -- Fires when a lead's status changes to a specific value (e.g., "Qualified").
   - **Deal Stage Change** -- Fires when a deal moves to a certain stage (e.g., "Negotiation" or "Closed Won").
   - **Task Overdue** -- Fires when any task passes its due date. No extra configuration needed.
   - **No Contact Days** -- Fires when a lead or customer has not been contacted for a specified number of days (e.g., 7 days).

   **Trigger Configuration** -- Depending on the trigger type you chose, you will see additional fields. For example, if you picked "Lead Score Above," you will be asked for the score threshold. Fill this in.

   **Action Type** -- Select what should happen when the trigger fires. The available actions are:
   - **Assign To** -- Automatically assign the record to a specific user (you enter the user ID).
   - **Change Status** -- Automatically change the record's status to a value you pick from a dropdown.
   - **Create Task** -- Automatically create a new task with a title you specify (e.g., "Follow up with lead").
   - **Send Notification** -- Send a notification with a custom message (e.g., "High-value lead needs attention").

   **Action Configuration** -- Fill in the details for your chosen action, such as the user ID, new status, task title, or notification message.

   **Active checkbox** -- Leave this checked if you want the rule to start working immediately. Uncheck it to save the rule as a draft.

4. Click **Create Rule** to save.
5. Your new rule will appear as a card on the Automations page.

### Editing an Existing Rule

1. Hover over the rule card you want to edit. Two buttons will appear at the bottom: **Edit** and **Delete**.
2. Click **Edit**.
3. The same modal form will open, pre-filled with the rule's current settings.
4. Make your changes and click **Update Rule**.

### Deleting a Rule

1. Hover over the rule card and click **Delete**.
2. A confirmation dialog will ask: "Delete rule [rule name]?"
3. Click **OK** to confirm, or **Cancel** to keep the rule.

> **Note:** Only users with the **Admin** or **Manager** role can delete automation rules. All logged-in users can create and edit rules.

### Enabling and Disabling Rules

Each rule card has a **toggle switch** in its top-right corner. Click it to turn a rule on or off without deleting it. Active rules have a green top border; inactive rules have a gray top border.

### Example Rules

If your CRM was set up with the included seed data, you may already see some sample rules such as:

- "Auto-assign hot leads" -- When a lead score goes above 80, assign the lead to a senior rep.
- "Follow-up reminder" -- When there has been no contact for 7 days, create a follow-up task.
- "Deal won notification" -- When a deal stage changes to Closed Won, send a notification.

Feel free to edit these examples or create your own to match your team's workflow.

---

## 15. File Attachments

You can attach files to leads, customers, and deals to keep all relevant documents in one place -- proposals, contracts, screenshots, spreadsheets, or anything else your team needs.

### Uploading a File

1. Open the detail page for the lead, customer, or deal you want to attach a file to.
2. Look for the **Attachments** section on the detail page.
3. Click the **Upload** button (or drag and drop a file, if supported by your browser).
4. Select a file from your computer.
5. The file will be uploaded and will appear in the attachments list with its original filename, file size, and the date it was uploaded.

### Viewing and Downloading Attachments

1. On the detail page, scroll to the **Attachments** section.
2. You will see a list of all files that have been attached to this record.
3. Click on a file name or the download icon to download it to your computer.

### Deleting an Attachment

1. Find the attachment you want to remove in the attachments list.
2. Click the **Delete** button (trash icon) next to it.
3. The file will be permanently removed from the system.

### Where Attachments Appear

Attachments are linked to a specific entity type (lead, customer, or deal) and entity ID. This means:

- A file attached to Lead #42 only appears on that lead's detail page.
- A file attached to Deal #7 only appears on that deal's detail page.
- Each record can have multiple attachments.

> **Tip:** Use attachments to store signed contracts on deal pages, business cards on lead pages, or onboarding documents on customer pages. Having everything in one place saves time and prevents lost files.

---

## 16. Audit Trail

The Audit Trail is a complete log of every change made in the CRM. Think of it as a detailed history book for your data -- it records who did what, when, and to which record.

### Why the Audit Trail Matters

- **Accountability** -- You can see exactly who created, updated, or deleted a record.
- **Compliance** -- If your organization needs to demonstrate data handling practices, the audit trail provides a clear paper trail.
- **Troubleshooting** -- If something looks wrong with a record, you can trace back through the changes to find out what happened.

### Accessing the Audit Trail

1. Click **Audit Trail** in the left sidebar menu.
2. The Audit Trail page will load, showing a table of all logged actions with the most recent changes at the top.

### What Gets Tracked

The audit trail records the following types of actions:

- **Create** (green badge) -- A new record was added (e.g., a new lead, customer, deal, task, or campaign).
- **Update** (blue badge) -- An existing record was modified (e.g., a lead's status was changed or a deal's value was updated).
- **Delete** (red badge) -- A record was removed from the system.
- **Convert** (purple badge) -- A lead was converted into a customer.
- **Bulk** (amber badge) -- A bulk operation was performed (e.g., importing multiple leads at once).

### Reading the Audit Table

Each row in the audit table shows:

| Column | What It Shows |
|---|---|
| **Timestamp** | The exact date and time the action occurred. |
| **User** | The name or email of the person who performed the action. |
| **Action** | The type of action (create, update, delete, convert, or bulk). |
| **Entity Type** | What kind of record was affected (Lead, Customer, Deal, Task, or Campaign). |
| **Entity ID** | The unique ID number of the affected record. |
| **Details** | A "View" link that expands to show the full change details in JSON format. |

### Filtering the Audit Trail

You can narrow down the audit log to find exactly what you are looking for:

1. At the top of the audit table, you will see a **filter bar** with buttons for each entity type: **All**, **Lead**, **Customer**, **Deal**, **Task**, and **Campaign**.
2. Click any entity type button to show only audit entries for that type of record.
3. Click **All** to go back to the unfiltered view.

### Viewing Change Details

1. In the **Details** column, click the **View** link for any audit entry.
2. An expandable row will appear below, showing the full details of the change in a formatted code block.
3. This might include the old and new values of fields that were changed, or the full data of a newly created record.
4. Click **Hide** to collapse the details row.

### Pagination

The audit trail shows 20 entries per page. Use the **Previous** and **Next** buttons at the bottom of the table to navigate through older entries.

> **Tip:** Make it a habit to check the audit trail periodically, especially after onboarding new team members. It helps you catch mistakes early and keeps everyone on the same page.

---

## 17. Tips & Best Practices

Here are some tips to help you get the most out of the CRM:

### Keep Lead Data Updated
The more information you add to each lead (industry, company size, email, phone, engagement level), the more accurate the AI scoring will be. Take a minute to fill in details after every conversation.

### Log All Activities
After every phone call, email, or meeting with a lead or customer, log it in the system. This creates a complete history that anyone on your team can reference. You will never have to ask "Did anyone call this person already?"

### Use Tasks to Never Miss a Follow-up
After every interaction with a lead, create a task for the next step. For example:
- "Follow up with John in 3 days"
- "Send proposal to Acme by Friday"
- "Schedule demo for next week"
Set due dates and priorities so nothing falls through the cracks.

### Check AI Insights Weekly
Make it a habit to visit the AI Insights page at least once a week. The AI might spot trends or suggest actions you would not have thought of. Pay special attention to:
- Leads that need follow-up (high urgency recommendations)
- Scoring changes (which leads are getting hotter or colder)
- Email suggestions for reaching out

### Move Deals Through Pipeline Stages Promptly
When the status of a deal changes, update the pipeline right away. Drag the card to its new stage. An accurate pipeline gives your team and management a true picture of where things stand.

### Convert Leads to Customers When They Sign Up
Do not forget to convert a lead when they become a customer. This:
- Keeps your lead list clean
- Moves the person to the Customers section
- Ensures your conversion rate metric is accurate

### Use Filters and Search Frequently
With many leads, customers, and tasks in the system, filters and search become your best friends. Use them to focus on what matters right now.

### Export Reports Regularly
Download CSV reports periodically for your records. This gives you a backup and allows you to do additional analysis in spreadsheet tools.

---

## 18. FAQ

### How do I reset my password?

1. If you are logged in: Go to **Settings** > **Security** tab > enter your current password, new password, and confirm > click **Change Password**.
2. If you cannot log in: Click the **Forgot password?** link on the login page and follow the instructions (if configured by your admin).
3. If all else fails: Ask your administrator to reset your password for you.

### Why is my lead score low?

A low lead score (below 40) usually means one or more of the following:
- The lead does not have an email or phone number on file.
- The lead's industry is not a high-converting one for your business.
- The lead source is "Cold Call" or "Other" (which score lower than Referrals or Website).
- The company size is small or not filled in.
- The engagement level is low.

**To improve a lead's score**: Fill in as much information as possible -- add their email, phone, industry, and company size. Increase engagement by reaching out and logging interactions.

### Can I export data?

Yes! Go to the **Reports** page and click the **Export Report** button in the top-right corner. This downloads a CSV file containing your KPIs, revenue data, lead sources, and deal stages. You can open this file in Excel, Google Sheets, or any spreadsheet tool.

### How do I assign a lead to someone?

When creating or editing a lead:
1. Open the lead form (either by clicking **Add Lead** or **Edit Lead**).
2. Find the **Assigned To (User ID)** field.
3. Enter the user ID number of the team member you want to assign it to.
4. Save the form.

> **Tip**: Ask your administrator for a list of user IDs, or check the user management section if you have admin access.

### What happens when I convert a lead?

When you click **Convert to Customer** on a lead's detail page:
1. The system creates a new **Customer** record using the lead's information (name, company, email, phone, etc.).
2. The lead's status changes to **Converted**.
3. You are automatically redirected to the new customer's detail page.
4. The lead still exists in the system for historical reference, but its status shows as "Converted."
5. Your **conversion rate** metrics on the Dashboard and Reports pages update automatically.

### The AI features show "rule-based" -- what does that mean?

The AI lead scoring system uses a **rule-based** algorithm. This means it follows a set of predefined rules and weights to calculate scores, rather than using a neural network or machine learning model that learns from your specific data over time.

In practice, this means:
- The scoring is **predictable and transparent** -- you can understand why a lead got a certain score by looking at the factors (industry, source, engagement, etc.).
- The scoring uses **weighted factors** -- each factor (like industry or lead source) has a specific weight that contributes to the final score.
- The system provides **consistent results** -- the same lead data will always produce the same score.

The recommendations and email generation features work similarly, using intelligent rules and templates to provide useful output. While not a deep-learning AI, these features still save significant time and provide valuable insights.

### How do I navigate back to a previous page?

- Use the **sidebar links** to jump to any section.
- On detail pages (like a lead's detail page), look for a **back arrow** button in the top-left corner to return to the list.
- You can also use your browser's **Back** button.

### What do the colors on the sidebar mean?

When you are on a page, that page's link in the sidebar will be **highlighted** with a blue accent and white text. All other links appear in gray. This helps you always know where you are in the system.

### Can multiple people use the CRM at the same time?

Yes! The CRM is a web-based application, so multiple team members can log in and use it simultaneously. Changes made by one person (like creating a lead or moving a deal) will be reflected for everyone when they refresh their page.

---

*This guide was last updated for CRM Pro v1.0.0. If you have questions not covered here, please contact your system administrator.*
