from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel


class DealBase(BaseModel):
    title: str
    value: float
    stage: str = "lead"
    customer_id: Optional[int] = None
    lead_id: Optional[int] = None
    notes: Optional[str] = None
    expected_close_date: Optional[date] = None


class DealCreate(DealBase):
    assigned_to: Optional[int] = None


class DealUpdate(BaseModel):
    title: Optional[str] = None
    value: Optional[float] = None
    stage: Optional[str] = None
    customer_id: Optional[int] = None
    lead_id: Optional[int] = None
    notes: Optional[str] = None
    expected_close_date: Optional[date] = None
    assigned_to: Optional[int] = None


class DealResponse(DealBase):
    id: int
    assigned_to: Optional[int] = None
    closed_date: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
