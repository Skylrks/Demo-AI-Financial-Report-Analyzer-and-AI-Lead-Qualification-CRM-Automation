from __future__ import annotations

import csv
import io
import re
from dataclasses import dataclass
from typing import Any

from common.llm_client import LLMError, LLMSettings, OpenRouterClient


METRIC_ALIASES = {
    "revenue": "Revenue",
    "sales": "Revenue",
    "gross_profit": "Gross Profit",
    "gross profit": "Gross Profit",
    "operating_expenses": "Operating Expenses",
    "operating expenses": "Operating Expenses",
    "net_income": "Net Income",
    "net income": "Net Income",
    "cash": "Cash",
    "accounts_receivable": "Accounts Receivable",
    "accounts receivable": "Accounts Receivable",
    "current_assets": "Current Assets",
    "current assets": "Current Assets",
    "current_liabilities": "Current Liabilities",
    "current liabilities": "Current Liabilities",
    "inventory": "Inventory",
    "debt": "Debt",
    "equity": "Equity",
}


@dataclass
class FinancialAnalysisResult:
    source: str
    metrics: dict[str, dict[str, float]]
    kpis: list[dict[str, Any]]
    executive_summary: str
    insights: list[str]
    anomalies: list[str]
    recommendations: list[str]
    risk_flags: list[str]
    llm_error: str = ""

    def as_dict(self) -> dict[str, Any]:
        return {
            "source": self.source,
            "metrics": self.metrics,
            "kpis": self.kpis,
            "executive_summary": self.executive_summary,
            "insights": self.insights,
            "anomalies": self.anomalies,
            "recommendations": self.recommendations,
            "risk_flags": self.risk_flags,
            "llm_error": self.llm_error,
        }


def analyze_financial_report(
    report_text: str,
    settings: LLMSettings | None = None,
    *,
    prefer_llm: bool = False,
) -> FinancialAnalysisResult:
    metrics = extract_financial_metrics(report_text)
    offline = heuristic_financial_analysis(metrics, report_text)

    if not prefer_llm or settings is None or not settings.enabled:
        return offline

    client = OpenRouterClient(settings)
    system_prompt = (
        "You are a senior finance automation agent. Return strict JSON only. "
        "Do not invent numbers that are not present in the report. If evidence is weak, say so."
    )
    user_prompt = f"""
Analyze this financial report for an executive demo.

Return JSON with these keys:
- executive_summary: string
- insights: array of concise strings
- anomalies: array of concise strings
- recommendations: array of concise strings
- risk_flags: array of concise strings
- kpis: array of objects with label, value, status

Extracted numeric metrics:
{metrics}

Raw report:
{report_text[:12000]}
"""
    try:
        llm_data = client.complete_json(system_prompt, user_prompt)
    except (LLMError, ValueError, TypeError) as exc:
        offline.llm_error = str(exc)
        return offline

    return FinancialAnalysisResult(
        source="openrouter",
        metrics=metrics,
        kpis=_coerce_kpis(llm_data.get("kpis")) or offline.kpis,
        executive_summary=str(llm_data.get("executive_summary") or offline.executive_summary),
        insights=_coerce_str_list(llm_data.get("insights")) or offline.insights,
        anomalies=_coerce_str_list(llm_data.get("anomalies")) or offline.anomalies,
        recommendations=_coerce_str_list(llm_data.get("recommendations")) or offline.recommendations,
        risk_flags=_coerce_str_list(llm_data.get("risk_flags")) or offline.risk_flags,
    )


def extract_financial_metrics(report_text: str) -> dict[str, dict[str, float]]:
    metrics = _extract_csv_metric_block(report_text)
    if metrics:
        return metrics
    return _extract_loose_metric_lines(report_text)


