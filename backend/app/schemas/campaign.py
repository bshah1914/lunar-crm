from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel


class CampaignBase(BaseModel):
    campaign_name: str
    channel: str
    budget: float = 0.0
    status: str = "draft"
    start_date: Optional[date] = None
    end_date: Optional[date] = None


class CampaignCreate(CampaignBase):
    pass


class CampaignUpdate(BaseModel):
    campaign_name: Optional[str] = None
    channel: Optional[str] = None
    budget: Optional[float] = None
    status: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    leads_generated: Optional[int] = None
    conversion_rate: Optional[float] = None


class CampaignResponse(CampaignBase):
    id: int
    leads_generated: int
    conversion_rate: float
    created_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
