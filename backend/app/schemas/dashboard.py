from typing import Any

from pydantic import BaseModel


class DashboardStats(BaseModel):
    total_leads: int
    new_leads_this_month: int
    conversion_rate: float
    total_revenue: float
    pipeline_value: float
    active_deals: int
    tasks_due_today: int
    top_sources: list[dict[str, Any]]


class RevenueData(BaseModel):
    month: str
    revenue: float


class PipelineData(BaseModel):
    stage: str
    count: int
    value: float
