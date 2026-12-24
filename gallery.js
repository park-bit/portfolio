import { catalog } from "./catalog.js";
import { projects, preview } from "./features.js";

// Curated order. Adding an experiment to the directory never publishes it here.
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
const $ = (q) => document.querySelector(q);
const library = $("#library"),
  large = $("#large");
const slides = [];
let photo = 0;
function openPhoto(n) {
  photo = (n + slides.length) % slides.length;
  const { entry, slide, note } = slides[photo];
  $("#large img").src = slide.src;
  $("#large img").alt = slide.caption;
  $("#label").textContent =
    entry.name + " / " + slide.label + (note ? " · " + note : "");
  $("#cap").textContent = slide.caption;
  const links = $("#resources");
  links.replaceChildren();
  for (const [label, url] of entry.links) {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = label;
    links.append(link);
  }
  if (!large.open) large.showModal();
  large.scrollTop = 0;
}
export function inspect(name, index) {
  openPhoto(
    slides.findIndex((s) => s.entry.name === name && s.index === index),
  );
}
selection.forEach(([slug, type, label, note, caption], i) => {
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
  const start = slides.length;
  for (let j = 0; j < images.length; j++) {
    const index = (cover + j) % images.length;
    slides.push({
      entry,
      slide: images[index],
      index,
      note: feature?.note ?? note,
    });
  }
  const card = document.createElement("button");
  const img = new Image();
  img.alt = "";
  img.loading = "lazy";
  img.src = preview(images[cover]);
  const number = document.createElement("span");
  number.textContent = String(i + 1).padStart(2, "0");
  const title = document.createElement("strong");
  title.textContent = entry.name;
  const meta = document.createElement("span");
  meta.textContent = type;
  card.style.setProperty("--tone", feature?.color ?? "#d9d8d6");
  card.append(img, number, title, meta);
  card.onclick = () => openPhoto(start);
  $("#index").append(card);
});
$("#back").onclick = () => openPhoto(photo - 1);
$("#forward").onclick = () => openPhoto(photo + 1);
$("#browse").onclick = () => library.showModal();
library.onclose = () => {
  if (location.hash === "#gallery")
    history.replaceState(null, "", location.pathname + location.search);
};
window.addEventListener("hashchange", () => {
  if (location.hash === "#gallery" && !library.open) library.showModal();
});
window.addEventListener("keydown", (e) => {
  if (!large.open || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  openPhoto(photo + (e.key === "ArrowRight" ? 1 : -1));
});
