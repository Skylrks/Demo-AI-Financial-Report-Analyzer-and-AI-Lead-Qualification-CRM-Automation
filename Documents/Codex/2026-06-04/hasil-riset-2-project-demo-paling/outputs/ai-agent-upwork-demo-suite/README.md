# AI Agent Upwork Demo Suite

Two Streamlit demos for portfolio recording and client discovery calls:

1. AI Financial Report Analyzer Agent
2. AI Lead Qualification + CRM Automation Agent

The demos run in offline mode by default. Add an OpenRouter key in the sidebar when you want live LLM output. The included sample data is fictional and only for demonstration.

## Open The Apps

From this folder:

```bash
cd /Users/rioo/Documents/Codex/2026-06-04/hasil-riset-2-project-demo-paling/outputs/ai-agent-upwork-demo-suite
streamlit run apps/financial_report_analyzer.py --server.port 8501
```

Open:

```text
http://localhost:8501
```

For the CRM demo, use a second terminal:

```bash
cd /Users/rioo/Documents/Codex/2026-06-04/hasil-riset-2-project-demo-paling/outputs/ai-agent-upwork-demo-suite
streamlit run apps/lead_qualification_crm.py --server.port 8502
```

Open:

```text
http://localhost:8502
```

## Optional Setup

If a package is missing:

```bash
python3 -m pip install -r requirements.txt
```

PDF upload needs `pypdf`. Without it, the Financial Analyzer still works with the included sample report or uploaded `.txt`, `.md`, and `.csv` files.

## OpenRouter / Grok

You can paste the API key directly into the Streamlit sidebar. Suggested environment variables:

```bash
export OPENROUTER_API_KEY="sk-or-v1-..."
export OPENROUTER_MODEL="openrouter/auto"
```

The default code uses OpenRouter's OpenAI-compatible chat endpoint with `openrouter/auto`. Model availability and free-tier labels can change, so confirm any Grok/free model name inside your OpenRouter account before recording a live LLM demo.

## Demo Flow

Financial report:

1. Open `http://localhost:8501`.
2. Let the sample report load or upload a `.txt`/`.pdf`.
3. Click `Analyze report`.
4. Show executive summary, KPI cards, extracted metrics, anomaly detection, and recommendations.

Lead CRM automation:

1. Open `http://localhost:8502`.
2. Use the single lead form first.
3. Click `Qualify lead`.
4. Show HOT/WARM/COLD grade, CRM update JSON, next action, and follow-up email.
5. Go to `Bulk CSV` and process the included sample leads.

## CrewAI Blueprint

The app is structured so you can map each function into CrewAI agents later:

- Financial demo: document ingestor, metrics analyst, anomaly detector, recommendation writer.
- CRM demo: lead intake agent, qualification agent, CRM updater, follow-up writer.

For fast local demo reliability, the current implementation keeps the orchestration in plain Python and makes CrewAI optional instead of a hard dependency.
