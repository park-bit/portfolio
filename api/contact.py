import json
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler


def send_json(handler, status, payload):
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0

        raw = self.rfile.read(min(length, 32768))
        try:
            payload = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            send_json(self, 400, {"error": "Invalid JSON body."})
            return

        name = str(payload.get("name", "")).strip()
        email = str(payload.get("email", "")).strip()
        subject = str(payload.get("subject", "")).strip()
        message = str(payload.get("message", "")).strip()

        if not name or not email or not message:
            send_json(self, 400, {"error": "Please fill in all required fields."})
            return

        if "@" not in email or len(email) > 254:
            send_json(self, 400, {"error": "Please enter a valid email address."})
            return

        discord_url = os.getenv("DISCORD_WEBHOOK_URL", "").strip()
        if not discord_url:
            send_json(
                self,
                503,
                {"error": "Delivery is not configured. Please email parthbhuskade@proton.me."},
            )
            return

        content_lines = [
            "**Portfolio contact**",
            f"{name} <{email}>",
        ]
        if subject:
            content_lines.append(subject)
        content_lines.append(message)

        webhook_body = json.dumps(
            {
                "content": "\n".join(content_lines)[:2000],
                "allowed_mentions": {"parse": []},
            }
        ).encode("utf-8")

        req = urllib.request.Request(
            discord_url,
            data=webhook_body,
            headers={"Content-Type": "application/json", "User-Agent": "portfolio-contact/1.0"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=6) as resp:
                if 200 <= resp.status < 300:
                    send_json(self, 200, {"ok": True})
                    return
        except (urllib.error.URLError, TimeoutError):
            pass

        send_json(
            self,
            502,
            {"error": "Delivery failed. Please email parthbhuskade@proton.me."},
        )

    def do_GET(self):
        send_json(self, 405, {"error": "Method not allowed."})
