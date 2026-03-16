"""
Lead Scoring Module
-------------------
Machine-learning-inspired lead scoring engine that converts raw lead
attributes into a 0-100 numeric score and provides actionable
recommendations.
"""

from __future__ import annotations

from typing import Any


# ---------------------------------------------------------------------------
# Feature mapping constants
# ---------------------------------------------------------------------------
INDUSTRY_SCORES: dict[str, int] = {
    "technology": 5,
    "finance": 4,
    "healthcare": 4,
    "retail": 3,
    "other": 2,
}

SOURCE_SCORES: dict[str, int] = {
    "referral": 5,
    "linkedin": 4,
    "website": 3,
    "advertisement": 2,
    "cold_call": 1,
    "other": 1,
}

# Weights applied to each feature when computing the final score.
FEATURE_WEIGHTS: list[float] = [
    4.0,   # industry
    4.0,   # source
    3.0,   # company_size
    3.0,   # engagement_level
    3.0,   # has_email
    3.0,   # has_phone
]

# Maximum raw weighted sum (used to normalise to 0-100).
_MAX_RAW = (
    5 * FEATURE_WEIGHTS[0]
    + 5 * FEATURE_WEIGHTS[1]
    + 5 * FEATURE_WEIGHTS[2]
    + 5 * FEATURE_WEIGHTS[3]
    + 1 * FEATURE_WEIGHTS[4]
    + 1 * FEATURE_WEIGHTS[5]
)


class LeadScoringModel:
    """Rule-based lead scoring model."""

    # ------------------------------------------------------------------
    # Feature engineering
    # ------------------------------------------------------------------
    @staticmethod
    def _build_features(lead_data: dict[str, Any]) -> list[float]:
        """Convert lead attributes to a numeric feature vector.

        Feature order:
            [industry, source, company_size, engagement_level, has_email, has_phone]
        """
        industry = str(lead_data.get("industry") or "other").lower().strip()
        industry_score = INDUSTRY_SCORES.get(industry, INDUSTRY_SCORES["other"])

        source = str(lead_data.get("source") or "other").lower().strip()
        source_score = SOURCE_SCORES.get(source, SOURCE_SCORES["other"])

        # company_size may arrive as a string ("50") or int.
        raw_size = lead_data.get("company_size", 0)
        try:
            company_size = int(raw_size) if raw_size else 0
        except (ValueError, TypeError):
            company_size = 0
        # Normalise company_size to 0-5 scale (cap at 1000+).
        company_size_norm = min(company_size / 200.0, 5.0)

        raw_engagement = lead_data.get("engagement_level", 0)
        try:
            engagement = int(raw_engagement) if raw_engagement else 0
        except (ValueError, TypeError):
            engagement = 0
        # Normalise engagement (assumed 0-100) to 0-5 scale.
        engagement_norm = min(engagement / 20.0, 5.0)

        has_email = 1.0 if lead_data.get("email") else 0.0
        has_phone = 1.0 if lead_data.get("phone") else 0.0

        return [
            float(industry_score),
            float(source_score),
            company_size_norm,
            engagement_norm,
            has_email,
            has_phone,
        ]

    # ------------------------------------------------------------------
    # Scoring
    # ------------------------------------------------------------------
    def score_lead(self, lead_data: dict[str, Any]) -> dict[str, Any]:
        """Score a single lead and return a result dict.

        Returns
        -------
        dict with keys:
            score           – integer 0-100
            factors         – breakdown of each feature's contribution
            recommendation  – human-readable recommendation string
        """
        features = self._build_features(lead_data)

        weighted_sum = sum(f * w for f, w in zip(features, FEATURE_WEIGHTS))
        score = int(round((weighted_sum / _MAX_RAW) * 100))
        score = max(0, min(score, 100))

        factors = {
            "industry": features[0],
            "source": features[1],
            "company_size": round(features[2], 2),
            "engagement_level": round(features[3], 2),
            "has_email": features[4],
            "has_phone": features[5],
        }

        if score >= 80:
            recommendation = "Hot lead - prioritize immediate outreach"
        elif score >= 60:
            recommendation = "Warm lead - schedule follow-up within 48 hours"
        elif score >= 40:
            recommendation = "Nurture - add to drip campaign and monitor engagement"
        else:
            recommendation = "Low priority - keep in pipeline but focus resources elsewhere"

        return {
            "score": score,
            "factors": factors,
            "recommendation": recommendation,
        }

    # ------------------------------------------------------------------
    # Batch scoring
    # ------------------------------------------------------------------
    def batch_score(self, leads: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Score multiple leads and return a list of result dicts."""
        return [self.score_lead(lead) for lead in leads]
