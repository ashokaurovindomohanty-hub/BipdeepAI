"""Vercel serverless sample-data endpoint."""

from bipdeepai.dataset import sample_dataset
from bipdeepai.http import JSONHandler


class handler(JSONHandler):
    def do_GET(self) -> None:
        self.send_json(200, sample_dataset())
