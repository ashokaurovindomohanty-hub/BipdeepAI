from http.server import BaseHTTPRequestHandler
import json, os
import requests
class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get('content-length', 0))
        body = json.loads(self.rfile.read(length).decode())
        prompt = body.get("prompt", "")
        # Use your LLM provider - example with OpenAI-compatible API
        api_key = os.environ.get("LLM_API_KEY")
        resp = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": "gpt-4o-mini",
                "messages": [
                    {"role": "system", "content": "You are BipdeepAI, an expert data science assistant. Explain metrics, suggest features, and guide users."},
                    {"role": "user", "content": prompt}
                ]
            }
        )
        data = resp.json()
        answer = data["choices"][0]["message"]["content"]
        self.send_response(200)
        self.send_header("Content-type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps({"answer": answer}).encode())
