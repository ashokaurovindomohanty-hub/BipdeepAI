"""Vercel serverless model training and prediction endpoint."""

from typing import Any

from bipdeepai.http import JSONHandler, RequestTooLarge
from bipdeepai.model import analyze_dataset


class handler(JSONHandler):
    def do_POST(self) -> None:
        try:
            payload: Any = self.read_json()
            if not isinstance(payload, dict):
                raise TypeError("Request body must be a JSON object.")
            result = analyze_dataset(
                rows=payload.get("rows"),
                target_column=payload.get("target_column"),
                prediction=payload.get("prediction"),
                test_size=payload.get("test_size", 0.2),
            )
        except RequestTooLarge:
            self.send_json(413, {"error": "Request body must be smaller than 3 MB."})
            return
        except (TypeError, ValueError) as error:
            self.send_json(422, {"error": str(error)})
            return
        self.send_json(200, result)
