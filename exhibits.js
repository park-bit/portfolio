import { catalog } from "./catalog.js";
import { projects } from "./features.js";
const selection = [
  ["forwardclash", "Phone to desktop"],
  ["skyline-index", "Aviation forecasting"],
  [
    "profaq",
    "Document search",
    "Subject library",
    "Demo data",
    "Each subject keeps a separate set of PDFs and version history.",
  ],
  [
    "nephilis",
    "Peer messaging",
    "Signaling server",
    "Local build",
    "The Nephilis Mesh Hub dashboard lists the signaling protocol and service version.",
  ],
  ["sqlide", "Browser database"],
  ["kompose", "Travel planning"],
  ["antarixsh", "Competitive coding"],
  ["s0ulmon", "Solar monitoring"],
  [
    "entryclash",
    "Python tooling",
    "Terminal report",
    "",
    "EntryClash found two Python wheels that install the same dotenv command.",
  ],
  ["scrawny-spend", "Personal finance"],
  [
    "chain100",
    "Streaming player",
    "Channel browser",
    "Demo data",
    "The desktop player’s home screen with a local sample channel list.",
  ],
  [
    "leettrack",
    "Coding activity",
    "Profile report",
    "Demo data",
    "LeetTrack’s Discord profile chart groups solved problems by difficulty.",
  ],
];
export const exhibits = selection.map(
  ([slug, type, label, note, caption], i) => {
    const entry = catalog.find((p) => p.slug === slug);
    const feature = projects.find((p) => p.name === entry.name);
    const images = feature?.slides ?? [
      {
        src: "assets/" + slug + ".png",
        caption,
        label,
      },
    ];
    const cover = feature?.cover ?? 0;

    return {
      ...entry,
      type,
      slides: images,
      cover,
      note: feature?.note ?? note,
      href: slug + ".html",
      color: feature?.color ?? "#d9d8d6",
    };
  },
);
