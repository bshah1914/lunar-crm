from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    priority: str = "medium"
    status: str = "pending"


class TaskCreate(TaskBase):
    assigned_to: Optional[int] = None
    lead_id: Optional[int] = None
    customer_id: Optional[int] = None
    deal_id: Optional[int] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    assigned_to: Optional[int] = None
    lead_id: Optional[int] = None
    customer_id: Optional[int] = None
    deal_id: Optional[int] = None


class TaskResponse(TaskBase):
    id: int
    assigned_to: Optional[int] = None
    lead_id: Optional[int] = None
    customer_id: Optional[int] = None
    deal_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
