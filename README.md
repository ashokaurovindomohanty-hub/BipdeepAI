# BipdeepAI

BipdeepAI is a small, deployable machine-learning workspace. Explore the
built-in Iris dataset or upload a CSV, train a Random Forest classifier, review
its evaluation metrics, and try predictions from a browser dashboard.

## What it does

- Loads a built-in sample dataset or accepts a CSV with a header row.
- Lets you select the target column and the held-out test split.
- Handles numeric and categorical input features, including missing feature
  values, with a fitted preprocessing pipeline.
- Reports accuracy, weighted F1, a confusion matrix, and feature importance.
- Predicts a class and class probabilities for values entered in the dashboard.
- Keeps uploaded data in the browser until a training or prediction request;
  serverless functions are stateless and do not save datasets or models.

## Stack and layout

- **Dashboard:** Next.js App Router, React, and Papa Parse.
- **API:** Python serverless functions under `api/`, backed by pandas and
  scikit-learn.
- **Core ML code:** `bipdeepai/` is the canonical Python package.
- **Tests:** Python `unittest` discovery under `tests/`.
- **Deployment:** Vercel serves the Next.js app and Python API functions from
  the repository root.

## Run locally

Use Python 3.12 and Node.js 20.9 or newer.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
npm ci
```

In one terminal, start the API:

```bash
npm run dev:api
```

In another terminal, proxy dashboard API requests to the local Python server
and start Next.js:

```bash
BIPDEEPAI_API_ORIGIN=http://127.0.0.1:8000 npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The API also responds
directly at `http://127.0.0.1:8000/api/health`.

## Deploy to Vercel

1. Import this repository into Vercel and keep the project root set to the
   repository root.
2. Leave the detected Next.js framework and default build settings in place.
   Vercel detects the Python functions in `api/` and installs their packages
   from `requirements.txt`.
3. Deploy. The dashboard and `/api/health`, `/api/sample`, and `/api/analyze`
   endpoints are served from the same origin; no API key or environment
   variable is required.

The analysis endpoint accepts JSON with `rows`, `target_column`, optional
`prediction` feature values, and optional `test_size`. Uploads are limited to
2.5 MB in the dashboard (3 MB at the API boundary), with up to 5,000 records,
25 features, and 12 target classes.

## Tests and checks

```bash
python -m unittest discover -v
ruff check .
npm run build
```

## License

MIT. See [LICENSE](LICENSE).
