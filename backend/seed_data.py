"""Seed the CRM database with realistic sample data."""

import sys
import os
import random
from datetime import datetime, timedelta, date

sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal, engine, Base
from app.models.user import User
from app.models.lead import Lead
from app.models.customer import Customer
from app.models.deal import Deal
from app.models.task import Task
from app.models.activity import Activity
from app.models.campaign import Campaign
from app.models.notification import Notification
from app.models.automation import AutomationRule

import bcrypt

def hash_pw(pw):
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(User).count() > 0:
        print("Database already has data. Skipping seed.")
        db.close()
        return

    print("Seeding database...")

    # ─── USERS ───
    users = [
        User(email="admin@crm.com", full_name="Alex Johnson", hashed_password=hash_pw("admin123"), role="admin"),
        User(email="sarah@crm.com", full_name="Sarah Williams", hashed_password=hash_pw("password123"), role="manager"),
        User(email="mike@crm.com", full_name="Mike Chen", hashed_password=hash_pw("password123"), role="sales"),
        User(email="emily@crm.com", full_name="Emily Davis", hashed_password=hash_pw("password123"), role="sales"),
        User(email="james@crm.com", full_name="James Wilson", hashed_password=hash_pw("password123"), role="sales"),
    ]
    db.add_all(users)
    db.flush()
    print(f"  Created {len(users)} users")

    # ─── LEADS ───
    lead_data = [
        {"name": "Robert Martinez", "company": "TechVision Inc", "email": "robert@techvision.com", "phone": "+1-555-0101", "source": "linkedin", "status": "qualified", "industry": "technology", "company_size": 250, "engagement_level": 85, "score": 88, "assigned_to": users[2].id},
        {"name": "Jennifer Lee", "company": "CloudFirst Solutions", "email": "jennifer@cloudfirst.com", "phone": "+1-555-0102", "source": "referral", "status": "proposal_sent", "industry": "technology", "company_size": 500, "engagement_level": 92, "score": 94, "assigned_to": users[3].id},
        {"name": "David Thompson", "company": "FinanceHub Corp", "email": "david@financehub.com", "phone": "+1-555-0103", "source": "website", "status": "contacted", "industry": "finance", "company_size": 1200, "engagement_level": 60, "score": 72, "assigned_to": users[2].id},
        {"name": "Lisa Wang", "company": "MedTech Systems", "email": "lisa@medtech.com", "phone": "+1-555-0104", "source": "advertisement", "status": "new", "industry": "healthcare", "company_size": 800, "engagement_level": 45, "score": 55, "assigned_to": users[4].id},
        {"name": "Mark Anderson", "company": "RetailMax", "email": "mark@retailmax.com", "phone": "+1-555-0105", "source": "cold_call", "status": "qualified", "industry": "retail", "company_size": 150, "engagement_level": 78, "score": 76, "assigned_to": users[3].id},
        {"name": "Amanda Foster", "company": "GreenEnergy Co", "email": "amanda@greenenergy.com", "phone": "+1-555-0106", "source": "linkedin", "status": "new", "industry": "technology", "company_size": 90, "engagement_level": 30, "score": 42, "assigned_to": users[2].id},
        {"name": "Chris Brown", "company": "DataStream Analytics", "email": "chris@datastream.com", "phone": "+1-555-0107", "source": "referral", "status": "proposal_sent", "industry": "technology", "company_size": 320, "engagement_level": 88, "score": 91, "assigned_to": users[4].id},
        {"name": "Patricia Kim", "company": "HealthPlus Clinics", "email": "patricia@healthplus.com", "phone": "+1-555-0108", "source": "website", "status": "contacted", "industry": "healthcare", "company_size": 450, "engagement_level": 55, "score": 63, "assigned_to": users[3].id},
        {"name": "Steven Garcia", "company": "BuildRight Construction", "email": "steven@buildright.com", "phone": "+1-555-0109", "source": "referral", "status": "won", "industry": "other", "company_size": 200, "engagement_level": 95, "score": 97, "assigned_to": users[2].id},
        {"name": "Nicole Taylor", "company": "EduLearn Platform", "email": "nicole@edulearn.com", "phone": "+1-555-0110", "source": "linkedin", "status": "qualified", "industry": "technology", "company_size": 75, "engagement_level": 70, "score": 78, "assigned_to": users[4].id},
        {"name": "Ryan Hughes", "company": "LogiTrans Shipping", "email": "ryan@logitrans.com", "phone": "+1-555-0111", "source": "cold_call", "status": "new", "industry": "other", "company_size": 600, "engagement_level": 25, "score": 35, "assigned_to": users[2].id},
        {"name": "Diana Cooper", "company": "FashionForward", "email": "diana@fashionforward.com", "phone": "+1-555-0112", "source": "advertisement", "status": "contacted", "industry": "retail", "company_size": 180, "engagement_level": 50, "score": 58, "assigned_to": users[3].id},
        {"name": "Kevin Mitchell", "company": "SecureNet Cyber", "email": "kevin@securenet.com", "phone": "+1-555-0113", "source": "website", "status": "proposal_sent", "industry": "technology", "company_size": 400, "engagement_level": 82, "score": 85, "assigned_to": users[4].id},
        {"name": "Rachel Green", "company": "FoodChain Restaurants", "email": "rachel@foodchain.com", "phone": "+1-555-0114", "source": "referral", "status": "lost", "industry": "retail", "company_size": 1500, "engagement_level": 20, "score": 28, "assigned_to": users[2].id},
        {"name": "Thomas Wright", "company": "AutoDrive Motors", "email": "thomas@autodrive.com", "phone": "+1-555-0115", "source": "linkedin", "status": "qualified", "industry": "other", "company_size": 2000, "engagement_level": 75, "score": 82, "assigned_to": users[3].id},
        {"name": "Jessica Baker", "company": "MediaPulse Agency", "email": "jessica@mediapulse.com", "phone": "+1-555-0116", "source": "referral", "status": "new", "industry": "technology", "company_size": 50, "engagement_level": 40, "score": 48, "assigned_to": users[4].id},
        {"name": "Andrew Clark", "company": "BioGenix Labs", "email": "andrew@biogenix.com", "phone": "+1-555-0117", "source": "website", "status": "contacted", "industry": "healthcare", "company_size": 350, "engagement_level": 65, "score": 70, "assigned_to": users[2].id},
        {"name": "Michelle Adams", "company": "UrbanSpace Real Estate", "email": "michelle@urbanspace.com", "phone": "+1-555-0118", "source": "cold_call", "status": "won", "industry": "finance", "company_size": 100, "engagement_level": 90, "score": 93, "assigned_to": users[3].id},
        {"name": "Daniel Scott", "company": "PowerGrid Energy", "email": "daniel@powergrid.com", "phone": "+1-555-0119", "source": "linkedin", "status": "new", "industry": "technology", "company_size": 700, "engagement_level": 35, "score": 45, "assigned_to": users[4].id},
        {"name": "Samantha Reed", "company": "TravelWise Agency", "email": "samantha@travelwise.com", "phone": "+1-555-0120", "source": "advertisement", "status": "qualified", "industry": "retail", "company_size": 120, "engagement_level": 72, "score": 74, "assigned_to": users[2].id},
    ]

    leads = []
    for i, ld in enumerate(lead_data):
        created = datetime.utcnow() - timedelta(days=random.randint(5, 90))
        lead = Lead(**ld, created_at=created, updated_at=created + timedelta(days=random.randint(0, 5)))
        leads.append(lead)
    db.add_all(leads)
    db.flush()
    print(f"  Created {len(leads)} leads")

    # ─── CUSTOMERS (from won leads + extras) ───
    customers_data = [
        {"company_name": "BuildRight Construction", "contact_person": "Steven Garcia", "email": "steven@buildright.com", "phone": "+1-555-0109", "industry": "other", "plan": "enterprise", "converted_from_lead": leads[8].id, "created_by": users[2].id, "address": "456 Builder Ave, Chicago, IL"},
        {"company_name": "UrbanSpace Real Estate", "contact_person": "Michelle Adams", "email": "michelle@urbanspace.com", "phone": "+1-555-0118", "industry": "finance", "plan": "pro", "converted_from_lead": leads[17].id, "created_by": users[3].id, "address": "789 Urban Blvd, New York, NY"},
        {"company_name": "Nexus Innovations", "contact_person": "Laura Hernandez", "email": "laura@nexusinnovations.com", "phone": "+1-555-0201", "industry": "technology", "plan": "enterprise", "created_by": users[1].id, "address": "100 Innovation Dr, San Jose, CA"},
        {"company_name": "Apex Financial Group", "contact_person": "Richard Moore", "email": "richard@apexfinancial.com", "phone": "+1-555-0202", "industry": "finance", "plan": "pro", "created_by": users[1].id, "address": "200 Wall St, New York, NY"},
        {"company_name": "Horizon Healthcare", "contact_person": "Sandra Lopez", "email": "sandra@horizonhc.com", "phone": "+1-555-0203", "industry": "healthcare", "plan": "basic", "created_by": users[2].id, "address": "300 Medical Center Pkwy, Nashville, TN"},
        {"company_name": "Summit Technologies", "contact_person": "Brian Harris", "email": "brian@summittech.com", "phone": "+1-555-0204", "industry": "technology", "plan": "enterprise", "created_by": users[1].id, "address": "500 Summit Way, Austin, TX"},
        {"company_name": "Pacific Retail Corp", "contact_person": "Karen White", "email": "karen@pacificretail.com", "phone": "+1-555-0205", "industry": "retail", "plan": "pro", "created_by": users[3].id, "address": "600 Pacific Coast Hwy, LA, CA"},
        {"company_name": "Atlas Manufacturing", "contact_person": "George Turner", "email": "george@atlasmfg.com", "phone": "+1-555-0206", "industry": "other", "plan": "basic", "created_by": users[4].id, "address": "700 Industrial Blvd, Detroit, MI"},
    ]
    customers = []
    for cd in customers_data:
        created = datetime.utcnow() - timedelta(days=random.randint(30, 180))
        c = Customer(**cd, created_at=created, updated_at=created)
        customers.append(c)
    db.add_all(customers)
    db.flush()
    print(f"  Created {len(customers)} customers")

    # ─── DEALS ───
    deal_data = [
        {"title": "BuildRight Enterprise License", "value": 125000, "stage": "closed_won", "customer_id": customers[0].id, "lead_id": leads[8].id, "assigned_to": users[2].id, "closed_date": date.today() - timedelta(days=15)},
        {"title": "UrbanSpace CRM Suite", "value": 85000, "stage": "closed_won", "customer_id": customers[1].id, "lead_id": leads[17].id, "assigned_to": users[3].id, "closed_date": date.today() - timedelta(days=8)},
        {"title": "Nexus Platform Migration", "value": 250000, "stage": "negotiation", "customer_id": customers[2].id, "assigned_to": users[1].id},
        {"title": "Apex Risk Management System", "value": 180000, "stage": "proposal", "customer_id": customers[3].id, "assigned_to": users[3].id},
        {"title": "CloudFirst Infrastructure Deal", "value": 320000, "stage": "proposal", "lead_id": leads[1].id, "assigned_to": users[3].id},
        {"title": "SecureNet Security Package", "value": 95000, "stage": "qualification", "lead_id": leads[12].id, "assigned_to": users[4].id},
        {"title": "DataStream Analytics Pro", "value": 145000, "stage": "negotiation", "lead_id": leads[6].id, "assigned_to": users[4].id},
        {"title": "TechVision Consulting", "value": 75000, "stage": "qualification", "lead_id": leads[0].id, "assigned_to": users[2].id},
        {"title": "AutoDrive Fleet Management", "value": 210000, "stage": "lead", "lead_id": leads[14].id, "assigned_to": users[3].id},
        {"title": "Summit Tech Expansion", "value": 190000, "stage": "closed_won", "customer_id": customers[5].id, "assigned_to": users[1].id, "closed_date": date.today() - timedelta(days=25)},
        {"title": "EduLearn Platform License", "value": 55000, "stage": "proposal", "lead_id": leads[9].id, "assigned_to": users[4].id},
        {"title": "Pacific Retail POS System", "value": 115000, "stage": "closed_won", "customer_id": customers[6].id, "assigned_to": users[3].id, "closed_date": date.today() - timedelta(days=45)},
        {"title": "MedTech Integration", "value": 170000, "stage": "lead", "lead_id": leads[3].id, "assigned_to": users[4].id},
        {"title": "Horizon HC Portal", "value": 65000, "stage": "closed_won", "customer_id": customers[4].id, "assigned_to": users[2].id, "closed_date": date.today() - timedelta(days=60)},
        {"title": "FinanceHub Trading Platform", "value": 280000, "stage": "qualification", "lead_id": leads[2].id, "assigned_to": users[2].id},
        {"title": "RetailMax Inventory System", "value": 92000, "stage": "lead", "lead_id": leads[4].id, "assigned_to": users[3].id},
    ]
    deals = []
    for dd in deal_data:
        exp = date.today() + timedelta(days=random.randint(10, 60)) if dd["stage"] not in ("closed_won", "closed_lost") else None
        created = datetime.utcnow() - timedelta(days=random.randint(10, 90))
        d = Deal(**dd, expected_close_date=exp, created_at=created, updated_at=created)
        deals.append(d)
    db.add_all(deals)
    db.flush()
    print(f"  Created {len(deals)} deals")

    # ─── TASKS ───
    task_data = [
        {"title": "Follow up with Jennifer Lee", "description": "Discuss CloudFirst proposal pricing and timeline", "assigned_to": users[3].id, "lead_id": leads[1].id, "due_date": date.today(), "priority": "high", "status": "pending"},
        {"title": "Send contract to Nexus Innovations", "description": "Prepare and send the final contract for platform migration", "assigned_to": users[1].id, "deal_id": deals[2].id, "due_date": date.today(), "priority": "urgent", "status": "in_progress"},
        {"title": "Call David Thompson", "description": "Qualification call for FinanceHub opportunity", "assigned_to": users[2].id, "lead_id": leads[2].id, "due_date": date.today() + timedelta(days=1), "priority": "high", "status": "pending"},
        {"title": "Prepare demo for Kevin Mitchell", "description": "Set up SecureNet demo environment", "assigned_to": users[4].id, "lead_id": leads[12].id, "due_date": date.today() + timedelta(days=2), "priority": "medium", "status": "pending"},
        {"title": "Review Apex proposal", "description": "Final review of risk management system proposal", "assigned_to": users[3].id, "deal_id": deals[3].id, "due_date": date.today() - timedelta(days=1), "priority": "high", "status": "in_progress"},
        {"title": "Onboard BuildRight team", "description": "Schedule onboarding sessions for enterprise license", "assigned_to": users[2].id, "customer_id": customers[0].id, "due_date": date.today() + timedelta(days=3), "priority": "medium", "status": "pending"},
        {"title": "Quarterly review with Summit Tech", "description": "Prepare quarterly business review presentation", "assigned_to": users[1].id, "customer_id": customers[5].id, "due_date": date.today() + timedelta(days=5), "priority": "medium", "status": "pending"},
        {"title": "Send welcome email to Pacific Retail", "description": "Welcome package and account setup guide", "assigned_to": users[3].id, "customer_id": customers[6].id, "due_date": date.today() - timedelta(days=2), "priority": "low", "status": "completed"},
        {"title": "Update CRM data for Q1 report", "description": "Ensure all deal values and stages are current", "assigned_to": users[1].id, "due_date": date.today() + timedelta(days=7), "priority": "low", "status": "pending"},
        {"title": "Schedule meeting with AutoDrive", "description": "Initial discovery call for fleet management", "assigned_to": users[3].id, "lead_id": leads[14].id, "due_date": date.today() + timedelta(days=1), "priority": "high", "status": "pending"},
        {"title": "Negotiate DataStream pricing", "description": "Final negotiation round for analytics deal", "assigned_to": users[4].id, "deal_id": deals[6].id, "due_date": date.today(), "priority": "urgent", "status": "in_progress"},
        {"title": "Send case study to Lisa Wang", "description": "Share healthcare success stories", "assigned_to": users[4].id, "lead_id": leads[3].id, "due_date": date.today() + timedelta(days=4), "priority": "medium", "status": "pending"},
    ]
    tasks = []
    for td in task_data:
        created = datetime.utcnow() - timedelta(days=random.randint(1, 10))
        t = Task(**td, created_at=created, updated_at=created)
        tasks.append(t)
    db.add_all(tasks)
    db.flush()
    print(f"  Created {len(tasks)} tasks")

    # ─── ACTIVITIES ───
    activity_types = ["call", "email", "meeting", "note"]
    activity_subjects = {
        "call": ["Discovery call", "Follow-up call", "Pricing discussion", "Technical review call", "Check-in call"],
        "email": ["Sent proposal", "Follow-up email", "Welcome email", "Product info sent", "Meeting confirmation"],
        "meeting": ["Product demo", "Strategy meeting", "Onboarding session", "Quarterly review", "Kick-off meeting"],
        "note": ["Updated contact info", "Added requirements", "Competitor analysis", "Budget confirmed", "Decision maker identified"],
    }
    activities = []
    for lead in leads:
        for _ in range(random.randint(1, 4)):
            atype = random.choice(activity_types)
            subj = random.choice(activity_subjects[atype])
            a = Activity(
                type=atype,
                subject=f"{subj} - {lead.name}",
                description=f"{subj} with {lead.name} from {lead.company}. Discussed project requirements and next steps.",
                lead_id=lead.id,
                user_id=random.choice([u.id for u in users[1:]]),
                created_at=datetime.utcnow() - timedelta(days=random.randint(1, 60), hours=random.randint(0, 12)),
            )
            activities.append(a)
    for customer in customers:
        for _ in range(random.randint(1, 3)):
            atype = random.choice(activity_types)
            subj = random.choice(activity_subjects[atype])
            a = Activity(
                type=atype,
                subject=f"{subj} - {customer.company_name}",
                description=f"{subj} with {customer.contact_person} at {customer.company_name}.",
                customer_id=customer.id,
                user_id=random.choice([u.id for u in users[1:]]),
                created_at=datetime.utcnow() - timedelta(days=random.randint(1, 30), hours=random.randint(0, 12)),
            )
            activities.append(a)
    db.add_all(activities)
    db.flush()
    print(f"  Created {len(activities)} activities")

    # ─── CAMPAIGNS ───
    campaigns_data = [
        {"campaign_name": "Q1 LinkedIn Outreach", "channel": "social", "budget": 15000, "leads_generated": 45, "conversion_rate": 12.5, "status": "completed", "start_date": date.today() - timedelta(days=90), "end_date": date.today() - timedelta(days=30), "created_by": users[1].id},
        {"campaign_name": "Enterprise Webinar Series", "channel": "content", "budget": 8000, "leads_generated": 28, "conversion_rate": 18.2, "status": "active", "start_date": date.today() - timedelta(days=30), "end_date": date.today() + timedelta(days=30), "created_by": users[1].id},
        {"campaign_name": "Google Ads - CRM Solutions", "channel": "ppc", "budget": 25000, "leads_generated": 120, "conversion_rate": 8.3, "status": "active", "start_date": date.today() - timedelta(days=45), "end_date": date.today() + timedelta(days=45), "created_by": users[1].id},
        {"campaign_name": "Customer Referral Program", "channel": "referral", "budget": 5000, "leads_generated": 35, "conversion_rate": 22.8, "status": "active", "start_date": date.today() - timedelta(days=60), "created_by": users[1].id},
        {"campaign_name": "Healthcare Industry Email Blast", "channel": "email", "budget": 3500, "leads_generated": 18, "conversion_rate": 5.6, "status": "completed", "start_date": date.today() - timedelta(days=45), "end_date": date.today() - timedelta(days=15), "created_by": users[1].id},
        {"campaign_name": "Product Launch - Analytics Suite", "channel": "email", "budget": 12000, "leads_generated": 65, "conversion_rate": 14.0, "status": "draft", "start_date": date.today() + timedelta(days=15), "end_date": date.today() + timedelta(days=45), "created_by": users[1].id},
        {"campaign_name": "Tech Conference Sponsorship", "channel": "content", "budget": 35000, "leads_generated": 80, "conversion_rate": 10.5, "status": "paused", "start_date": date.today() - timedelta(days=20), "created_by": users[1].id},
        {"campaign_name": "Cold Outreach - Finance Sector", "channel": "email", "budget": 4000, "leads_generated": 22, "conversion_rate": 9.1, "status": "active", "start_date": date.today() - timedelta(days=15), "end_date": date.today() + timedelta(days=60), "created_by": users[1].id},
    ]
    campaigns = []
    for cd in campaigns_data:
        created = datetime.utcnow() - timedelta(days=random.randint(10, 100))
        c = Campaign(**cd, created_at=created, updated_at=created)
        campaigns.append(c)
    db.add_all(campaigns)
    db.flush()
    print(f"  Created {len(campaigns)} campaigns")

    # ─── NOTIFICATIONS ───
    notif_data = [
        {"user_id": users[0].id, "title": "New lead assigned", "message": "Robert Martinez from TechVision Inc has been assigned to Mike Chen", "type": "info", "link": "/leads/1"},
        {"user_id": users[0].id, "title": "Deal closed!", "message": "BuildRight Enterprise License worth $125,000 has been closed", "type": "success", "link": "/deals/1"},
        {"user_id": users[0].id, "title": "Task overdue", "message": "Review Apex proposal is overdue by 1 day", "type": "warning", "link": "/tasks"},
        {"user_id": users[0].id, "title": "High-value lead", "message": "Jennifer Lee (CloudFirst) scored 94 - hot lead!", "type": "info", "link": "/leads/2"},
        {"user_id": users[0].id, "title": "Campaign performing well", "message": "Customer Referral Program has 22.8% conversion rate", "type": "success", "link": "/campaigns"},
        {"user_id": users[2].id, "title": "New lead assigned", "message": "Amanda Foster from GreenEnergy Co assigned to you", "type": "info", "link": "/leads/6"},
        {"user_id": users[3].id, "title": "Deal stage updated", "message": "CloudFirst Infrastructure Deal moved to proposal", "type": "info", "link": "/deals/5"},
        {"user_id": users[4].id, "title": "Follow-up reminder", "message": "Chris Brown hasn't been contacted in 5 days", "type": "warning", "link": "/leads/7"},
    ]
    for i, nd in enumerate(notif_data):
        nd["is_read"] = i > 3  # First 4 unread for admin
        nd["created_at"] = datetime.utcnow() - timedelta(hours=random.randint(1, 72))
    notifications = [Notification(**nd) for nd in notif_data]
    db.add_all(notifications)
    db.flush()
    print(f"  Created {len(notifications)} notifications")

    # ─── AUTOMATION RULES ───
    rules = [
        AutomationRule(name="Auto-assign hot leads", description="Assign leads with score > 80 to senior sales rep", trigger="lead_score_above", trigger_config={"threshold": 80}, action="assign_to", action_config={"user_id": users[3].id, "user_name": "Sarah Williams"}, is_active=True, created_by=users[0].id),
        AutomationRule(name="Follow-up reminder", description="Create task when lead not contacted for 5 days", trigger="no_contact_days", trigger_config={"days": 5}, action="create_task", action_config={"title": "Follow up with stale lead", "priority": "high"}, is_active=True, created_by=users[0].id),
        AutomationRule(name="Won deal notification", description="Notify manager when deal is won", trigger="deal_stage_change", trigger_config={"to_stage": "closed_won"}, action="send_notification", action_config={"message": "Deal has been closed!"}, is_active=True, created_by=users[0].id),
    ]
    db.add_all(rules)
    db.flush()
    print(f"  Created {len(rules)} automation rules")

    db.commit()
    db.close()

    print("\nSeed complete!")
    print(f"  Users: {len(users)}")
    print(f"  Leads: {len(leads)}")
    print(f"  Customers: {len(customers)}")
    print(f"  Deals: {len(deals)}")
    print(f"  Tasks: {len(tasks)}")
    print(f"  Activities: {len(activities)}")
    print(f"  Campaigns: {len(campaigns)}")
    print(f"  Notifications: {len(notifications)}")
    print(f"  Automation Rules: {len(rules)}")
    print(f"\nLogin: admin@crm.com / admin123")

if __name__ == "__main__":
    seed()
