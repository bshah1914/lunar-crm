from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class LeadBase(BaseModel):
    name: str
    company: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    source: Optional[str] = None
    status: str = "new"
    notes: Optional[str] = None
    company_size: Optional[int] = None
    industry: Optional[str] = None
    engagement_level: Optional[int] = Field(default=None, ge=0, le=100)


class LeadCreate(LeadBase):
    assigned_to: Optional[int] = None


class LeadUpdate(BaseModel):
    name: Optional[str] = None
    company: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    source: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None
    company_size: Optional[int] = None
    industry: Optional[str] = None
    engagement_level: Optional[int] = Field(default=None, ge=0, le=100)
    assigned_to: Optional[int] = None


class LeadResponse(LeadBase):
    id: int
    assigned_to: Optional[int] = None
    score: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
