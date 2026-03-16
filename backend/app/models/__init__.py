from app.models.activity import Activity, ActivityType
from app.models.audit_log import AuditLog
from app.models.campaign import Campaign, CampaignStatus
from app.models.customer import Customer
from app.models.deal import Deal, DealStage
from app.models.lead import Lead, LeadSource, LeadStatus
from app.models.task import Task, TaskPriority, TaskStatus
from app.models.user import User, UserRole
from app.models.notification import Notification
from app.models.automation import AutomationRule, AutomationTrigger, AutomationAction
from app.models.attachment import Attachment

__all__ = [
    "User",
    "UserRole",
    "Lead",
    "LeadSource",
    "LeadStatus",
    "Customer",
    "Deal",
    "DealStage",
    "Task",
    "TaskPriority",
    "TaskStatus",
    "Activity",
    "ActivityType",
    "Campaign",
    "CampaignStatus",
    "AuditLog",
    "Notification",
    "AutomationRule",
    "AutomationTrigger",
    "AutomationAction",
    "Attachment",
]
