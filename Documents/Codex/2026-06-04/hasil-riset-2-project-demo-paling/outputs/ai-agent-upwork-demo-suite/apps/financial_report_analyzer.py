from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd
import plotly.express as px
import streamlit as st

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from common.financial_agents import analyze_financial_report, metrics_to_rows
from common.llm_client import LLMSettings
from common.pdf_utils import PdfParserUnavailable, extract_text_from_upload, read_text_file


SAMPLE_PATH = ROOT / "samples" / "sample_financial_report.txt"


st.set_page_config(
    page_title="AI Financial Report Analyzer",
    page_icon="",
    layout="wide",
)

st.markdown(
    """
    <style>
    .block-container { padding-top: 3rem; padding-bottom: 2rem; }
    .app-header {
        border-bottom: 1px solid #e5e7eb;
        margin-bottom: 1rem;
        padding-bottom: .75rem;
    }
    .app-title { font-size: 1.55rem; font-weight: 750; color: #111827; }
    .app-subtitle { color: #4b5563; font-size: .95rem; margin-top: .15rem; }
    .status-pill {
        display: inline-block;
        border: 1px solid #d1d5db;
        padding: .18rem .5rem;
        border-radius: 999px;
        font-size: .78rem;
        color: #374151;
        background: #f9fafb;
        margin-right: .3rem;
    }
    .note-box {
        border: 1px solid #e5e7eb;
        background: #f9fafb;
        padding: .75rem .85rem;
        border-radius: 8px;
        color: #374151;
        font-size: .92rem;
    }
    div[data-testid="stMetric"] {
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: .65rem .75rem;
        background: #ffffff;
    }
    </style>
    """,
    unsafe_allow_html=True,
)


def sidebar_settings() -> tuple[LLMSettings, bool]:
    defaults = LLMSettings.from_env()
    with st.sidebar:
        st.header("Model")
        api_key = st.text_input(
            "OpenRouter API key",
            type="password",
            value=defaults.api_key,
            placeholder="sk-or-v1-...",
        )
        model = st.text_input("Model", value=defaults.model)
        use_ai = st.toggle("Use OpenRouter when key is available", value=bool(api_key))
        st.divider()
        st.caption("Without an API key, the app uses a deterministic offline rule engine.")
    settings = LLMSettings(api_key=api_key, model=model.strip() or "openrouter/auto", site_url="http://localhost:8501")
    return settings, use_ai


def get_report_text() -> str:
    uploaded = st.file_uploader("Upload financial report", type=["pdf", "txt", "md", "csv"])
    sample_text = read_text_file(SAMPLE_PATH) if SAMPLE_PATH.exists() else ""

    if uploaded is None:
        st.markdown('<div class="note-box">Using the included sample report. Upload a report to replace it.</div>', unsafe_allow_html=True)
        return sample_text

    try:
        return extract_text_from_upload(uploaded)
    except PdfParserUnavailable as exc:
        st.warning(str(exc))
        return sample_text
    except Exception as exc:
        st.error(f"Could not read file: {exc}")
        return sample_text


def render_list(title: str, items: list[str]) -> None:
    st.subheader(title)
    for item in items:
        st.markdown(f"- {item}")


def render_metric_table(metrics: dict[str, dict[str, float]]) -> pd.DataFrame:
    rows = metrics_to_rows(metrics)
    if not rows:
        st.info("No structured metrics detected yet.")
        return pd.DataFrame()
    df = pd.DataFrame(rows)
    year_cols = [col for col in df.columns if str(col).isdigit()]
    for col in year_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce")
    st.dataframe(df, width="stretch", hide_index=True)
    return df


def render_charts(df: pd.DataFrame) -> None:
    if df.empty:
        return
    year_cols = [col for col in df.columns if str(col).isdigit()]
    if not year_cols:
        return
    long_df = df.melt(id_vars=["Metric"], value_vars=year_cols, var_name="Year", value_name="Value")
    focus = long_df[long_df["Metric"].isin(["Revenue", "Gross Profit", "Operating Expenses", "Net Income"])]
    if not focus.empty:
        fig = px.bar(
            focus,
            x="Metric",
            y="Value",
            color="Year",
            barmode="group",
            title="Financial Statement Snapshot",
        )
        fig.update_layout(height=380, margin=dict(l=10, r=10, t=20, b=10))
        st.plotly_chart(fig, width="stretch")


def main() -> None:
    settings, use_ai = sidebar_settings()
    st.markdown(
        """
        <div class="app-header">
          <div class="app-title">AI Financial Report Analyzer Agent</div>
          <div class="app-subtitle">Upload a report, extract financial signals, detect anomalies, and generate executive actions.</div>
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.markdown(
        '<span class="status-pill">Input: PDF/TXT/CSV</span>'
        '<span class="status-pill">Mode: OpenRouter or offline rules</span>'
        '<span class="status-pill">Output: Insight, anomaly, recommendation</span>',
        unsafe_allow_html=True,
    )

    report_text = get_report_text()
    run = st.button("Analyze report", type="primary", width="content")
    if not run and "financial_result" not in st.session_state:
        run = True

    if run:
        with st.spinner("Running report analysis agent..."):
            st.session_state.financial_result = analyze_financial_report(
                report_text,
                settings,
                prefer_llm=use_ai,
            ).as_dict()
            st.session_state.report_text = report_text

    result = st.session_state.get("financial_result")
    if not result:
        return

    source_label = "OpenRouter" if result["source"] == "openrouter" else "Offline rules"
    if result.get("llm_error"):
        st.warning(f"OpenRouter was unavailable, so the offline engine was used. Detail: {result['llm_error']}")

    st.caption(f"Analysis source: {source_label}")
    st.markdown(f"### Executive Summary\n{result['executive_summary']}")

    kpis = result.get("kpis", [])
    if kpis:
        cols = st.columns(min(4, len(kpis)))
        for idx, item in enumerate(kpis[:4]):
            with cols[idx % len(cols)]:
                st.metric(item.get("label", "KPI"), item.get("value", ""), item.get("status", ""))

    left, right = st.columns([1.15, 1], gap="large")
    with left:
        st.subheader("Extracted Metrics")
        df = render_metric_table(result.get("metrics", {}))
        render_charts(df)
    with right:
        render_list("Insights", result.get("insights", []))
        render_list("Anomalies", result.get("anomalies", []))
        render_list("Recommendations", result.get("recommendations", []))
        render_list("Risk Flags", result.get("risk_flags", []))

    with st.expander("Raw report text"):
        st.text_area("Report text", st.session_state.get("report_text", report_text), height=260)


if __name__ == "__main__":
    main()
