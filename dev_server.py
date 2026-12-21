"""Run the Vercel-compatible API locally with the Python standard library."""

from http.server import ThreadingHTTPServer
from urllib.parse import urlparse

from bipdeepai.dataset import sample_dataset
from bipdeepai.http import JSONHandler, RequestTooLarge
from bipdeepai.model import analyze_dataset


class LocalAPIHandler(JSONHandler):
    def do_GET(self) -> None:
        path = urlparse(self.path).path
        if path == "/api/health":
            self.send_json(200, {"status": "ok", "service": "BipdeepAI"})
        elif path == "/api/sample":
            self.send_json(200, sample_dataset())
        else:
            self.send_json(404, {"error": "Endpoint not found."})

    def do_POST(self) -> None:
        if urlparse(self.path).path != "/api/analyze":
            self.send_json(404, {"error": "Endpoint not found."})
            return
        try:
            payload = self.read_json()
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


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8000), LocalAPIHandler)
    print("BipdeepAI API listening at http://127.0.0.1:8000")
    server.serve_forever()
