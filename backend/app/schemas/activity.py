from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ActivityBase(BaseModel):
    type: str
    subject: str
    description: Optional[str] = None


class ActivityCreate(ActivityBase):
    lead_id: Optional[int] = None
    customer_id: Optional[int] = None
    deal_id: Optional[int] = None


class ActivityResponse(ActivityBase):
    id: int
    lead_id: Optional[int] = None
    customer_id: Optional[int] = None
    deal_id: Optional[int] = None
    user_id: int
    created_at: datetime

    model_config = {"from_attributes": True}
