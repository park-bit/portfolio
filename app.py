import os
import json
import time
import requests
from flask import Flask, render_template, jsonify, request
from dotenv import load_dotenv
from functools import lru_cache

load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'dev-secret-key')

GITHUB_TOKEN = os.getenv('GITHUB_TOKEN', '')
GITHUB_USERNAME = os.getenv('GITHUB_USERNAME', 'park-bit')

GITHUB_HEADERS = {
    'Authorization': f'Bearer {GITHUB_TOKEN}',
    'Accept': 'application/vnd.github.v3+json',
}

# ── Static profile data (fallback if API is down) ──────────────────────────────
STATIC_PROFILE = {
    'login': 'park-bit',
    'name': 'Parth B',
    'bio': 'The Honored One — AI · ML · DS · DevOps | turning caffeine into models ; )',
    'location': 'India',
    'email': 'parthbhuskade@proton.me',
    'html_url': 'https://github.com/park-bit',
    'avatar_url': 'https://avatars.githubusercontent.com/u/195942031?v=4',
    'public_repos': 22,
    'followers': 3,
    'following': 3,
    'hireable': True,
    'blog': 'https://scrawnyspend.netlify.app',
}

STATIC_REPOS = [
    {
        'name': 'Scrawny-Spend',
        'description': 'AI-powered expense tracker with smart ML categorization',
        'html_url': 'https://github.com/park-bit/Scrawny-Spend',
        'homepage': 'https://scrawnyspend.netlify.app/',
        'language': 'JavaScript',
        'stargazers_count': 2,
        'fork': False,
        'topics': ['expense-tracker', 'full-stack', 'javascript', 'machine-learning', 'mongodb', 'nodejs', 'react'],
        'category': 'complete',
    },
    {
        'name': 'SQLide',
        'description': 'A browser-based online SQL IDE with SQLite WASM and Monaco Editor',
        'html_url': 'https://github.com/park-bit/SQLide',
        'homepage': 'https://sql-ide.vercel.app',
        'language': 'TypeScript',
        'stargazers_count': 2,
        'fork': False,
        'topics': [],
        'category': 'complete',
    },
    {
        'name': 'llm-rag-qna-ver3',
        'description': 'Third version of my RAG document Q&A project — uses both local and online LLM (Groq)',
        'html_url': 'https://github.com/park-bit/llm-rag-qna-ver3',
        'homepage': '',
        'language': 'Python',
        'stargazers_count': 2,
        'fork': False,
        'topics': ['document-qa', 'groq', 'langchain', 'llm', 'nlp', 'ollama', 'python', 'rag'],
        'category': 'complete',
    },
    {
        'name': 'DocMeant',
        'description': 'Lightweight RAG pipeline for local document Q&A',
        'html_url': 'https://github.com/park-bit/DocMeant',
        'homepage': '',
        'language': 'JavaScript',
        'stargazers_count': 2,
        'fork': False,
        'topics': ['document-qa', 'langchain', 'nlp', 'python', 'rag'],
        'category': 'complete',
    },
    {
        'name': 'ssup-woofer',
        'description': 'Real-time DSP engine that routes low frequencies to Bluetooth speaker & highs to laptop speakers with latency compensation',
        'html_url': 'https://github.com/park-bit/ssup-woofer',
        'homepage': '',
        'language': 'Python',
        'stargazers_count': 2,
        'fork': False,
        'topics': ['audio-dsp', 'bluetooth-audio', 'python', 'scipy', 'subwoofer'],
        'category': 'complete',
    },
    {
        'name': 'BingeRecc',
        'description': 'A Streamlit-based Movie Recommendation application',
        'html_url': 'https://github.com/park-bit/BingeRecc',
        'homepage': '',
        'language': 'Python',
        'stargazers_count': 2,
        'fork': False,
        'topics': ['data-science', 'machine-learning', 'python', 'recommendation-system', 'streamlit'],
        'category': 'complete',
    },
    {
        'name': 'my-flask-namecard',
        'description': 'Minimalist digital business card / portfolio built with Flask',
        'html_url': 'https://github.com/park-bit/my-flask-namecard',
        'homepage': '',
        'language': 'Python',
        'stargazers_count': 2,
        'fork': False,
        'topics': ['css', 'flask', 'portfolio', 'python', 'web-development'],
        'category': 'small',
    },
    {
        'name': 'PasMa-desktop',
        'description': 'A lightweight and secure desktop Password Manager and generator app',
        'html_url': 'https://github.com/park-bit/PasMa-desktop',
        'homepage': '',
        'language': 'Python',
        'stargazers_count': 2,
        'fork': False,
        'topics': ['desktop-app', 'gui', 'password-manager', 'python', 'security'],
        'category': 'small',
    },
    {
        'name': 'wyvern-downloader',
        'description': 'A simpler GUI for yt-dlp — for people scared of terminals',
        'html_url': 'https://github.com/park-bit/wyvern-downloader',
        'homepage': '',
        'language': 'Python',
        'stargazers_count': 2,
        'fork': False,
        'topics': ['gui', 'python', 'tkinter', 'youtube-downloader', 'yt-dlp'],
        'category': 'small',
    },
    {
        'name': 'minecraft-gemini-bot',
        'description': 'AI-powered Minecraft bot leveraging Google Gemini and Mineflayer',
        'html_url': 'https://github.com/park-bit/minecraft-gemini-bot',
        'homepage': '',
        'language': 'JavaScript',
        'stargazers_count': 1,
        'fork': False,
        'topics': ['ai-bot', 'gemini-api', 'minecraft', 'mineflayer', 'nodejs'],
        'category': 'small',
    },
    {
        'name': 'glowiq',
        'description': 'ML-driven fitness & wellness app template',
        'html_url': 'https://github.com/park-bit/glowiq',
        'homepage': '',
        'language': 'Dart',
        'stargazers_count': 2,
        'fork': False,
        'topics': ['dart', 'fitness', 'flutter', 'machine-learning', 'mobile-app'],
        'category': 'small',
    },
    {
        'name': 'neetcode-submissions',
        'description': 'My NeetCode.io problem submissions',
        'html_url': 'https://github.com/park-bit/neetcode-submissions',
        'homepage': '',
        'language': 'C++',
        'stargazers_count': 1,
        'fork': False,
        'topics': [],
        'category': 'small',
    },
    {
        'name': 'Chain100',
        'description': 'IPTV app with public streaming sources',
        'html_url': 'https://github.com/park-bit/Chain100',
        'homepage': '',
        'language': 'JavaScript',
        'stargazers_count': 1,
        'fork': False,
        'topics': [],
        'category': 'small',
    },
]

