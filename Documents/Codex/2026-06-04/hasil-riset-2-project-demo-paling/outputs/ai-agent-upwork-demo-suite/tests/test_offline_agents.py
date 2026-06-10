from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from common.financial_agents import analyze_financial_report
from common.lead_agents import qualify_lead


def test_financial_sample() -> None:
    text = (ROOT / "samples" / "sample_financial_report.txt").read_text(encoding="utf-8")
    result = analyze_financial_report(text)
    assert result.source == "offline_rules"
    assert "Revenue" in result.metrics
    assert result.kpis
    assert result.anomalies


def test_hot_lead() -> None:
    lead = {
        "name": "Maya Chen",
        "company": "Atlas Growth Studio",
        "role": "Founder",
        "budget": "$6,000",
        "urgency": "Urgent",
        "timeline": "Need MVP this week",
        "company_size": "11-50",
        "pain_points": "Manual spreadsheet CRM follow-up is slow and messy.",
    }
    result = qualify_lead(lead)
    assert result.grade == "HOT"
    assert result.score >= 75
    assert "crm_update" in result.as_dict()


if __name__ == "__main__":
    test_financial_sample()
    test_hot_lead()
    print("Offline agent tests passed.")

