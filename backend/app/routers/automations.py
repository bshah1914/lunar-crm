from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.automation import AutomationRule
from app.models.user import User
from app.utils.auth import get_current_user, require_roles

router = APIRouter(prefix="/automations", tags=["Automations"])

class AutomationCreate(BaseModel):
    name: str
    description: Optional[str] = None
    trigger: str
    trigger_config: dict = {}
    action: str
    action_config: dict = {}
    is_active: bool = True

class AutomationUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    trigger_config: Optional[dict] = None
    action_config: Optional[dict] = None
    is_active: Optional[bool] = None

class AutomationResponse(BaseModel):
    id: int
    name: str
    description: str | None
    trigger: str
    trigger_config: dict
    action: str
    action_config: dict
    is_active: bool
    created_by: int
    created_at: datetime
    updated_at: datetime
    model_config = {"from_attributes": True}

@router.get("/", response_model=list[AutomationResponse])
async def list_rules(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(AutomationRule).order_by(AutomationRule.created_at.desc()).all()

@router.post("/", response_model=AutomationResponse, status_code=201)
async def create_rule(
    rule_in: AutomationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rule = AutomationRule(**rule_in.model_dump(), created_by=current_user.id)
    db.add(rule)
    db.commit()
    db.refresh(rule)
    return rule

@router.put("/{rule_id}", response_model=AutomationResponse)
async def update_rule(
    rule_id: int,
    rule_in: AutomationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rule = db.query(AutomationRule).filter(AutomationRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    for field, value in rule_in.model_dump(exclude_unset=True).items():
        setattr(rule, field, value)
    rule.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(rule)
    return rule

@router.delete("/{rule_id}", status_code=204)
async def delete_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "manager")),
):
    rule = db.query(AutomationRule).filter(AutomationRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    db.delete(rule)
    db.commit()
    return None
