import json
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler

GITHUB_USERNAME = os.getenv("GITHUB_USERNAME", "park-bit")
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "").strip()

STATIC_PROFILE = {
    "login": "park-bit",
    "name": "Parth Bhuskade",
    "bio": "ML & systems engineer, India",
    "location": "India",
    "email": "parthbhuskade@proton.me",
    "html_url": "https://github.com/park-bit",
    "avatar_url": "https://avatars.githubusercontent.com/u/195942031?v=4",
    "hireable": True,
}


def fetch_json(url):
    headers = {
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "park-bit-portfolio/1.0",
    }
    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=5) as resp:
        return json.loads(resp.read().decode("utf-8"))


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            profile = fetch_json(f"https://api.github.com/users/{GITHUB_USERNAME}")
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
            profile = STATIC_PROFILE

        repos = []
        try:
            raw_repos = fetch_json(
                f"https://api.github.com/users/{GITHUB_USERNAME}/repos?per_page=100&sort=updated&type=owner"
            )
            for repo in raw_repos:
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
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
            repos = []

        body = json.dumps({"profile": profile, "repos": repos}).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "s-maxage=3600, stale-while-revalidate")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
