"""
Insights Engine Module
----------------------
Analyses CRM data to surface actionable business insights and conversion
predictions.
"""

from __future__ import annotations

import logging
from collections import defaultdict
from datetime import datetime, timedelta
from typing import Any

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.activity import Activity
from app.models.deal import Deal, DealStage
from app.models.lead import Lead, LeadSource, LeadStatus
from app.models.user import User

logger = logging.getLogger(__name__)


class InsightsEngine:
    """Generate business insights from CRM data."""

    # ------------------------------------------------------------------
    # Main insights generator
    # ------------------------------------------------------------------
    def generate_insights(self, db_session: Session) -> list[dict[str, Any]]:
        """Query the database and return a list of insight dicts.

        Each insight has:
            type, title, description, value, trend
        """
        insights: list[dict[str, Any]] = []

        insights.extend(self._top_lead_sources(db_session))
        insights.extend(self._avg_conversion_time(db_session))
        insights.extend(self._best_performing_reps(db_session))
        insights.extend(self._revenue_trends(db_session))
        insights.extend(self._pipeline_health(db_session))

        return insights

    # ------------------------------------------------------------------
    # Individual insight generators
    # ------------------------------------------------------------------
    def _top_lead_sources(self, db: Session) -> list[dict[str, Any]]:
        rows = (
            db.query(Lead.source, func.count(Lead.id).label("count"))
            .group_by(Lead.source)
            .order_by(func.count(Lead.id).desc())
            .limit(5)
            .all()
        )
        if not rows:
            return []

        source_counts = {
            (r.source.value if hasattr(r.source, "value") else str(r.source)): r.count
            for r in rows
        }
        top_source = max(source_counts, key=source_counts.get)  # type: ignore[arg-type]

        return [
            {
                "type": "lead_sources",
                "title": "Top Lead Sources",
                "description": (
                    f"'{top_source}' is the highest-performing lead source "
                    f"with {source_counts[top_source]} leads."
                ),
                "value": source_counts,
                "trend": "stable",
            }
        ]

    def _avg_conversion_time(self, db: Session) -> list[dict[str, Any]]:
        """Average days from lead creation to deal closed_won."""
        won_deals = (
            db.query(Deal.created_at, Deal.closed_date, Deal.lead_id)
            .filter(Deal.stage == DealStage.closed_won)
            .filter(Deal.closed_date.isnot(None))
            .all()
        )
        if not won_deals:
            return [
                {
                    "type": "conversion_time",
                    "title": "Average Conversion Time",
                    "description": "Not enough data to calculate conversion time.",
                    "value": None,
                    "trend": "neutral",
                }
            ]

        total_days = 0
        count = 0
        for deal in won_deals:
            if deal.closed_date and deal.created_at:
                closed = deal.closed_date
                created = deal.created_at.date() if isinstance(deal.created_at, datetime) else deal.created_at
                delta = (closed - created).days
                if delta >= 0:
                    total_days += delta
                    count += 1

        avg_days = round(total_days / count, 1) if count else 0

        return [
            {
                "type": "conversion_time",
                "title": "Average Conversion Time",
                "description": f"Deals take an average of {avg_days} days to close.",
                "value": avg_days,
                "trend": "improving" if avg_days < 30 else "needs_attention",
            }
        ]

    def _best_performing_reps(self, db: Session) -> list[dict[str, Any]]:
        rows = (
            db.query(
                Deal.assigned_to,
                func.count(Deal.id).label("won_count"),
                func.sum(Deal.value).label("total_value"),
            )
            .filter(Deal.stage == DealStage.closed_won)
            .filter(Deal.assigned_to.isnot(None))
            .group_by(Deal.assigned_to)
            .order_by(func.count(Deal.id).desc())
            .limit(5)
            .all()
        )
        if not rows:
            return []

        rep_data: list[dict[str, Any]] = []
        for row in rows:
            user = db.query(User).filter(User.id == row.assigned_to).first()
            rep_data.append(
                {
                    "user_id": row.assigned_to,
                    "name": user.full_name if user else "Unknown",
                    "deals_won": row.won_count,
                    "total_revenue": float(row.total_value or 0),
                }
            )

        return [
            {
                "type": "top_performers",
                "title": "Best Performing Sales Reps",
                "description": (
                    f"{rep_data[0]['name']} leads with {rep_data[0]['deals_won']} "
                    f"closed deals."
                ),
                "value": rep_data,
                "trend": "positive",
            }
        ]

    def _revenue_trends(self, db: Session) -> list[dict[str, Any]]:
        now = datetime.utcnow()
        three_months_ago = now - timedelta(days=90)

        recent_revenue = (
            db.query(func.sum(Deal.value))
            .filter(Deal.stage == DealStage.closed_won)
            .filter(Deal.closed_date >= three_months_ago.date())
            .scalar()
        )
        previous_revenue = (
            db.query(func.sum(Deal.value))
            .filter(Deal.stage == DealStage.closed_won)
            .filter(Deal.closed_date >= (three_months_ago - timedelta(days=90)).date())
            .filter(Deal.closed_date < three_months_ago.date())
            .scalar()
        )

        recent = float(recent_revenue or 0)
        previous = float(previous_revenue or 0)

        if previous > 0:
            change_pct = round(((recent - previous) / previous) * 100, 1)
            trend = "up" if change_pct > 0 else "down"
        else:
            change_pct = 0.0
            trend = "neutral"

        return [
            {
                "type": "revenue_trend",
                "title": "Revenue Trend (Last 90 Days)",
                "description": (
                    f"Revenue in the last 90 days: ${recent:,.2f} "
                    f"({'+' if change_pct >= 0 else ''}{change_pct}% vs prior period)."
                ),
                "value": {
                    "current_period": recent,
                    "previous_period": previous,
                    "change_percent": change_pct,
                },
                "trend": trend,
            }
        ]

    def _pipeline_health(self, db: Session) -> list[dict[str, Any]]:
        stage_counts = (
            db.query(Deal.stage, func.count(Deal.id).label("count"))
            .filter(Deal.stage.notin_([DealStage.closed_won, DealStage.closed_lost]))
            .group_by(Deal.stage)
            .all()
        )
        pipeline = {
            (r.stage.value if hasattr(r.stage, "value") else str(r.stage)): r.count
            for r in stage_counts
        }
        total_open = sum(pipeline.values())

        return [
            {
                "type": "pipeline_health",
                "title": "Pipeline Health",
                "description": f"{total_open} deals currently in the active pipeline.",
                "value": pipeline,
                "trend": "healthy" if total_open > 0 else "empty",
            }
        ]

    # ------------------------------------------------------------------
    # Conversion predictions
    # ------------------------------------------------------------------
    def get_conversion_predictions(self, db_session: Session) -> dict[str, Any]:
        """Predict conversion rates based on historical data.

        Returns
        -------
        dict with keys: by_source, by_stage, overall_rate
        """
        # --- By source ---
        by_source: dict[str, dict[str, Any]] = {}
        source_totals = (
            db_session.query(Lead.source, func.count(Lead.id).label("total"))
            .group_by(Lead.source)
            .all()
        )
        source_won = (
            db_session.query(Lead.source, func.count(Lead.id).label("won"))
            .filter(Lead.status == LeadStatus.won)
            .group_by(Lead.source)
            .all()
        )
        total_map: dict[str, int] = {
            (r.source.value if hasattr(r.source, "value") else str(r.source)): r.total
            for r in source_totals
        }
        won_map: dict[str, int] = {
            (r.source.value if hasattr(r.source, "value") else str(r.source)): r.won
            for r in source_won
        }

        for source, total in total_map.items():
            won = won_map.get(source, 0)
            rate = round((won / total) * 100, 1) if total > 0 else 0.0
            by_source[source] = {
                "total_leads": total,
                "converted": won,
                "conversion_rate": rate,
                "predicted_rate": rate,  # historical rate as predictor
            }

        # --- By stage ---
        by_stage: dict[str, dict[str, Any]] = {}
        stage_totals = (
            db_session.query(Deal.stage, func.count(Deal.id).label("total"))
            .group_by(Deal.stage)
            .all()
        )
        total_deals = sum(r.total for r in stage_totals) or 1
        won_deals = sum(
            r.total for r in stage_totals
            if (r.stage.value if hasattr(r.stage, "value") else str(r.stage)) == "closed_won"
        )

        for row in stage_totals:
            stage_name = row.stage.value if hasattr(row.stage, "value") else str(row.stage)
            by_stage[stage_name] = {
                "count": row.total,
                "percentage_of_pipeline": round((row.total / total_deals) * 100, 1),
            }

        overall_rate = round((won_deals / total_deals) * 100, 1) if total_deals > 0 else 0.0

        return {
            "by_source": by_source,
            "by_stage": by_stage,
            "overall_rate": overall_rate,
        }
