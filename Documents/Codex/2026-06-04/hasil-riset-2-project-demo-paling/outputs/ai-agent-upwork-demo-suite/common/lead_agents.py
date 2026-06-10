from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

from common.llm_client import LLMError, LLMSettings, OpenRouterClient


@dataclass
class LeadQualificationResult:
    source: str
    score: int
    grade: str
    stage: str
    reasons: list[str]
    next_action: str
    crm_update: dict[str, Any]
    follow_up_email: str
    llm_error: str = ""

    def as_dict(self) -> dict[str, Any]:
        return {
            "source": self.source,
            "score": self.score,
            "grade": self.grade,
            "stage": self.stage,
            "reasons": self.reasons,
            "next_action": self.next_action,
            "crm_update": self.crm_update,
            "follow_up_email": self.follow_up_email,
            "llm_error": self.llm_error,
        }


def qualify_lead(
    lead: dict[str, Any],
    settings: LLMSettings | None = None,
    *,
    prefer_llm: bool = False,
) -> LeadQualificationResult:
    offline = heuristic_qualify_lead(lead)
    if not prefer_llm or settings is None or not settings.enabled:
        return offline

    client = OpenRouterClient(settings)
    system_prompt = (
        "You are a B2B lead qualification and CRM automation agent. Return strict JSON only. "
        "Classify leads as HOT, WARM, or COLD using the evidence provided."
    )
    user_prompt = f"""
Qualify this lead for an AI automation freelancer.

Return JSON with:
- score: integer 0-100
- grade: HOT/WARM/COLD
- stage: CRM pipeline stage
- reasons: array of concise strings
- next_action: string
- crm_update: object
- follow_up_email: short email body

Lead:
{lead}
"""
    try:
        data = client.complete_json(system_prompt, user_prompt)
    except (LLMError, ValueError, TypeError) as exc:
        offline.llm_error = str(exc)
        return offline

    score = _clamp_int(data.get("score"), offline.score)
    grade = str(data.get("grade") or grade_from_score(score)).upper()
    if grade not in {"HOT", "WARM", "COLD"}:
        grade = grade_from_score(score)
    return LeadQualificationResult(
        source="openrouter",
        score=score,
        grade=grade,
        stage=str(data.get("stage") or stage_from_grade(grade)),
        reasons=_coerce_str_list(data.get("reasons")) or offline.reasons,
        next_action=str(data.get("next_action") or offline.next_action),
        crm_update=data.get("crm_update") if isinstance(data.get("crm_update"), dict) else offline.crm_update,
        follow_up_email=str(data.get("follow_up_email") or offline.follow_up_email),
    )


