"""Small JSON HTTP helpers shared by local and Vercel API handlers."""

import json
from http.server import BaseHTTPRequestHandler
from typing import Any

MAX_REQUEST_BYTES = 3_000_000


class RequestTooLarge(Exception):
    """Raised when an incoming JSON payload exceeds the serverless limit."""


class JSONHandler(BaseHTTPRequestHandler):
    def send_json(self, status: int, payload: dict[str, Any]) -> None:
        body = json.dumps(payload, allow_nan=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json(self) -> Any:
        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError as error:
            raise ValueError("Invalid request body size.") from error
        if content_length <= 0:
            raise ValueError("A JSON request body is required.")
        if content_length > MAX_REQUEST_BYTES:
            raise RequestTooLarge
        try:
            return json.loads(self.rfile.read(content_length))
        except (json.JSONDecodeError, UnicodeDecodeError) as error:
            raise ValueError("Request body must be valid JSON.") from error

    def log_message(self, _format: str, *_args: Any) -> None:
        return
