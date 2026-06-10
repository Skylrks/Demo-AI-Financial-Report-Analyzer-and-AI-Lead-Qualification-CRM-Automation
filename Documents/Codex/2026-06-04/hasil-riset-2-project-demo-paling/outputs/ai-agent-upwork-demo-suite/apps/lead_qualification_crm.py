from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd
import plotly.express as px
import streamlit as st

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from common.lead_agents import qualify_lead
from common.llm_client import LLMSettings


SAMPLE_LEADS_PATH = ROOT / "samples" / "sample_leads.csv"


st.set_page_config(
    page_title="AI Lead Qualification CRM Agent",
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
        st.caption("Offline mode uses a deterministic scorecard and mock CRM update.")
    settings = LLMSettings(api_key=api_key, model=model.strip() or "openrouter/auto", site_url="http://localhost:8502")
    return settings, use_ai


def init_crm() -> None:
    if "crm_rows" not in st.session_state:
        st.session_state.crm_rows = []


def lead_form() -> dict[str, str]:
    left, right = st.columns(2)
    with left:
        name = st.text_input("Name", value="Maya Chen")
        company = st.text_input("Company", value="Atlas Growth Studio")
        email = st.text_input("Email", value="maya@atlasgrowth.example")
        role = st.text_input("Role", value="Founder")
        industry = st.text_input("Industry", value="B2B marketing agency")
    with right:
        company_size = st.selectbox("Company size", ["1-10", "11-50", "51-200", "200+"], index=1)
        budget = st.text_input("Budget", value="$6,000")
        urgency = st.selectbox("Urgency", ["Urgent", "This month", "This quarter", "Exploring"], index=0)
        timeline = st.text_input("Timeline", value="Need MVP this week")
        source = st.selectbox("Source", ["Upwork", "LinkedIn", "Website", "Referral"], index=0)
    pain_points = st.text_area(
        "Pain points",
        value="Manual lead intake in spreadsheets, duplicate follow-ups, and missed replies in HubSpot.",
        height=95,
    )
    notes = st.text_area(
        "Notes",
        value="Wants AI to qualify HOT/WARM/COLD leads, update CRM, and draft follow-up emails.",
        height=95,
    )
    return {
        "name": name,
        "company": company,
        "email": email,
        "role": role,
        "industry": industry,
        "company_size": company_size,
        "budget": budget,
        "urgency": urgency,
        "timeline": timeline,
        "source": source,
        "pain_points": pain_points,
        "notes": notes,
    }


def render_result(result: dict) -> None:
    cols = st.columns(4)
    cols[0].metric("Grade", result["grade"])
    cols[1].metric("Score", result["score"])
    cols[2].metric("Stage", result["stage"])
    cols[3].metric("Source", "AI" if result["source"] == "openrouter" else "Rules")

    if result.get("llm_error"):
        st.warning(f"OpenRouter was unavailable, so the offline engine was used. Detail: {result['llm_error']}")

    left, right = st.columns([1, 1], gap="large")
    with left:
        st.subheader("Qualification Reasons")
        for reason in result["reasons"]:
            st.markdown(f"- {reason}")
        st.subheader("CRM Update")
        st.json(result["crm_update"])
    with right:
        st.subheader("Next Action")
        st.write(result["next_action"])
        st.subheader("Follow-up Email")
        st.text_area("Email body", result["follow_up_email"], height=230)


def process_bulk(df: pd.DataFrame, settings: LLMSettings, use_ai: bool) -> pd.DataFrame:
    rows: list[dict] = []
    for _, lead_row in df.fillna("").iterrows():
        lead = lead_row.to_dict()
        result = qualify_lead(lead, settings, prefer_llm=use_ai).as_dict()
        rows.append(
            {
                **lead,
                "score": result["score"],
                "grade": result["grade"],
                "stage": result["stage"],
                "next_action": result["next_action"],
                "follow_up_email": result["follow_up_email"],
            }
        )
    return pd.DataFrame(rows)


def render_crm_board(df: pd.DataFrame) -> None:
    if df.empty:
        st.info("No CRM rows yet. Qualify a lead or run bulk processing.")
        return
    counts = df["grade"].value_counts().reset_index()
    counts.columns = ["Grade", "Count"]
    fig = px.bar(counts, x="Grade", y="Count", color="Grade", title="Qualified Lead Mix")
    fig.update_layout(height=320, margin=dict(l=10, r=10, t=45, b=10), showlegend=False)
    st.plotly_chart(fig, width="stretch")
    st.dataframe(df, width="stretch", hide_index=True)


def main() -> None:
    init_crm()
    settings, use_ai = sidebar_settings()
    st.markdown(
        """
        <div class="app-header">
          <div class="app-title">AI Lead Qualification + CRM Automation Agent</div>
          <div class="app-subtitle">Qualify leads, update a CRM record, and draft a follow-up from one workflow.</div>
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.markdown(
        '<span class="status-pill">Input: lead form or CSV</span>'
        '<span class="status-pill">Output: HOT/WARM/COLD</span>'
        '<span class="status-pill">CRM: mock update + downloadable table</span>',
        unsafe_allow_html=True,
    )

    tab_single, tab_bulk, tab_crm = st.tabs(["Single Lead", "Bulk CSV", "CRM Board"])

    with tab_single:
        lead = lead_form()
        if st.button("Qualify lead", type="primary"):
            with st.spinner("Running lead qualification agent..."):
                result = qualify_lead(lead, settings, prefer_llm=use_ai).as_dict()
            st.session_state.last_lead_result = result
            st.session_state.crm_rows.append({**lead, **result["crm_update"]})

        if "last_lead_result" in st.session_state:
            render_result(st.session_state.last_lead_result)

    with tab_bulk:
        uploaded = st.file_uploader("Upload leads CSV", type=["csv"])
        if uploaded is not None:
            input_df = pd.read_csv(uploaded)
        else:
            input_df = pd.read_csv(SAMPLE_LEADS_PATH) if SAMPLE_LEADS_PATH.exists() else pd.DataFrame()
            st.caption("Using included sample leads.")
        st.dataframe(input_df, width="stretch", hide_index=True)
        if st.button("Run bulk qualification"):
            with st.spinner("Scoring leads and preparing CRM updates..."):
                output_df = process_bulk(input_df, settings, use_ai)
            st.session_state.bulk_result = output_df
            st.session_state.crm_rows.extend(output_df.to_dict("records"))

        if "bulk_result" in st.session_state:
            st.subheader("Bulk Result")
            st.dataframe(st.session_state.bulk_result, width="stretch", hide_index=True)
            st.download_button(
                "Download CRM CSV",
                st.session_state.bulk_result.to_csv(index=False).encode("utf-8"),
                file_name="qualified_leads_crm.csv",
                mime="text/csv",
            )

    with tab_crm:
        crm_df = pd.DataFrame(st.session_state.crm_rows)
        render_crm_board(crm_df)


if __name__ == "__main__":
    main()