def heuristic_qualify_lead(lead: dict[str, Any]) -> LeadQualificationResult:
    normalized = {str(key).lower(): value for key, value in lead.items()}
    notes = " ".join(str(value) for value in normalized.values()).lower()
    score = 0
    reasons: list[str] = []

    budget = money_value(normalized.get("budget"))
    if budget >= 5000:
        score += 25
        reasons.append("Budget looks strong for a paid automation engagement.")
    elif budget >= 1500:
        score += 15
        reasons.append("Budget is workable for an MVP or discovery package.")
    else:
        score += 5
        reasons.append("Budget signal is low or unclear.")

    urgency = str(normalized.get("urgency", "")).lower()
    timeline = str(normalized.get("timeline", "")).lower()
    if any(word in urgency + " " + timeline for word in ["urgent", "asap", "this week", "7 days", "immediate"]):
        score += 20
        reasons.append("Urgency is high, which increases close probability.")
    elif any(word in urgency + " " + timeline for word in ["month", "30", "soon", "quarter"]):
        score += 12
        reasons.append("Timeline is active but not immediate.")
    else:
        score += 4
        reasons.append("Timeline is not clearly committed.")

    role = str(normalized.get("role", "")).lower()
    if any(word in role for word in ["founder", "ceo", "owner", "director", "head", "vp", "manager"]):
        score += 18
        reasons.append("Contact appears to have decision-making authority.")
    else:
        score += 6
        reasons.append("Decision-maker authority needs confirmation.")

    if any(word in notes for word in ["crm", "airtable", "notion", "hubspot", "salesforce", "lead", "follow-up", "follow up"]):
        score += 15
        reasons.append("Use case matches lead qualification and CRM automation.")
    if any(word in notes for word in ["manual", "spreadsheet", "slow", "miss", "duplicate", "messy", "no response"]):
        score += 12
        reasons.append("Pain point is specific enough to anchor the proposal.")
    if any(word in notes for word in ["just curious", "student", "free", "no budget", "later"]):
        score -= 20
        reasons.append("Intent signal is weak or non-commercial.")

    company_size = str(normalized.get("company_size", normalized.get("company size", ""))).lower()
    if any(word in company_size for word in ["11-50", "51-200", "200", "team"]):
        score += 10
        reasons.append("Company size suggests there may be repeatable workflow volume.")

    score = max(0, min(100, score))
    grade = grade_from_score(score)
    stage = stage_from_grade(grade)
    next_action = next_action_from_grade(grade)
    crm_update = {
        "lead_name": normalized.get("name", "Unknown lead"),
        "company": normalized.get("company", "Unknown company"),
        "grade": grade,
        "score": score,
        "stage": stage,
        "owner": "AI Automation Freelancer",
        "next_action": next_action,
    }
    return LeadQualificationResult(
        source="offline_rules",
        score=score,
        grade=grade,
        stage=stage,
        reasons=reasons,
        next_action=next_action,
        crm_update=crm_update,
        follow_up_email=build_follow_up_email(lead, grade, next_action),
    )


def build_follow_up_email(lead: dict[str, Any], grade: str, next_action: str) -> str:
    name = str(lead.get("name") or "there").split()[0]
    company = str(lead.get("company") or "your team")
    pain = str(lead.get("pain_points") or lead.get("pain") or "manual lead follow-up")
    if grade == "HOT":
        opener = "I can map the workflow and show a small automation prototype quickly."
    elif grade == "WARM":
        opener = "I can help clarify the workflow and estimate the fastest MVP path."
    else:
        opener = "I can share a lightweight checklist to help you decide when automation is worth it."

    return (
        f"Hi {name},\n\n"
        f"Thanks for sharing the context about {company}. Based on the pain point around {pain}, "
        f"{opener}\n\n"
        f"Recommended next step: {next_action}\n\n"
        "Best,\nAI Automation Specialist"
    )


def grade_from_score(score: int) -> str:
    if score >= 75:
        return "HOT"
    if score >= 50:
        return "WARM"
    return "COLD"


def stage_from_grade(grade: str) -> str:
    return {"HOT": "Book discovery call", "WARM": "Nurture with use-case brief", "COLD": "Archive or low-touch follow-up"}[grade]


def next_action_from_grade(grade: str) -> str:
    return {
        "HOT": "Send calendar link and ask for CRM access/sample lead data.",
        "WARM": "Send a 3-question qualification reply and one relevant demo clip.",
        "COLD": "Send a short educational reply and revisit later only if budget/timeline changes.",
    }[grade]


def money_value(value: Any) -> float:
    if value is None:
        return 0.0
    if isinstance(value, (int, float)):
        return float(value)
    text = str(value).lower().replace(",", "")
    match = re.search(r"(\d+(?:\.\d+)?)\s*k", text)
    if match:
        return float(match.group(1)) * 1000
    match = re.search(r"\d+(?:\.\d+)?", text)
    if not match:
        return 0.0
    return float(match.group(0))


def _clamp_int(value: Any, fallback: int) -> int:
    try:
        return max(0, min(100, int(value)))
    except (TypeError, ValueError):
        return fallback


def _coerce_str_list(value: Any) -> list[str]:
    if isinstance(value, list):
        return [str(item) for item in value if str(item).strip()]
    if isinstance(value, str) and value.strip():
        return [value.strip()]
    return []