SKILLS = {
    'Languages': ['Python', 'JavaScript', 'TypeScript', 'C++', 'Dart', 'SQL', 'Bash'],
    'AI / ML': ['LangChain', 'RAG Pipelines', 'scikit-learn', 'Groq API', 'Ollama', 'Gemini API'],
    'Frameworks': ['Flask', 'React', 'Node.js', 'Express', 'Streamlit', 'Flutter'],
    'Databases': ['MongoDB', 'SQLite', 'PostgreSQL', 'Firebase'],
    'DevOps / Tools': ['Git', 'Docker', 'Vercel', 'Netlify', 'Linux', 'VS Code'],
    'Other': ['REST APIs', 'WebSockets', 'DSP / Audio', 'Desktop Apps (Tkinter)'],
}

QUOTES = [
    ('With great power comes great electricity bill', 'Dr. Who'),
    ('It works on my machine', 'Every Developer'),
    ('Talk is cheap. Show me the code.', 'Linus Torvalds'),
    ('First, solve the problem. Then, write the code.', 'John Johnson'),
    ('Code never lies, comments sometimes do.', 'Ron Jeffries'),
]

# ── GitHub API helpers ─────────────────────────────────────────────────────────
_cache = {'profile': None, 'repos': None, 'ts': 0}
CACHE_TTL = 3600  # 1 hour

def get_github_data():
    global _cache
    now = time.time()
    if _cache['profile'] and (now - _cache['ts']) < CACHE_TTL:
        return _cache['profile'], _cache['repos']
    try:
        r_user = requests.get(
            f'https://api.github.com/users/{GITHUB_USERNAME}',
            headers=GITHUB_HEADERS, timeout=5
        )
        r_repos = requests.get(
            f'https://api.github.com/user/repos?per_page=100&sort=updated&affiliation=owner',
            headers=GITHUB_HEADERS, timeout=5
        )
        if r_user.ok:
            profile = r_user.json()
            _cache['profile'] = profile
            _cache['ts'] = now
        else:
            profile = STATIC_PROFILE

        if r_repos.ok:
            raw = r_repos.json()
            repos = []
            for r in raw:
                if r.get('fork'):
                    continue
                repos.append({
                    'name': r['name'],
                    'description': r.get('description') or '',
                    'html_url': r['html_url'],
                    'homepage': r.get('homepage') or '',
                    'language': r.get('language') or 'Text',
                    'stargazers_count': r.get('stargazers_count', 0),
                    'topics': r.get('topics', []),
                    'fork': False,
                    'category': 'complete' if r.get('stargazers_count', 0) >= 2 else 'small',
                })
            _cache['repos'] = repos
        else:
            repos = STATIC_REPOS
    except Exception:
        profile = STATIC_PROFILE
        repos = STATIC_REPOS

    return profile, repos


# ── Routes ─────────────────────────────────────────────────────────────────────
@app.route('/')
def home():
    profile, repos = get_github_data()
    featured = [r for r in repos if r.get('category') == 'complete'][:3]
    if not featured:
        featured = STATIC_REPOS[:3]
    return render_template('index.html',
                           profile=profile,
                           repos=repos,
                           featured=featured,
                           skills=SKILLS,
                           quotes=QUOTES)


@app.route('/projects')
def projects():
    profile, repos = get_github_data()
    complete = [r for r in repos if r.get('category') == 'complete']
    small = [r for r in repos if r.get('category') == 'small']
    if not complete:
        complete = [r for r in STATIC_REPOS if r['category'] == 'complete']
    if not small:
        small = [r for r in STATIC_REPOS if r['category'] == 'small']
    return render_template('projects.html',
                           profile=profile,
                           complete_projects=complete,
                           small_projects=small)


@app.route('/about-me')
def about():
    profile, repos = get_github_data()
    return render_template('about.html',
                           profile=profile,
                           skills=SKILLS,
                           repos=repos)


@app.route('/contacts', methods=['GET', 'POST'])
def contacts():
    profile, repos = get_github_data()
    success = False
    error = None
    if request.method == 'POST':
        name    = request.form.get('name', '').strip()
        email   = request.form.get('email', '').strip()
        message = request.form.get('message', '').strip()
        if name and email and message:
            # In production you'd send an email here; for now just show success
            success = True
        else:
            error = 'Please fill in all required fields.'
    return render_template('contact.html', profile=profile, success=success, error=error)


@app.route('/api/github')
def api_github():
    profile, repos = get_github_data()
    return jsonify({'profile': profile, 'repos': repos})


# ── Entry point ────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    app.run(debug=True, port=5000)