def _extract_csv_metric_block(report_text: str) -> dict[str, dict[str, float]]:
    lines = [line.strip() for line in report_text.splitlines() if line.strip()]
    start_idx = None
    for idx, line in enumerate(lines):
        lowered = line.lower().replace(" ", "")
        if lowered.startswith("metric,") and "," in lowered:
            start_idx = idx
            break
    if start_idx is None:
        return {}

    block: list[str] = []
    for line in lines[start_idx:]:
        if line.startswith("#") or line.startswith("---"):
            break
        if "," not in line:
            break
        block.append(line)

    reader = csv.DictReader(io.StringIO("\n".join(block)))
    if not reader.fieldnames or "metric" not in [field.lower() for field in reader.fieldnames]:
        return {}

    metric_field = next(field for field in reader.fieldnames if field.lower() == "metric")
    year_fields = [field for field in reader.fieldnames if re.fullmatch(r"\d{4}", field.strip())]
    parsed: dict[str, dict[str, float]] = {}
    for row in reader:
        label = canonical_metric(row.get(metric_field, ""))
        if not label:
            continue
        parsed[label] = {}
        for year in year_fields:
            value = parse_number(row.get(year, ""))
            if value is not None:
                parsed[label][year] = value
    return {label: values for label, values in parsed.items() if values}


def _extract_loose_metric_lines(report_text: str) -> dict[str, dict[str, float]]:
    parsed: dict[str, dict[str, float]] = {}
    for raw_line in report_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        for alias, label in METRIC_ALIASES.items():
            if alias not in line.lower():
                continue
            year_values = re.findall(r"(20\d{2})\D{0,12}(-?\$?[\d,.]+)", line)
            for year, value_text in year_values:
                value = parse_number(value_text)
                if value is not None:
                    parsed.setdefault(label, {})[year] = value
    return parsed


def heuristic_financial_analysis(
    metrics: dict[str, dict[str, float]],
    report_text: str,
) -> FinancialAnalysisResult:
    years = sorted({year for values in metrics.values() for year in values})
    current_year = years[-1] if years else ""
    previous_year = years[-2] if len(years) >= 2 else ""
    insights: list[str] = []
    anomalies: list[str] = []
    recommendations: list[str] = []
    risk_flags: list[str] = []
    kpis: list[dict[str, Any]] = []

    revenue_growth = pct_change(metrics, "Revenue", previous_year, current_year)
    net_margin = ratio(metrics, "Net Income", "Revenue", current_year)
    gross_margin = ratio(metrics, "Gross Profit", "Revenue", current_year)
    current_ratio = ratio(metrics, "Current Assets", "Current Liabilities", current_year)
    debt_to_equity = ratio(metrics, "Debt", "Equity", current_year)
    ar_growth = pct_change(metrics, "Accounts Receivable", previous_year, current_year)

    if revenue_growth is not None:
        insights.append(f"Revenue changed {revenue_growth:+.1f}% from {previous_year} to {current_year}.")
        kpis.append({"label": "Revenue growth", "value": f"{revenue_growth:+.1f}%", "status": _status_growth(revenue_growth)})
    if gross_margin is not None:
        insights.append(f"Gross margin is {gross_margin:.1%} in {current_year}.")
        kpis.append({"label": "Gross margin", "value": f"{gross_margin:.1%}", "status": "healthy" if gross_margin >= 0.35 else "watch"})
    if net_margin is not None:
        insights.append(f"Net margin is {net_margin:.1%} in {current_year}.")
        kpis.append({"label": "Net margin", "value": f"{net_margin:.1%}", "status": "healthy" if net_margin >= 0.10 else "watch"})
    if current_ratio is not None:
        kpis.append({"label": "Current ratio", "value": f"{current_ratio:.2f}x", "status": "healthy" if current_ratio >= 1.5 else "risk"})
        if current_ratio < 1.2:
            risk_flags.append("Liquidity pressure: current ratio is below 1.2x.")
    if debt_to_equity is not None:
        kpis.append({"label": "Debt to equity", "value": f"{debt_to_equity:.2f}x", "status": "watch" if debt_to_equity > 1.0 else "healthy"})
        if debt_to_equity > 1.5:
            risk_flags.append("Leverage risk: debt to equity is above 1.5x.")

    if ar_growth is not None and revenue_growth is not None and ar_growth > revenue_growth + 15:
        anomalies.append(
            f"Accounts receivable grew {ar_growth:.1f}%, materially faster than revenue growth of {revenue_growth:.1f}%."
        )
        recommendations.append("Review collection aging and tighten payment terms for large outstanding invoices.")

    opex_growth = pct_change(metrics, "Operating Expenses", previous_year, current_year)
    if opex_growth is not None and revenue_growth is not None and opex_growth > revenue_growth + 10:
        anomalies.append(
            f"Operating expenses grew {opex_growth:.1f}%, outpacing revenue growth by more than 10 percentage points."
        )
        recommendations.append("Run a vendor and headcount cost review before approving the next quarterly budget.")

    if net_margin is not None and net_margin < 0.08:
        risk_flags.append("Profitability risk: net margin is below 8%.")
        recommendations.append("Prioritize margin recovery through pricing, procurement, or operating expense controls.")

    if not insights:
        insights.append("The report text was loaded, but no structured financial table was detected.")
        recommendations.append("Use the sample report format or upload a text/PDF with revenue, profit, cash, debt, and working-capital lines.")

    if not anomalies:
        anomalies.append("No major anomaly was detected by the offline rule engine.")
    if not recommendations:
        recommendations.append("Continue monitoring revenue growth, margin trend, liquidity, and receivables aging monthly.")
    if not risk_flags:
        risk_flags.append("No high-priority risk flag was detected by the offline rule engine.")

    summary = build_summary(metrics, current_year, revenue_growth, net_margin, report_text)
    return FinancialAnalysisResult(
        source="offline_rules",
        metrics=metrics,
        kpis=kpis,
        executive_summary=summary,
        insights=insights,
        anomalies=anomalies,
        recommendations=recommendations,
        risk_flags=risk_flags,
    )


