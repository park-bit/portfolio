import mimetypes
import os
import time
import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, make_response, request

mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("font/woff2", ".woff2")

load_dotenv()

app = Flask(__name__, static_folder="site", static_url_path="")

GITHUB_USERNAME = os.getenv("GITHUB_USERNAME", "park-bit")
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "").strip()
CONTACT_EMAIL = "parthbhuskade@proton.me"
DISCORD_MENTION_ID = "761809603670441994"
ALLOWED_ORIGINS = {"https://park-bit.github.io"}
CACHE_TTL = 3600

STATIC_PROFILE = {
    "login": "park-bit",
    "name": "Parth Bhuskade",
    "bio": "ML & systems engineer, India",
    "location": "India",
    "email": CONTACT_EMAIL,
    "html_url": "https://github.com/park-bit",
    "avatar_url": "https://avatars.githubusercontent.com/u/195942031?v=4",
    "hireable": True,
}

_github_cache = {"profile": None, "repos": None, "ts": 0}


def add_cors_headers(response):
    origin = request.headers.get("Origin", "")
    if origin in ALLOWED_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
    elif origin == "null" and request.path == "/api/contact":
        # Local files have an opaque origin. Only expose this public, credential-free response.
        response.headers["Access-Control-Allow-Origin"] = "*"
    response.vary.add("Origin")
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


def get_github_data():
    now = time.time()
    if _github_cache["profile"] and (now - _github_cache["ts"]) < CACHE_TTL:
        return _github_cache["profile"], _github_cache["repos"]

    headers = {"Accept": "application/vnd.github.v3+json"}
    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"

    profile = STATIC_PROFILE
    repos = []
    profile_ok = False
    repos_ok = False

    try:
        user_resp = requests.get(
            f"https://api.github.com/users/{GITHUB_USERNAME}",
            headers=headers,
            timeout=5,
        )
        if user_resp.ok:
            profile = user_resp.json()
            profile_ok = True

        repos_resp = requests.get(
            f"https://api.github.com/users/{GITHUB_USERNAME}/repos",
            params={"per_page": 100, "sort": "updated", "type": "owner"},
            headers=headers,
            timeout=5,
        )
        if repos_resp.ok:
            repos_ok = True
            for repo in repos_resp.json():
                if repo.get("private") or repo.get("fork"):
                    continue
                repos.append(
                    {
                        "name": repo.get("name", ""),
                        "description": repo.get("description") or "",
                        "html_url": repo.get("html_url", ""),
                        "homepage": repo.get("homepage") or "",
                        "language": repo.get("language") or "Text",
                        "stargazers_count": repo.get("stargazers_count", 0),
                        "topics": repo.get("topics", []),
                    }
                )
    except requests.RequestException:
        pass

    if profile_ok and repos_ok:
        _github_cache.update(profile=profile, repos=repos, ts=now)
    elif _github_cache["profile"] is not None:
        return _github_cache["profile"], _github_cache["repos"]

    return profile, repos


@app.route("/")
def home():
    return app.send_static_file("index.html")


@app.route("/api/github", methods=["GET", "OPTIONS"])
def api_github():
    if request.method == "OPTIONS":
        return add_cors_headers(make_response("", 204))
    profile, repos = get_github_data()
    resp = jsonify({"profile": profile, "repos": repos})
    resp.headers["Cache-Control"] = "public, max-age=300"
    return add_cors_headers(resp)


@app.route("/api/contact", methods=["POST", "OPTIONS"])
@app.route("/contacts", methods=["POST", "OPTIONS"])
def api_contact():
    if request.method == "OPTIONS":
        return add_cors_headers(make_response("", 204))

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        payload = request.form

    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip()
    subject = str(payload.get("subject", "")).strip()
    message = str(payload.get("message", "")).strip()

    if not name or not email or not message:
        return add_cors_headers(
            make_response(jsonify({"error": "Please fill in all required fields."}), 400)
        )

    if len(name) > 120 or len(email) > 254 or len(subject) > 200 or len(message) > 1800:
        return add_cors_headers(
            make_response(jsonify({"error": "One or more fields are too long."}), 400)
        )

    if "@" not in email:
        return add_cors_headers(
            make_response(jsonify({"error": "Please enter a valid email address."}), 400)
        )

    discord_url = os.getenv("DISCORD_WEBHOOK_URL", "").strip()
    if not discord_url:
        return add_cors_headers(
            make_response(
                jsonify({"error": f"Delivery is not configured. Please email {CONTACT_EMAIL}."}),
                503,
            )
        )

    lines = [f"<@{DISCORD_MENTION_ID}> **Portfolio contact**", f"{name} <{email}>"]
    if subject:
        lines.append(subject)
    lines.append(message)

    webhook_payload = {
        "content": "\n".join(lines)[:2000],
        "allowed_mentions": {"users": [DISCORD_MENTION_ID]},
    }

    try:
        resp = requests.post(discord_url, json=webhook_payload, timeout=6)
        if 200 <= resp.status_code < 300:
            return add_cors_headers(make_response(jsonify({"ok": True}), 200))
    except requests.RequestException:
        app.logger.warning("Portfolio contact webhook unavailable")

    return add_cors_headers(
        make_response(jsonify({"error": f"Delivery failed. Please email {CONTACT_EMAIL}."}), 502)
    )


if __name__ == "__main__":
    app.run(debug=False, port=5000)
