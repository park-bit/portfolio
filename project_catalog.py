"""Public-facing project descriptions and links for the portfolio."""

GITHUB = "https://github.com/park-bit/"


def project(slug, name, description, tags, *, repo=None, links=(), image=None, cover=None, terminal=None):
    if repo:
        links = (*links, ("GitHub", GITHUB + repo))
    return {
        "slug": slug,
        "name": name,
        "description": description,
        "tags": tags,
        "links": links,
        "image": image,
        "cover": cover,
        "terminal": terminal,
    }


PROJECTS = (
    project(
        "skyline-index", "Skyline Index",
        "Built a forecasting pipeline for airport importance and an interactive map of 4,079 airports. Compared five- and ten-year forecasts against a persistence baseline.",
        ("Python", "LightGBM", "Leaflet"),
        repo="skyline-index", links=(("Explore map", "https://skyline-index-web.vercel.app/"),),
        cover=("img/projects/skyline-index.webp", "Airport forecasts on the Skyline Index world map"),
    ),
    project(
        "profaq", "ProFAQ",
        "Versioned document Q&A with BM25 and Qdrant retrieval, cross-encoder reranking, and source citations. Published a fine-tuned Qwen adapter and GGUF model.",
        ("FastAPI", "Qdrant", "QLoRA"),
        repo="ProFAQ", links=(("Model and notebook", "https://huggingface.co/park-bit/ProFAQLM-3B"),),
        image="img/projects/profaq.webp",
    ),
    project(
        "antarixsh", "Antarixsh",
        "A competitive programming platform with timed practice, live head-to-head matches, multi-language grading, and WebSocket score updates.",
        ("FastAPI", "React", "WebSockets"),
        links=(("Open app", "https://antarixsh.vercel.app/"),),
        image="img/icons/antarixsh_icon.png",
    ),
    project(
        "forwardclash", "ForwardClash",
        "Links a phone and computer over local Wi-Fi for clipboard sync, resumable file transfers, and screen mirroring. Ships desktop builds for Windows and macOS.",
        ("Rust", "Android", "Local networking"),
        repo="ForwardClash", links=(("Downloads", GITHUB + "ForwardClash/releases"),),
        cover=("img/projects/forwardclash.webp", "ForwardClash file-transfer panel"),
    ),
    project(
        "entryclash", "EntryClash",
        "Detects command-name collisions across installed Python packages and uninstalled wheels. Available as a CLI and GitHub Action with JSON output and CI exit codes.",
        ("Python", "PyPI", "GitHub Actions"),
        repo="entryclash", links=(("PyPI", "https://pypi.org/project/entryclash/"),),
        terminal=(
            "$ entryclash wheelhouse/",
            "dotenv",
            "  dotenv-cli==3.4.1",
            "  python-dotenv==1.0.1",
            "Conflicting commands: 1",
        ),
    ),
    project(
        "nephilis", "Nephilis",
        "Direct-first peer messaging with a Flutter client, peer discovery, and WebRTC signaling. An optional relay forwards ciphertext when a direct connection fails.",
        ("Flutter", "WebRTC", "Flask"),
        repo="Nephilis", image="img/projects/nephilis.webp",
    ),
    project(
        "kompose", "Kompose",
        "A LangGraph trip planner that gathers constraints, queries travel providers concurrently, and ranks flight, rail, bus, and car options.",
        ("LangGraph", "FastAPI", "Keras"),
        repo="Kompose", cover=("img/projects/kompose.webp", "Kompose itinerary with a route map of western India"),
    ),
    project(
        "s0ulmon", "S0ulmon",
        "Normalizes telemetry from two solar inverter providers and powers a single dashboard with historical yield, scheduled reports, and system health.",
        ("Python", "MongoDB", "Data integration"),
        repo="S0ulmon", links=(("Open dashboard", "https://s0ulmon.vercel.app/"),),
        cover=("img/banner_s0ulmon.jpg", "Solar generation history on the S0ulmon dashboard"),
    ),
    project(
        "sqlide", "SQLide",
        "A browser SQL workbench with SQLite WebAssembly, a Monaco editor, a schema explorer, and database import and export.",
        ("TypeScript", "SQLite WASM", "Monaco"),
        repo="SQLide", links=(("Open workbench", "https://sql-ide.vercel.app/"),),
        image="img/icons/sqlide_icon.png",
    ),
    project(
        "leettrack", "LeetTrack",
        "Discord bot for LeetCode progress, streaks, scheduled reports, and leaderboards backed by MongoDB.",
        ("Python", "Discord", "MongoDB"),
        repo="LeetTrack", image="img/icons/leettrack_icon.jpg",
    ),
    project(
        "scrawny-spend", "Scrawny-Spend",
        "Expense tracker with transaction classification, anomaly detection, and spending forecasts. The forecasting and anomaly models were trained on synthetic histories.",
        ("Python", "scikit-learn", "React"),
        repo="Scrawny-Spend", links=(("Open app", "https://scrawnyspend.netlify.app/"),),
        image="img/icons/scrawny-spend_icon.jpg",
    ),
    project(
        "chain100", "Chain100",
        "IPTV player with Windows and Android TV builds and automated release packaging.",
        ("Windows", "Android TV", "CI"),
        image="img/icons/chain100_icon.png",
    ),
)

