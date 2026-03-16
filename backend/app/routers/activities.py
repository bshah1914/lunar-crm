from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.activity import Activity
from app.models.user import User
from app.schemas.activity import ActivityCreate, ActivityResponse
from app.utils.audit import create_audit_log
from app.utils.auth import get_current_user

router = APIRouter(prefix="/activities", tags=["Activities"])


@router.get("/", response_model=list[ActivityResponse])
async def list_activities(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    lead_id: Optional[int] = Query(None),
    customer_id: Optional[int] = Query(None),
    deal_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List activities with optional entity filters."""
    query = db.query(Activity)

    if lead_id is not None:
        query = query.filter(Activity.lead_id == lead_id)
    if customer_id is not None:
        query = query.filter(Activity.customer_id == customer_id)
    if deal_id is not None:
        query = query.filter(Activity.deal_id == deal_id)

    activities = query.order_by(Activity.created_at.desc()).offset(skip).limit(limit).all()
    return activities


@router.post("/", response_model=ActivityResponse, status_code=status.HTTP_201_CREATED)
async def create_activity(
    activity_in: ActivityCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new activity. The user_id is automatically set from the authenticated user."""
    activity = Activity(**activity_in.model_dump(), user_id=current_user.id)
    db.add(activity)
    db.commit()
    db.refresh(activity)

    create_audit_log(
        db,
        user_id=current_user.id,
        action="create",
        entity_type="activity",
        entity_id=activity.id,
        details={"type": activity.type, "subject": activity.subject},
    )
    return activity


@router.get("/{activity_id}", response_model=ActivityResponse)
async def get_activity(
    activity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single activity by ID."""
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if not activity:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found")
    return activity
