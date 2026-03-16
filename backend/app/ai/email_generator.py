"""
Email Generator Module
----------------------
Generates personalised sales emails using OpenAI or Jinja2 template
fallback.
"""

from __future__ import annotations

import logging
from typing import Any, Optional

from app.config import settings

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Fallback templates keyed by tone
# ---------------------------------------------------------------------------
TEMPLATES: dict[str, dict[str, str]] = {
    "professional": {
        "subject": "Exploring a Partnership with {{ company }}",
        "body": (
            "Dear {{ lead_name }},\n\n"
            "I hope this message finds you well. My name is [Your Name], and I "
            "am reaching out from [Your Company] to discuss how our "
            "{{ product }} solution can help {{ company }} achieve its goals.\n\n"
            "We have been working with industry leaders to deliver measurable "
            "results, and I believe there is a strong alignment between our "
            "capabilities and your needs.\n\n"
            "Would you be available for a brief call this week to explore this "
            "further?\n\n"
            "Best regards,\n[Your Name]"
        ),
    },
    "friendly": {
        "subject": "Quick Idea for {{ company }} \U0001f44b",
        "body": (
            "Hi {{ lead_name }},\n\n"
            "I came across {{ company }} and was really impressed by what you "
            "are building. I wanted to share how our {{ product }} could make "
            "your life a little easier.\n\n"
            "Would love to chat for 15 minutes - no pressure, just a quick "
            "conversation to see if there is a fit.\n\n"
            "Looking forward to hearing from you!\n\n"
            "Cheers,\n[Your Name]"
        ),
    },
    "formal": {
        "subject": "Business Proposal: {{ product }} for {{ company }}",
        "body": (
            "Dear {{ lead_name }},\n\n"
            "I am writing to formally introduce our {{ product }} offering, "
            "which has been specifically designed to address the challenges "
            "faced by organisations such as {{ company }}.\n\n"
            "Our solution has demonstrated significant ROI for clients across "
            "multiple industries, and I would welcome the opportunity to "
            "present a tailored proposal.\n\n"
            "Please let me know a convenient time for a meeting at your "
            "earliest convenience.\n\n"
            "Yours sincerely,\n[Your Name]"
        ),
    },
    "follow_up": {
        "subject": "Following Up: {{ product }} for {{ company }}",
        "body": (
            "Hi {{ lead_name }},\n\n"
            "I wanted to follow up on my previous message regarding our "
            "{{ product }} solution. I understand you are busy, but I truly "
            "believe this could be valuable for {{ company }}.\n\n"
            "If now is not the right time, I completely understand. Just let "
            "me know if there is a better time to connect.\n\n"
            "Thank you for your time,\n[Your Name]"
        ),
    },
    "cold_outreach": {
        "subject": "{{ lead_name }}, a Quick Question About {{ company }}",
        "body": (
            "Hi {{ lead_name }},\n\n"
            "I noticed {{ company }} is doing some exciting work, and I had a "
            "quick question: have you explored using {{ product }} to "
            "streamline your operations?\n\n"
            "We have helped similar companies reduce costs by up to 30%%, and "
            "I would love to see if we can do the same for you.\n\n"
            "Would a 10-minute call work for you this week?\n\n"
            "Best,\n[Your Name]"
        ),
    },
}


def _render_template(template: str, context: dict[str, str]) -> str:
    """Simple Jinja2-style rendering using Python string replacement."""
    result = template
    for key, value in context.items():
        result = result.replace("{{ " + key + " }}", value)
    return result


class EmailGenerator:
    """Generate personalised sales emails with OpenAI or template fallback."""

    def __init__(self) -> None:
        self._openai_client: Optional[Any] = None

        if settings.OPENAI_API_KEY:
            try:
                import openai

                self._openai_client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
                logger.info("EmailGenerator initialised with OpenAI backend.")
            except Exception as exc:
                logger.warning("Failed to initialise OpenAI client: %s", exc)

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    def generate_email(
        self,
        lead_name: str,
        company: str,
        product: str,
        tone: str = "professional",
    ) -> dict[str, str]:
        """Generate a personalised email.

        Returns
        -------
        dict with keys ``subject`` and ``body``.
        """
        if self._openai_client:
            return self._generate_with_openai(lead_name, company, product, tone)
        return self._generate_from_template(lead_name, company, product, tone)

    # ------------------------------------------------------------------
    # OpenAI path
    # ------------------------------------------------------------------
    def _generate_with_openai(
        self,
        lead_name: str,
        company: str,
        product: str,
        tone: str,
    ) -> dict[str, str]:
        prompt = (
            f"Write a {tone} sales email to {lead_name} at {company} about "
            f"our product: {product}.\n\n"
            "Return JSON with keys: subject (str), body (str). "
            "Do not include markdown formatting."
        )
        try:
            response = self._openai_client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                max_tokens=800,
            )
            import json

            content = response.choices[0].message.content.strip()
            if content.startswith("```"):
                content = content.split("```")[1]
                if content.startswith("json"):
                    content = content[4:]
            result = json.loads(content)
            return {
                "subject": result.get("subject", f"Introduction: {product}"),
                "body": result.get("body", ""),
            }
        except Exception as exc:
            logger.warning("OpenAI email generation failed, using template: %s", exc)
            return self._generate_from_template(lead_name, company, product, tone)

    # ------------------------------------------------------------------
    # Template fallback
    # ------------------------------------------------------------------
    def _generate_from_template(
        self,
        lead_name: str,
        company: str,
        product: str,
        tone: str,
    ) -> dict[str, str]:
        template = TEMPLATES.get(tone, TEMPLATES["professional"])
        context = {
            "lead_name": lead_name,
            "company": company,
            "product": product,
        }
        return {
            "subject": _render_template(template["subject"], context),
            "body": _render_template(template["body"], context),
        }