def build_summary(
    metrics: dict[str, dict[str, float]],
    current_year: str,
    revenue_growth: float | None,
    net_margin: float | None,
    report_text: str,
) -> str:
    company_match = re.search(r"company\s*:\s*(.+)", report_text, re.IGNORECASE)
    company = company_match.group(1).strip() if company_match else "The company"
    parts = [f"{company} shows a readable financial profile"]
    if current_year:
        parts.append(f"for {current_year}")
    if revenue_growth is not None:
        parts.append(f"with revenue growth of {revenue_growth:+.1f}%")
    if net_margin is not None:
        parts.append(f"and net margin of {net_margin:.1%}")
    return " ".join(parts) + "."


def canonical_metric(value: str) -> str:
    normalized = value.strip().lower().replace("-", " ").replace("_", " ")
    normalized = re.sub(r"\s+", " ", normalized)
    return METRIC_ALIASES.get(normalized, value.strip().title())


def parse_number(value: str | float | int | None) -> float | None:
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    cleaned = value.replace("$", "").replace(",", "").replace("%", "").strip()
    if not cleaned:
        return None
    try:
        return float(cleaned)
    except ValueError:
        return None


def pct_change(metrics: dict[str, dict[str, float]], label: str, prev: str, curr: str) -> float | None:
    if not prev or not curr:
        return None
    old = metrics.get(label, {}).get(prev)
    new = metrics.get(label, {}).get(curr)
    if old in (None, 0) or new is None:
        return None
    return ((new - old) / abs(old)) * 100


def ratio(metrics: dict[str, dict[str, float]], numerator: str, denominator: str, year: str) -> float | None:
    if not year:
        return None
    top = metrics.get(numerator, {}).get(year)
    bottom = metrics.get(denominator, {}).get(year)
    if top is None or bottom in (None, 0):
        return None
    return top / bottom


def metrics_to_rows(metrics: dict[str, dict[str, float]]) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for label, values in metrics.items():
        row: dict[str, Any] = {"Metric": label}
        row.update(values)
        rows.append(row)
    return rows


def _status_growth(value: float) -> str:
    if value >= 15:
        return "healthy"
    if value >= 0:
        return "watch"
    return "risk"


def _coerce_str_list(value: Any) -> list[str]:
    if isinstance(value, list):
        return [str(item) for item in value if str(item).strip()]
    if isinstance(value, str) and value.strip():
        return [value.strip()]
    return []


def _coerce_kpis(value: Any) -> list[dict[str, Any]]:
    if not isinstance(value, list):
        return []
    result: list[dict[str, Any]] = []
    for item in value:
        if isinstance(item, dict):
            result.append(
                {
                    "label": str(item.get("label", "KPI")),
                    "value": str(item.get("value", "")),
                    "status": str(item.get("status", "watch")),
                }
            )
    return result

