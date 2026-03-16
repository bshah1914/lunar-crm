from datetime import datetime
from typing import Optional

import csv
import io

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.activity import Activity
from app.models.customer import Customer
from app.models.lead import Lead
from app.models.notification import Notification
from app.models.user import User
from app.schemas.activity import ActivityResponse
from app.schemas.lead import LeadCreate, LeadResponse, LeadUpdate
from app.utils.audit import create_audit_log
from app.utils.auth import get_current_user, require_roles

router = APIRouter(prefix="/leads", tags=["Leads"])


class BulkLeadAction(BaseModel):
    lead_ids: list[int]
    action: str  # "delete", "assign", "update_status"
    value: Optional[str] = None  # assigned_to user id, or new status


@router.get("/export/csv")
async def export_leads_csv(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Export all leads as CSV."""
    leads = db.query(Lead).order_by(Lead.created_at.desc()).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Name", "Company", "Email", "Phone", "Source", "Status", "Score", "Industry", "Created At"])

    for lead in leads:
        writer.writerow([
            lead.id, lead.name, lead.company, lead.email, lead.phone,
            lead.source.value if hasattr(lead.source, 'value') else lead.source,
            lead.status.value if hasattr(lead.status, 'value') else lead.status,
            lead.score, lead.industry,
            lead.created_at.isoformat() if lead.created_at else "",
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=leads_export.csv"},
    )


@router.post("/import/csv")
async def import_leads_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Import leads from CSV file."""
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="File must be a CSV")

    content = await file.read()
    decoded = content.decode("utf-8")
    reader = csv.DictReader(io.StringIO(decoded))

    created = 0
    errors = []
    for i, row in enumerate(reader, start=2):
        try:
            lead = Lead(
                name=row.get("Name", row.get("name", "")),
                company=row.get("Company", row.get("company")),
                email=row.get("Email", row.get("email")),
                phone=row.get("Phone", row.get("phone")),
                source=row.get("Source", row.get("source", "other")),
                status="new",
                industry=row.get("Industry", row.get("industry")),
            )
            db.add(lead)
            created += 1
        except Exception as e:
            errors.append({"row": i, "error": str(e)})

    db.commit()

    create_audit_log(db, user_id=current_user.id, action="import", entity_type="lead", entity_id=0,
                     details={"imported": created, "errors": len(errors)})

    return {"message": f"Imported {created} leads", "created": created, "errors": errors}


@router.post("/bulk")
async def bulk_lead_action(
    payload: BulkLeadAction,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Perform bulk actions on leads."""
    leads = db.query(Lead).filter(Lead.id.in_(payload.lead_ids)).all()
    if not leads:
        raise HTTPException(status_code=404, detail="No leads found")

    count = 0
    if payload.action == "delete":
        for lead in leads:
            db.delete(lead)
            count += 1
    elif payload.action == "assign" and payload.value:
        for lead in leads:
            lead.assigned_to = int(payload.value)
            lead.updated_at = datetime.utcnow()
            count += 1
    elif payload.action == "update_status" and payload.value:
        for lead in leads:
            lead.status = payload.value
            lead.updated_at = datetime.utcnow()
            count += 1
    else:
        raise HTTPException(status_code=400, detail="Invalid action")

    db.commit()
    create_audit_log(db, user_id=current_user.id, action=f"bulk_{payload.action}",
                     entity_type="lead", entity_id=0, details={"count": count, "ids": payload.lead_ids})

    return {"message": f"Bulk {payload.action} completed", "affected": count}


@router.get("/", response_model=list[LeadResponse])
async def list_leads(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    status_filter: Optional[str] = Query(None, alias="status"),
    assigned_to: Optional[int] = Query(None),
    source: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List leads with pagination and optional filters."""
    query = db.query(Lead)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Lead.name.ilike(search_term)) |
            (Lead.company.ilike(search_term)) |
            (Lead.email.ilike(search_term))
        )
    if status_filter is not None:
        query = query.filter(Lead.status == status_filter)
    if assigned_to is not None:
        query = query.filter(Lead.assigned_to == assigned_to)
    if source is not None:
        query = query.filter(Lead.source == source)

    leads = query.order_by(Lead.created_at.desc()).offset(skip).limit(limit).all()
    return leads


@router.post("/", response_model=LeadResponse, status_code=status.HTTP_201_CREATED)
async def create_lead(
    lead_in: LeadCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new lead."""
    lead = Lead(**lead_in.model_dump())
    db.add(lead)
    db.commit()
    db.refresh(lead)

    create_audit_log(
        db,
        user_id=current_user.id,
        action="create",
        entity_type="lead",
        entity_id=lead.id,
        details={"name": lead.name},
    )
    return lead


@router.get("/{lead_id}", response_model=LeadResponse)
async def get_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single lead by ID."""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")
    return lead


@router.put("/{lead_id}", response_model=LeadResponse)
async def update_lead(
    lead_id: int,
    lead_in: LeadUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update an existing lead."""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    old_status = lead.status.value if hasattr(lead.status, "value") else str(lead.status)
    update_data = lead_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(lead, field, value)

    lead.updated_at = datetime.utcnow()

    # Auto-log activity on status change
    new_status = update_data.get("status")
    if new_status and new_status != old_status:
        activity = Activity(
            type="note",
            subject=f"Lead status changed: {old_status} → {new_status}",
            description=f"Lead '{lead.name}' status updated from {old_status} to {new_status}",
            lead_id=lead.id,
            user_id=current_user.id,
        )
        db.add(activity)
        if lead.assigned_to and lead.assigned_to != current_user.id:
            notif = Notification(
                user_id=lead.assigned_to,
                title=f"Lead status updated",
                message=f"'{lead.name}' is now {new_status}",
                type="info",
                link=f"/leads/{lead.id}",
            )
            db.add(notif)

    db.commit()
    db.refresh(lead)

    create_audit_log(
        db,
        user_id=current_user.id,
        action="update",
        entity_type="lead",
        entity_id=lead.id,
        details={"updated_fields": list(update_data.keys())},
    )
    return lead


@router.delete("/{lead_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "manager")),
):
    """Delete a lead. Requires admin or manager role."""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    create_audit_log(
        db,
        user_id=current_user.id,
        action="delete",
        entity_type="lead",
        entity_id=lead.id,
        details={"name": lead.name},
    )

    db.delete(lead)
    db.commit()
    return None


@router.post("/{lead_id}/convert", response_model=dict, status_code=status.HTTP_201_CREATED)
async def convert_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Convert a lead to a customer. Creates a Customer record and sets lead status to 'won'."""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    if lead.status and (lead.status.value if hasattr(lead.status, "value") else lead.status) == "won":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Lead has already been converted",
        )

    customer = Customer(
        company_name=lead.company or lead.name,
        contact_person=lead.name,
        email=lead.email,
        phone=lead.phone,
        industry=lead.industry,
        notes=lead.notes,
        converted_from_lead=lead.id,
        created_by=current_user.id,
    )
    db.add(customer)

    lead.status = "won"
    lead.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(customer)
    db.refresh(lead)

    create_audit_log(
        db,
        user_id=current_user.id,
        action="convert",
        entity_type="lead",
        entity_id=lead.id,
        details={"customer_id": customer.id},
    )

    return {"message": "Lead converted successfully", "customer_id": customer.id, "lead_id": lead.id}


@router.get("/{lead_id}/timeline", response_model=list[ActivityResponse])
async def get_lead_timeline(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get activities for a lead (timeline)."""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    activities = (
        db.query(Activity)
        .filter(Activity.lead_id == lead_id)
        .order_by(Activity.created_at.desc())
        .all()
    )
    return activities
