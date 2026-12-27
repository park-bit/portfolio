const existing = [
  {
    repo: "SQLide",
    name: "SQLide",
    desc: "Run SQL in your browser. This report joins customers to their orders, including people who haven’t bought anything yet.",
    slides: [
      {
        src: "assets/SQLide0.png",
        label: "Query results",
        caption:
          "A customer spend report that includes customers with no orders.",
        demo: false,
      },
      {
        src: "assets/SQLide1.png",
        label: "Schema",
        caption: "The foreign key connecting customer orders to users.",
        demo: false,
      },
    ],
  },
  {
    repo: "ForwardClash",
    name: "ForwardClash",
    note: "UI preview · Demo data",
    desc: "Move files between a phone and a computer over local Wi-Fi, with transfers that can resume after a disconnect.",
    slides: [
      {
        src: "assets/ForwardClash0.png?v=citron",
        label: "Workspace",
        caption:
          "Drop files into the workspace, share clipboard text and control the paired phone.",
        demo: true,
      },
      {
        src: "assets/ForwardClash1.png?v=citron",
        label: "Command menu",
        caption: "Quick actions for the paired device.",
        demo: true,
      },
      {
        src: "assets/ForwardClash3.png?v=citron",
        label: "Transfers",
        caption:
          "Stage files for the phone, browse folders on the PC and review incoming transfers.",
        demo: true,
      },
      {
        src: "assets/ForwardClash2.png?v=citron",
        label: "Notifications",
        caption: "Review build updates from the desktop.",
        demo: true,
      },
    ],
  },
  {
    repo: "Kompose",
    name: "Kompose",
    desc: "Compare trains, buses and cars for an overnight trip from Mumbai to Pune. See how much of a ₹5,000 budget is left after meals and a hotel.",
    slides: [
      {
        src: "assets/Kompose0.png",
        label: "Travel options",
        caption:
          "An overnight trip from Mumbai to Pune with three transport options.",
        demo: true,
      },
    ],
  },
  {
    repo: "skyline-index",
    name: "Skyline Index",
    desc: "Explore 4,079 airports and compare forecasts of how their importance could change over five or ten years.",
    slides: [
      {
        src: "assets/skyline-index0.png",
        label: "Network",
        caption: "Network structure in 2025, 2030 and 2035.",
        demo: false,
      },
      {
        src: "assets/skyline-index1.png",
        label: "Movers",
        caption: "Compare projected gains and declines in airport importance.",
        demo: false,
      },
      {
        src: "assets/skyline-index2.png",
        label: "Regions",
        caption: "Regional and country forecasts from the bundled dataset.",
        demo: false,
      },
    ],
  },
];

const spend = {
  name: "Scrawny-Spend",
  repo: "Scrawny-Spend",
  desc: "See where the month’s money went. Switch from category totals to a year of spending trends, then drill into the biggest expenses.",
  slides: [
    {
      src: "assets/spend.png",
      label: "Breakdown",
      caption: "Expenses split across seven categories.",
      demo: true,
    },
    {
      src: "assets/Trends.png",
      label: "Trends",
      caption:
        "A year of monthly spending and changes from the previous month.",
      demo: true,
    },
    {
      src: "assets/Categories.png",
      label: "Categories",
      caption: "Ranked totals for food, travel, shopping and more.",
      demo: true,
    },
  ],
};
const solar = {
  name: "S0ulmon",
  repo: "S0ulmon",
  desc: "Monitor two solar inverters in one place. Compare daily production, check which devices are online and spot low-output days in the 90-day history.",
  slides: [
    {
      src: "assets/solar.png",
      label: "Power output",
      caption: "Production from two solar inverters over seven days.",
      demo: true,
    },
    {
      src: "assets/solar-history.png",
      label: "Heatmap",
      caption: "Daily generation intensity over 90 days.",
      demo: true,
    },
  ],
};
const antarixsh = {
  repo: "Antarixsh",
  name: "Antarixsh",
  note: "Local build",
  desc: "Choose a problem by topic, write a solution beside the examples, then try a timed round or challenge a friend.",
  slides: [
    {
      src: "assets/antar-editor.png",
      label: "Code editor",
      caption:
        "Two Sum in the Python editor with an example solution. Captured locally with the bundled problem set.",
    },
    {
      src: "assets/antar-sheet.png",
      label: "Problem sheet",
      caption:
        "Browse the 36 published problems in the local sample dataset by topic and difficulty.",
    },
  ],
};
const metadata = {
  Antarixsh: ["Competitive coding", "#94d7ae", 0],
  "skyline-index": ["Aviation analytics", "#fbb64a", 2],
  SQLide: ["Developer tools", "#72cbbb", 0],
  ForwardClash: ["Local networking", "#cdf568", 0],
  Kompose: ["Trip planning", "#c6b5ff", 0],
  "Scrawny-Spend": ["Personal finance", "#ffb33d", 0],
  S0ulmon: ["Solar monitoring", "#61c49c", 0],
};
export const projects = [spend, ...existing, solar, antarixsh].map((g) => {
  const [type, color, cover] = metadata[g.repo];
  return {
    ...g,
    type,
    color,
    cover,
    note: g.note ?? (g.slides[cover].demo ? "Demo data" : ""),
  };
});
export const preview = (slide) =>
  slide.src.replace("assets/", "assets/previews/").replace(".png", ".webp");
