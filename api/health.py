"""Vercel serverless health endpoint."""

from bipdeepai.http import JSONHandler


class handler(JSONHandler):
    def do_GET(self) -> None:
        self.send_json(200, {"status": "ok", "service": "BipdeepAI"})
