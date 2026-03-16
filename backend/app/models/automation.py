from datetime import datetime
import enum
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Enum, JSON
from app.database import Base

class AutomationTrigger(str, enum.Enum):
    lead_score_above = "lead_score_above"
    lead_status_change = "lead_status_change"
    deal_stage_change = "deal_stage_change"
    task_overdue = "task_overdue"
    no_contact_days = "no_contact_days"

class AutomationAction(str, enum.Enum):
    assign_to = "assign_to"
    change_status = "change_status"
    create_task = "create_task"
    send_notification = "send_notification"

class AutomationRule(Base):
    __tablename__ = "automation_rules"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    trigger = Column(Enum(AutomationTrigger), nullable=False)
    trigger_config = Column(JSON, default={})  # e.g. {"threshold": 80}
    action = Column(Enum(AutomationAction), nullable=False)
    action_config = Column(JSON, default={})  # e.g. {"user_id": 1}
    is_active = Column(Boolean, default=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
