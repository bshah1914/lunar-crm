"""
Sales Assistant Module
----------------------
Provides AI-powered (OpenAI) or rule-based sales analysis and follow-up
recommendations for the CRM.
"""

from __future__ import annotations

import logging
from datetime import datetime, timedelta
from typing import Any, Optional

from app.ai.lead_scoring import LeadScoringModel
from app.config import settings

logger = logging.getLogger(__name__)

_lead_scorer = LeadScoringModel()


class SalesAssistant:
    """AI sales assistant with OpenAI integration and rule-based fallback."""

    def __init__(self) -> None:
        self._openai_client: Optional[Any] = None

        if settings.OPENAI_API_KEY:
            try:
                import openai

                self._openai_client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
                logger.info("SalesAssistant initialised with OpenAI backend.")
            except Exception as exc:
                logger.warning("Failed to initialise OpenAI client: %s", exc)

    # ------------------------------------------------------------------
    # Lead analysis
    # ------------------------------------------------------------------
    def analyze_lead(
        self,
        lead_data: dict[str, Any],
        activities: list[dict[str, Any]],
    ) -> dict[str, Any]:
        """Return analysis for a single lead.

        Returns
        -------
        dict with keys: suggestions, priority, next_action
        """
        if self._openai_client:
            return self._analyze_with_openai(lead_data, activities)
        return self._analyze_rule_based(lead_data, activities)

    # ------------------------------------------------------------------
    # OpenAI path
    # ------------------------------------------------------------------
    def _analyze_with_openai(
        self,
        lead_data: dict[str, Any],
        activities: list[dict[str, Any]],
    ) -> dict[str, Any]:
        prompt = (
            "You are a senior sales analyst for a CRM system. "
            "Analyze the following lead and their recent activities, then provide:\n"
            "1. A list of actionable suggestions (max 5)\n"
            "2. A priority level (high / medium / low)\n"
            "3. A recommended next action\n\n"
            f"Lead data: {lead_data}\n\n"
            f"Recent activities: {activities}\n\n"
            "Respond as JSON with keys: suggestions (list[str]), priority (str), next_action (str)."
        )
        try:
            response = self._openai_client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.4,
                max_tokens=600,
            )
            import json

            content = response.choices[0].message.content.strip()
            # Try to parse JSON from the response
            if content.startswith("```"):
                content = content.split("```")[1]
                if content.startswith("json"):
                    content = content[4:]
            result = json.loads(content)
            return {
                "suggestions": result.get("suggestions", []),
                "priority": result.get("priority", "medium"),
                "next_action": result.get("next_action", "Follow up with the lead"),
            }
        except Exception as exc:
            logger.warning("OpenAI analysis failed, falling back to rules: %s", exc)
            return self._analyze_rule_based(lead_data, activities)

    # ------------------------------------------------------------------
    # Rule-based fallback
    # ------------------------------------------------------------------
    def _analyze_rule_based(
        self,
        lead_data: dict[str, Any],
        activities: list[dict[str, Any]],
    ) -> dict[str, Any]:
        suggestions: list[str] = []
        priority = "medium"
        next_action = "Schedule a follow-up call"

        # --- Days since last contact ---
        last_contact_date: Optional[datetime] = None
        for act in activities:
            act_date = act.get("created_at")
            if isinstance(act_date, str):
                try:
                    act_date = datetime.fromisoformat(act_date)
                except ValueError:
                    continue
            if isinstance(act_date, datetime):
                if last_contact_date is None or act_date > last_contact_date:
                    last_contact_date = act_date

        if last_contact_date:
            days_since = (datetime.utcnow() - last_contact_date).days
            if days_since > 14:
                suggestions.append(
                    f"No contact in {days_since} days - re-engage immediately"
                )
                priority = "high"
                next_action = "Send a re-engagement email or call"
            elif days_since > 7:
                suggestions.append(
                    f"Last contact was {days_since} days ago - follow up soon"
                )
        else:
            suggestions.append("No activity recorded - initiate first contact")
            next_action = "Send an introductory email"

        # --- Lead score insight ---
        score_result = _lead_scorer.score_lead(lead_data)
        score = score_result["score"]
        if score >= 80:
            suggestions.append("High lead score - prioritize this lead")
            priority = "high"
        elif score >= 60:
            suggestions.append("Good lead score - maintain regular contact")
        elif score < 40:
            suggestions.append("Low lead score - consider nurture campaign")
            if priority != "high":
                priority = "low"

        # --- Status-based suggestions ---
        status = str(lead_data.get("status", "new")).lower()
        if status == "new":
            suggestions.append("Lead is new - qualify through discovery call")
        elif status == "contacted":
            suggestions.append("Lead has been contacted - aim to qualify")
        elif status == "qualified":
            suggestions.append("Lead is qualified - prepare proposal")
            next_action = "Draft and send a proposal"
        elif status == "proposal_sent":
            suggestions.append("Proposal sent - follow up to negotiate terms")
            next_action = "Follow up on the proposal"

        # --- Missing information ---
        if not lead_data.get("email"):
            suggestions.append("Missing email - obtain contact email address")
        if not lead_data.get("phone"):
            suggestions.append("Missing phone number - obtain direct phone")

        return {
            "suggestions": suggestions[:5],
            "priority": priority,
            "next_action": next_action,
        }

    # ------------------------------------------------------------------
    # Follow-up recommendations
    # ------------------------------------------------------------------
    def get_follow_up_recommendations(
        self,
        leads: list[dict[str, Any]],
    ) -> list[dict[str, Any]]:
        """Identify leads that need follow-up and return recommendations.

        Each lead dict should include a ``last_activity_date`` key
        (datetime or ISO string) for staleness detection.
        """
        recommendations: list[dict[str, Any]] = []
        now = datetime.utcnow()

        for lead in leads:
            last_activity = lead.get("last_activity_date")
            if isinstance(last_activity, str):
                try:
                    last_activity = datetime.fromisoformat(last_activity)
                except ValueError:
                    last_activity = None

            days_stale: Optional[int] = None
            if isinstance(last_activity, datetime):
                days_stale = (now - last_activity).days
            else:
                # No activity at all counts as very stale.
                days_stale = 999

            if days_stale is not None and days_stale > 7:
                urgency = "high" if days_stale > 14 else "medium"
                recommendations.append(
                    {
                        "lead_id": lead.get("id"),
                        "lead_name": lead.get("name", "Unknown"),
                        "days_since_contact": days_stale if days_stale < 999 else None,
                        "urgency": urgency,
                        "recommendation": (
                            f"Re-engage immediately - no contact in {days_stale} days"
                            if days_stale < 999
                            else "No activity recorded - initiate first contact"
                        ),
                    }
                )

        # Sort by urgency (high first) then by staleness.
        urgency_order = {"high": 0, "medium": 1, "low": 2}
        recommendations.sort(
            key=lambda r: (
                urgency_order.get(r["urgency"], 2),
                -(r["days_since_contact"] or 0),
            )
        )
        return recommendations
