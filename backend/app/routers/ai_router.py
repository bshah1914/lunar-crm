"""
AI Router
---------
FastAPI router exposing AI-powered endpoints for lead scoring, sales
analysis, email generation, and business insights.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.ai.email_generator import EmailGenerator
from app.ai.insights_engine import InsightsEngine
from app.ai.lead_scoring import LeadScoringModel
from app.ai.sales_assistant import SalesAssistant
from app.database import get_db
from app.models.activity import Activity
from app.models.lead import Lead
from app.models.user import User
from app.utils.auth import get_current_user

router = APIRouter(prefix="/ai", tags=["AI Features"])

# ---------------------------------------------------------------------------
# Singleton-ish instances (created once per process)
# ---------------------------------------------------------------------------
_lead_scorer = LeadScoringModel()
_sales_assistant = SalesAssistant()
_email_generator = EmailGenerator()
_insights_engine = InsightsEngine()


# ---------------------------------------------------------------------------
# Request / Response schemas
# ---------------------------------------------------------------------------
class ScoreLeadRequest(BaseModel):
    lead_id: int


class ScoreLeadResponse(BaseModel):
    lead_id: int
    score: int
    factors: dict[str, Any]
    recommendation: str


class GenerateEmailRequest(BaseModel):
    lead_id: int
    product: str
    tone: str = Field(default="professional")


class GenerateEmailResponse(BaseModel):
    subject: str
    body: str
    lead_name: str
    company: Optional[str] = None


class AnalysisResponse(BaseModel):
    lead_id: int
    suggestions: list[str]
    priority: str
    next_action: str


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def _lead_to_dict(lead: Lead) -> dict[str, Any]:
    """Convert a Lead ORM object to a plain dict for the AI modules."""
    return {
        "id": lead.id,
        "name": lead.name,
        "company": lead.company,
        "email": lead.email,
        "phone": lead.phone,
        "source": lead.source.value if hasattr(lead.source, "value") else str(lead.source),
        "status": lead.status.value if hasattr(lead.status, "value") else str(lead.status),
        "industry": lead.industry,
        "company_size": lead.company_size,
        "engagement_level": lead.engagement_level,
        "score": lead.score,
        "notes": lead.notes,
        "created_at": lead.created_at.isoformat() if lead.created_at else None,
        "updated_at": lead.updated_at.isoformat() if lead.updated_at else None,
    }


def _activity_to_dict(activity: Activity) -> dict[str, Any]:
    return {
        "id": activity.id,
        "type": activity.type.value if hasattr(activity.type, "value") else str(activity.type),
        "subject": activity.subject,
        "description": activity.description,
        "created_at": activity.created_at.isoformat() if activity.created_at else None,
    }


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.post("/score-lead", response_model=ScoreLeadResponse)
async def score_lead(
    payload: ScoreLeadRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Score a single lead by ID and persist the score to the database."""
    lead = db.query(Lead).filter(Lead.id == payload.lead_id).first()
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found"
        )

    lead_data = _lead_to_dict(lead)
    result = _lead_scorer.score_lead(lead_data)

    # Persist score
    lead.score = result["score"]
    lead.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(lead)

    return ScoreLeadResponse(
        lead_id=lead.id,
        score=result["score"],
        factors=result["factors"],
        recommendation=result["recommendation"],
    )


