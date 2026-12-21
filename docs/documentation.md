# BipdeepAI documentation

## Request flow

The Next.js dashboard loads the example dataset from `GET /api/sample`. CSV
files are parsed in the browser and are not uploaded until the user trains or
predicts. `POST /api/analyze` validates the records, preprocesses numeric and
categorical columns, trains a deterministic Random Forest classifier, and
returns held-out metrics and feature importance. If prediction values are
included in the request, the response also contains the predicted class and
class probabilities.

## API

- `GET /api/health` — service status.
- `GET /api/sample` — example records, feature columns, and target column.
- `POST /api/analyze` — model metrics and optional prediction.

Example request:

```json
{
  "rows": [
    {"size": 1.2, "color": "blue", "kind": "small"},
    {"size": 2.1, "color": "green", "kind": "large"}
  ],
  "target_column": "kind",
  "prediction": {"size": 1.5, "color": "blue"}
}
```

The example above is too small to train; use at least five records with
multiple examples for each target class. Invalid data receives a 422 response
with a readable error. Oversized JSON receives a 413 response.

## Deployment and local development

See the root [README](../README.md) for installation, local run commands,
Vercel deployment, and testing instructions.
