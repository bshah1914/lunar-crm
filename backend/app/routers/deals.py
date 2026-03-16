from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.activity import Activity
from app.models.deal import Deal, DealStage
from app.models.notification import Notification
from app.models.user import User
from app.schemas.deal import DealCreate, DealResponse, DealUpdate
from app.utils.audit import create_audit_log
from app.utils.auth import get_current_user, require_roles

router = APIRouter(prefix="/deals", tags=["Deals"])


@router.get("/pipeline/summary")
async def pipeline_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return count and total value per pipeline stage."""
    results = (
        db.query(
            Deal.stage,
            func.count(Deal.id).label("count"),
            func.coalesce(func.sum(Deal.value), 0).label("total_value"),
        )
        .group_by(Deal.stage)
        .all()
    )
    return [
        {
            "stage": row.stage.value if hasattr(row.stage, "value") else row.stage,
            "count": row.count,
            "total_value": float(row.total_value),
        }
        for row in results
    ]


@router.get("/", response_model=list[DealResponse])
async def list_deals(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    stage: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List deals with pagination and optional stage filter."""
    query = db.query(Deal)

    if stage is not None:
        query = query.filter(Deal.stage == stage)

    deals = query.order_by(Deal.created_at.desc()).offset(skip).limit(limit).all()
    return deals


@router.post("/", response_model=DealResponse, status_code=status.HTTP_201_CREATED)
async def create_deal(
    deal_in: DealCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new deal."""
    deal = Deal(**deal_in.model_dump())
    db.add(deal)
    db.commit()
    db.refresh(deal)

    create_audit_log(
        db,
        user_id=current_user.id,
        action="create",
        entity_type="deal",
        entity_id=deal.id,
        details={"title": deal.title, "value": float(deal.value) if deal.value else 0},
    )
    return deal


@router.get("/{deal_id}", response_model=DealResponse)
async def get_deal(
    deal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single deal by ID."""
    deal = db.query(Deal).filter(Deal.id == deal_id).first()
    if not deal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Deal not found")
    return deal


@router.put("/{deal_id}", response_model=DealResponse)
async def update_deal(
    deal_id: int,
    deal_in: DealUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update an existing deal, including stage changes for pipeline management."""
    deal = db.query(Deal).filter(Deal.id == deal_id).first()
    if not deal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Deal not found")

    update_data = deal_in.model_dump(exclude_unset=True)
    old_stage = deal.stage.value if hasattr(deal.stage, "value") else deal.stage

    for field, value in update_data.items():
        setattr(deal, field, value)

    # If stage changed to closed_won or closed_lost, set closed_date
    new_stage = update_data.get("stage")
    if new_stage in ("closed_won", "closed_lost") and old_stage not in ("closed_won", "closed_lost"):
        deal.closed_date = datetime.utcnow().date()

    deal.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(deal)

    # Auto-log activity when stage changes
    new_stage_val = update_data.get("stage")
    if new_stage_val and new_stage_val != old_stage:
        activity = Activity(
            type="note",
            subject=f"Deal stage changed: {old_stage} → {new_stage_val}",
            description=f"Deal '{deal.title}' moved from {old_stage} to {new_stage_val}",
            deal_id=deal.id,
            lead_id=deal.lead_id,
            user_id=current_user.id,
        )
        db.add(activity)
        # Send notification to deal owner
        if deal.assigned_to and deal.assigned_to != current_user.id:
            notif = Notification(
                user_id=deal.assigned_to,
                title=f"Deal stage updated",
                message=f"'{deal.title}' moved to {new_stage_val}",
                type="info",
                link=f"/deals/{deal.id}",
            )
            db.add(notif)
        db.commit()

    create_audit_log(
        db,
        user_id=current_user.id,
        action="update",
        entity_type="deal",
        entity_id=deal.id,
        details={"updated_fields": list(update_data.keys()), "old_stage": old_stage},
    )
    return deal


@router.delete("/{deal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_deal(
    deal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "manager")),
):
    """Delete a deal. Requires admin or manager role."""
    deal = db.query(Deal).filter(Deal.id == deal_id).first()
    if not deal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Deal not found")

    create_audit_log(
        db,
        user_id=current_user.id,
        action="delete",
        entity_type="deal",
        entity_id=deal.id,
        details={"title": deal.title},
    )

    db.delete(deal)
    db.commit()
    return None