FEATURED_PROJECTS = PROJECTS[:6]

SMALL_PROJECTS = (
    project(
        "ssup-woofer", "SsupWoofer",
        "Splits laptop audio at a configurable crossover and sends bass to a separate Bluetooth speaker with adjustable delay compensation.",
        ("Python", "SciPy", "Audio DSP"), repo="ssup-woofer",
    ),
    project(
        "thats-what-i-like", "That's What I Like",
        "Music recommender with implicit ALS, session-aware reranking, and exploration. Includes smoke tests on synthetic interactions.",
        ("Python", "NumPy", "Recommenders"), repo="thats-what-i-like",
    ),
    project(
        "elstrm", "ELstrm",
        "Android TV streaming player with a Capacitor frontend and an automated APK build workflow.",
        ("Android TV", "Capacitor"), repo="ELstrm",
    ),
    project(
        "docmeant", "DocMeant",
        "Earlier offline PDF Q&A project with local Flan-T5 inference, parallel OCR, and a FAISS index.",
        ("PyTorch", "FAISS", "OCR"), repo="DocMeant",
    ),
    project(
        "bingerecc", "BingeRecc",
        "Streamlit movie recommender that blends metadata similarity with external film recommendations.",
        ("Python", "Streamlit", "TF-IDF"), repo="BingeRecc",
    ),
    project(
        "wyvern", "Wyvern Downloader",
        "Desktop interface for yt-dlp with selectable formats, output locations, and download progress.",
        ("Python", "Tkinter", "yt-dlp"), repo="wyvern-downloader",
    ),
    project(
        "pasma", "PasMa Desktop",
        "An early desktop utility for password generation and local credential management.",
        ("Python", "Tkinter"), repo="PasMa-desktop",
    ),
    project(
        "namecard", "Flask Namecard",
        "A minimalist personal namecard built with Flask, an earlier version of this portfolio.",
        ("Python", "Flask"), repo="my-flask-namecard",
    ),
    project(
        "mc-bot", "Minecraft Gemini Bot",
        "Mineflayer bot that replies to in-game chat using Gemini.",
        ("JavaScript", "Mineflayer", "Gemini"),
    ),
    project(
        "consistent", "consistent",
        "Reference fork of a Go implementation of consistent hashing with bounded loads.",
        ("Go", "Reference fork"), repo="consistent",
    ),
    project(
        "dsasap", "dsASAP",
        "A small data structures and algorithms revision project.",
        ("Python", "Algorithms"),
    ),
)

CONTRIBUTIONS = (
    project(
        "stash", "Stash",
        "Added a native Rust desktop port for Windows to the upstream music player.",
        ("Rust", "Windows"), repo="Stash",
    ),
    project(
        "zapfast", "zapfast",
        "Contributed an Aurora Glass theme, preview builds, and regression tests to the upstream Rust messaging client.",
        ("Rust", "Desktop"), repo="zapfast",
    ),
    project(
        "rushmark", "RushMark",
        "Contributed caption rendering, custom thumbnails, and publishing improvements to the upstream clipping tool.",
        ("Python", "Video"), repo="RushMark",
    ),
    project(
        "supoclip", "supoclip",
        "Contributed timestamp-range clipping, export to Google Drive, and Hindi romanization.",
        ("Python", "Video"), repo="supoclip",
    ),
    project(
        "audioplaybackconnectorfork", "AudioPlaybackConnectorFork",
        "Contributed volume controls and build automation to a Windows Bluetooth audio receiver fork.",
        ("C++", "Windows Audio"), repo="AudioPlaybackConnectorFork",
    ),
    project(
        "awesome-hacker-news", "Awesome Hacker News",
        "Built a Remark-based link sorter and a GitHub Actions workflow on the auto-sort-links branch.",
        ("JavaScript", "Remark", "GitHub Actions"),
        links=(("GitHub branch", GITHUB + "awesome-hacker-news/tree/auto-sort-links"),),
    ),
)
