export const catalog = [
  {
    category: "Projects",
    name: "Skyline Index",
    description:
      "Built a forecasting pipeline for airport importance and an interactive map of 4,079 airports. Compared five- and ten-year forecasts against a persistence baseline.",
    links: [
      ["Explore map", "https://skyline-index-web.vercel.app/"],
      ["GitHub", "https://github.com/park-bit/skyline-index"],
    ],
    tags: ["Python", "LightGBM", "Leaflet"],
    slug: "skyline-index",
  },
  {
    category: "Projects",
    name: "ProFAQ",
    description:
      "Versioned document Q&A with BM25 and Qdrant retrieval, cross-encoder reranking, and source citations. Published a fine-tuned Qwen adapter and GGUF model.",
    links: [
      ["Model and notebook", "https://huggingface.co/park-bit/ProFAQLM-3B"],
      ["GitHub", "https://github.com/park-bit/ProFAQ"],
    ],
    tags: ["FastAPI", "Qdrant", "QLoRA"],
    slug: "profaq",
  },
  {
    category: "Projects",
    name: "Antarixsh",
    description:
      "A competitive programming platform with timed practice, live head-to-head matches, multi-language grading, and WebSocket score updates.",
    links: [["Open app", "https://antarixsh.vercel.app/"]],
    tags: ["FastAPI", "React", "WebSockets"],
    slug: "antarixsh",
  },
  {
    category: "Projects",
    name: "ForwardClash",
    description:
      "Links a phone and computer over local Wi-Fi for clipboard sync, resumable file transfers, and screen mirroring. Ships desktop builds for Windows and macOS.",
    links: [
      ["Downloads", "https://github.com/park-bit/ForwardClash/releases"],
      ["GitHub", "https://github.com/park-bit/ForwardClash"],
    ],
    tags: ["Rust", "Android", "Local networking"],
    slug: "forwardclash",
  },
  {
    category: "Projects",
    name: "EntryClash",
    description:
      "Detects command-name collisions across installed Python packages and uninstalled wheels. Available as a CLI and GitHub Action with JSON output and CI exit codes.",
    links: [
      ["PyPI", "https://pypi.org/project/entryclash/"],
      ["GitHub", "https://github.com/park-bit/entryclash"],
    ],
    tags: ["Python", "PyPI", "GitHub Actions"],
    slug: "entryclash",
  },
  {
    category: "Projects",
    name: "Nephilis",
    description:
      "Direct-first peer messaging with a Flutter client, peer discovery, and WebRTC signaling. An optional relay forwards ciphertext when a direct connection fails.",
    links: [["GitHub", "https://github.com/park-bit/Nephilis"]],
    tags: ["Flutter", "WebRTC", "Flask"],
    slug: "nephilis",
  },
  {
    category: "Projects",
    name: "Kompose",
    description:
      "A LangGraph trip planner that gathers constraints, queries travel providers concurrently, and ranks flight, rail, bus, and car options.",
    links: [["GitHub", "https://github.com/park-bit/Kompose"]],
    tags: ["LangGraph", "FastAPI", "Keras"],
    slug: "kompose",
  },
  {
    category: "Projects",
    name: "S0ulmon",
    description:
      "Normalizes telemetry from two solar inverter providers and powers a single dashboard with historical yield, scheduled reports, and system health.",
    links: [
      ["Open dashboard", "https://s0ulmon.vercel.app/"],
      ["GitHub", "https://github.com/park-bit/S0ulmon"],
    ],
    tags: ["Python", "MongoDB", "Data integration"],
    slug: "s0ulmon",
  },
  {
    category: "Projects",
    name: "SQLide",
    description:
      "A browser SQL workbench with SQLite WebAssembly, a Monaco editor, a schema explorer, and database import and export.",
    links: [
      ["Open workbench", "https://sql-ide.vercel.app/"],
      ["GitHub", "https://github.com/park-bit/SQLide"],
    ],
    tags: ["TypeScript", "SQLite WASM", "Monaco"],
    slug: "sqlide",
  },
  {
    category: "Projects",
    name: "LeetTrack",
    description:
      "Discord bot for LeetCode progress, streaks, scheduled reports, and leaderboards backed by MongoDB.",
    links: [["GitHub", "https://github.com/park-bit/LeetTrack"]],
    tags: ["Python", "Discord", "MongoDB"],
    slug: "leettrack",
  },
  {
    category: "Projects",
    name: "Scrawny-Spend",
    description:
      "Expense tracker with transaction classification, anomaly detection, and spending forecasts. The forecasting and anomaly models were trained on synthetic histories.",
    links: [
      ["Open app", "https://scrawnyspend.netlify.app/"],
      ["GitHub", "https://github.com/park-bit/Scrawny-Spend"],
    ],
    tags: ["Python", "scikit-learn", "React"],
    slug: "scrawny-spend",
  },
  {
    category: "Contributions",
    name: "Stash",
    description:
      "Added a native Rust desktop port for Windows to the upstream music player.",
    links: [["GitHub", "https://github.com/park-bit/Stash"]],
    tags: ["Rust", "Windows"],
    slug: "stash",
  },
  {
    category: "Contributions",
    name: "zapfast",
    description:
      "Contributed an Aurora Glass theme, preview builds, and regression tests to the upstream Rust messaging client.",
    links: [["GitHub", "https://github.com/park-bit/zapfast"]],
    tags: ["Rust", "Desktop"],
    slug: "zapfast",
  },
  {
    category: "Contributions",
    name: "RushMark",
    description:
      "Contributed caption rendering, custom thumbnails, and publishing improvements to the upstream clipping tool.",
    links: [["GitHub", "https://github.com/park-bit/RushMark"]],
    tags: ["Python", "Video"],
    slug: "rushmark",
  },
  {
    category: "Contributions",
    name: "supoclip",
    description:
      "Contributed timestamp-range clipping, export to Google Drive, and Hindi romanization.",
    links: [["GitHub", "https://github.com/park-bit/supoclip"]],
    tags: ["Python", "Video"],
    slug: "supoclip",
  },
  {
    category: "Contributions",
    name: "AudioPlaybackConnectorFork",
    description:
      "Contributed volume controls and build automation to a Windows Bluetooth audio receiver fork.",
    links: [
      ["GitHub", "https://github.com/park-bit/AudioPlaybackConnectorFork"],
    ],
    tags: ["C++", "Windows Audio"],
    slug: "audioplaybackconnectorfork",
  },
  {
    category: "Contributions",
    name: "Awesome Hacker News",
    description:
      "Built a Remark-based link sorter and a GitHub Actions workflow on the auto-sort-links branch.",
    links: [
      [
        "GitHub branch",
        "https://github.com/park-bit/awesome-hacker-news/tree/auto-sort-links",
      ],
    ],
    tags: ["JavaScript", "Remark", "GitHub Actions"],
    slug: "awesome-hacker-news",
  },
];