@router.post("/score-all-leads", response_model=list[ScoreLeadResponse])
async def score_all_leads(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Batch-score all leads that have not been scored (score == 0)."""
    leads = db.query(Lead).filter(Lead.score == 0).all()
    if not leads:
        return []

    results: list[ScoreLeadResponse] = []
    for lead in leads:
        lead_data = _lead_to_dict(lead)
        result = _lead_scorer.score_lead(lead_data)

        lead.score = result["score"]
        lead.updated_at = datetime.utcnow()

        results.append(
            ScoreLeadResponse(
                lead_id=lead.id,
                score=result["score"],
                factors=result["factors"],
                recommendation=result["recommendation"],
            )
        )

    db.commit()
    return results


@router.post("/analyze-lead/{lead_id}", response_model=AnalysisResponse)
async def analyze_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get AI-powered analysis and suggestions for a specific lead."""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found"
        )

    activities = (
        db.query(Activity)
        .filter(Activity.lead_id == lead_id)
        .order_by(Activity.created_at.desc())
        .limit(20)
        .all()
    )

    lead_data = _lead_to_dict(lead)
    activity_dicts = [_activity_to_dict(a) for a in activities]
    analysis = _sales_assistant.analyze_lead(lead_data, activity_dicts)

    return AnalysisResponse(
        lead_id=lead.id,
        suggestions=analysis["suggestions"],
        priority=analysis["priority"],
        next_action=analysis["next_action"],
    )


@router.post("/generate-email", response_model=GenerateEmailResponse)
async def generate_email(
    payload: GenerateEmailRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate a personalised sales email for a lead."""
    lead = db.query(Lead).filter(Lead.id == payload.lead_id).first()
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found"
        )

    email = _email_generator.generate_email(
        lead_name=lead.name,
        company=lead.company or "your company",
        product=payload.product,
        tone=payload.tone,
    )

    return GenerateEmailResponse(
        subject=email["subject"],
        body=email["body"],
        lead_name=lead.name,
        company=lead.company,
    )


@router.get("/insights")
async def get_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get AI-generated business insights from CRM data."""
    insights = _insights_engine.generate_insights(db)
    predictions = _insights_engine.get_conversion_predictions(db)
    return {
        "insights": insights,
        "conversion_predictions": predictions,
    }


@router.get("/recommendations")
async def get_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get follow-up recommendations for leads that have gone stale."""
    leads = db.query(Lead).filter(
        Lead.status.notin_(["won", "lost"])
    ).all()

    lead_dicts: list[dict[str, Any]] = []
    for lead in leads:
        # Find the most recent activity for each lead.
        last_activity = (
            db.query(Activity)
            .filter(Activity.lead_id == lead.id)
            .order_by(Activity.created_at.desc())
            .first()
        )
        ld = _lead_to_dict(lead)
        ld["last_activity_date"] = (
            last_activity.created_at.isoformat() if last_activity else None
        )
        lead_dicts.append(ld)

    recommendations = _sales_assistant.get_follow_up_recommendations(lead_dicts)
    return {"recommendations": recommendations, "total": len(recommendations)}


@router.get("/detect-duplicates")
async def detect_duplicates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Detect potential duplicate leads based on email and name similarity."""
    leads = db.query(Lead).all()
    duplicates = []
    seen_emails = {}

    for lead in leads:
        # Check email duplicates
        if lead.email:
            email_lower = lead.email.lower()
            if email_lower in seen_emails:
                duplicates.append({
                    "type": "email_match",
                    "lead_1": {"id": seen_emails[email_lower].id, "name": seen_emails[email_lower].name, "email": seen_emails[email_lower].email},
                    "lead_2": {"id": lead.id, "name": lead.name, "email": lead.email},
                    "confidence": 95,
                })
            else:
                seen_emails[email_lower] = lead

    # Check name similarity (exact match)
    seen_names = {}
    for lead in leads:
        name_lower = lead.name.lower().strip()
        if name_lower in seen_names and seen_names[name_lower].id != lead.id:
            # Check if not already in duplicates
            already = any(
                (d["lead_1"]["id"] == seen_names[name_lower].id and d["lead_2"]["id"] == lead.id)
                for d in duplicates
            )
            if not already:
                duplicates.append({
                    "type": "name_match",
                    "lead_1": {"id": seen_names[name_lower].id, "name": seen_names[name_lower].name, "email": seen_names[name_lower].email},
                    "lead_2": {"id": lead.id, "name": lead.name, "email": lead.email},
                    "confidence": 80,
                })
        else:
            seen_names[name_lower] = lead

    return {"duplicates": duplicates, "total": len(duplicates)}
