# BipdeepAI — Context
## Vision
Turning raw data into clear decisions in one click.
## Purpose
Deployable ML workspace: explore Iris or upload CSV, train Random Forest, review metrics, predict from browser.
## Stack
- Dashboard: Next.js App Router + React + Papa Parse
- API: Python serverless functions in /api
- Deploy: Vercel, stateless — no data saved
## Core Features
- CSV upload / Iris sample, target & split select
- Preprocessing for numeric/categorical + missing values
- Metrics: accuracy, weighted F1, confusion matrix, feature importance
## Workflow
- Dev: `python dev_server.py` or `npm run dev`
- Deploy: push to GitHub → Vercel auto-deploy
## Bold Next
- Auto-model selection (RF, XGBoost, Logistic)
- One-click dataset insights & export
- More models: Logistic Regression, XGBoost
- Better charts & exportable reports
- Optional auth to save projects
## Note
Keep AGENTS.md untouched — this file is the human context.
## Orchestrator v1
Flow: User prompt -> Orchestrator -> Compaction -> Model Routing -> Swarm (Analyzer/Predictor/Explainer) -> Answer
File: `bipdeepai/orchestrator.py` handles compaction (last 5 msgs + summary), token efficiency, routing (fast <50 chars else powerful), swarm voting.
