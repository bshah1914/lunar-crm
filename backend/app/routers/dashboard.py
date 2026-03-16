from datetime import date, datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import extract, func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.audit_log import AuditLog
from app.models.customer import Customer
from app.models.deal import Deal
from app.models.lead import Lead
from app.models.task import Task
from app.models.user import User
from app.schemas.dashboard import DashboardStats, PipelineData, RevenueData
from app.utils.auth import get_current_user, require_roles

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return aggregate dashboard statistics."""
    today = date.today()
    first_of_month = today.replace(day=1)

    # Total leads
    total_leads = db.query(func.count(Lead.id)).scalar() or 0

    # New leads this month
    new_leads_this_month = (
        db.query(func.count(Lead.id))
        .filter(Lead.created_at >= first_of_month)
        .scalar()
        or 0
    )

    # Conversion rate (won / total)
    won_leads = (
        db.query(func.count(Lead.id))
        .filter(Lead.status == "won")
        .scalar()
        or 0
    )
    conversion_rate = round((won_leads / total_leads * 100) if total_leads > 0 else 0.0, 2)

    # Total revenue (sum of closed_won deal values)
    total_revenue = (
        db.query(func.coalesce(func.sum(Deal.value), 0))
        .filter(Deal.stage == "closed_won")
        .scalar()
    )
    total_revenue = float(total_revenue)

    # Pipeline value (sum of active/open deal values, excluding closed stages)
    pipeline_value = (
        db.query(func.coalesce(func.sum(Deal.value), 0))
        .filter(Deal.stage.notin_(["closed_won", "closed_lost"]))
        .scalar()
    )
    pipeline_value = float(pipeline_value)

    # Active deals (not closed)
    active_deals = (
        db.query(func.count(Deal.id))
        .filter(Deal.stage.notin_(["closed_won", "closed_lost"]))
        .scalar()
        or 0
    )

    # Tasks due today for current user
    tasks_due_today = (
        db.query(func.count(Task.id))
        .filter(
            Task.assigned_to == current_user.id,
            Task.due_date <= today,
            Task.status.notin_(["completed", "cancelled"]),
        )
        .scalar()
        or 0
    )

    # Top sources: group leads by source, count each
    source_rows = (
        db.query(Lead.source, func.count(Lead.id).label("count"))
        .group_by(Lead.source)
        .order_by(func.count(Lead.id).desc())
        .all()
    )
    top_sources = [
        {
            "source": row.source.value if hasattr(row.source, "value") else (row.source or "unknown"),
            "count": row.count,
        }
        for row in source_rows
    ]

    return DashboardStats(
        total_leads=total_leads,
        new_leads_this_month=new_leads_this_month,
        conversion_rate=conversion_rate,
        total_revenue=total_revenue,
        pipeline_value=pipeline_value,
        active_deals=active_deals,
        tasks_due_today=tasks_due_today,
        top_sources=top_sources,
    )


@router.get("/revenue-chart", response_model=list[RevenueData])
async def get_revenue_chart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return monthly revenue data for the last 12 months."""
    today = date.today()
    twelve_months_ago = today.replace(day=1) - timedelta(days=365)

    rows = (
        db.query(
            extract("year", Deal.closed_date).label("year"),
            extract("month", Deal.closed_date).label("month"),
            func.coalesce(func.sum(Deal.value), 0).label("revenue"),
        )
        .filter(
            Deal.stage == "closed_won",
            Deal.closed_date >= twelve_months_ago,
        )
        .group_by("year", "month")
        .order_by("year", "month")
        .all()
    )

    # Build a complete 12-month series, filling in zeros for months with no revenue
    result: list[RevenueData] = []
    current = today.replace(day=1)
    revenue_map: dict[str, float] = {}

    for row in rows:
        key = f"{int(row.year)}-{int(row.month):02d}"
        revenue_map[key] = float(row.revenue)

    for i in range(12):
        month_date = current - timedelta(days=30 * (11 - i))
        month_date = month_date.replace(day=1)
        key = f"{month_date.year}-{month_date.month:02d}"
        label = month_date.strftime("%b %Y")
        result.append(RevenueData(month=label, revenue=revenue_map.get(key, 0.0)))

    return result


@router.get("/pipeline-chart", response_model=list[PipelineData])
async def get_pipeline_chart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return pipeline stage distribution (count and value per stage)."""
    rows = (
        db.query(
            Deal.stage,
            func.count(Deal.id).label("count"),
            func.coalesce(func.sum(Deal.value), 0).label("value"),
        )
        .group_by(Deal.stage)
        .order_by(Deal.stage)
        .all()
    )
    return [
        PipelineData(
            stage=row.stage.value if hasattr(row.stage, "value") else row.stage,
            count=row.count,
            value=float(row.value),
        )
        for row in rows
    ]


@router.get("/search")
async def global_search(
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Global search across leads, customers, deals, tasks."""
    term = f"%{q}%"
    leads = db.query(Lead).filter(
        (Lead.name.ilike(term)) | (Lead.company.ilike(term)) | (Lead.email.ilike(term))
    ).limit(5).all()
    customers = db.query(Customer).filter(
        (Customer.company_name.ilike(term)) | (Customer.contact_person.ilike(term)) | (Customer.email.ilike(term))
    ).limit(5).all()
    deals = db.query(Deal).filter(Deal.title.ilike(term)).limit(5).all()
    tasks = db.query(Task).filter(Task.title.ilike(term)).limit(5).all()

    return {
        "leads": [{"id": l.id, "name": l.name, "type": "lead", "subtitle": l.company or l.email} for l in leads],
        "customers": [{"id": c.id, "name": c.company_name, "type": "customer", "subtitle": c.contact_person} for c in customers],
        "deals": [{"id": d.id, "name": d.title, "type": "deal", "subtitle": f"${float(d.value or 0):,.0f}"} for d in deals],
        "tasks": [{"id": t.id, "name": t.title, "type": "task", "subtitle": str(t.status.value if hasattr(t.status, 'value') else t.status)} for t in tasks],
    }


@router.get("/audit-logs")
async def get_audit_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    entity_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "manager")),
):
    """Get audit logs. Admin/Manager only."""
    query = db.query(AuditLog)
    if entity_type:
        query = query.filter(AuditLog.entity_type == entity_type)
    logs = query.order_by(AuditLog.created_at.desc()).offset(skip).limit(limit).all()
    return [
        {
            "id": log.id,
            "user_id": log.user_id,
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "details": log.details,
            "created_at": log.created_at.isoformat() if log.created_at else None,
        }
        for log in logs
    ]
