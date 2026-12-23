import { catalog } from "./catalog.js";
import { projects, preview } from "./features.js";

// Curated order. Adding an experiment to the directory never publishes it here.
const selection = [
  ["forwardclash", "Phone to desktop"],
  ["skyline-index", "Aviation forecasting"],
  [
    "profaq",
    "Document search",
    "#efbe85",
    '<path d="M104 54h90l24 24v97H104z M194 54v24h24 M122 95h65 M122 112h49 M122 129h37"/><circle cx="213" cy="137" r="34"/><path d="m238 162 24 24"/>',
  ],
  [
    "nephilis",
    "Peer messaging",
    "#88ccad",
    '<path d="M68 58h131v79h-78l-26 22v-22H68z M219 94h73v78h-23v19l-30-19h-85v-17"/><path stroke-dasharray="1 17" stroke-width="8" d="M115 98h42 M232 135h30"/>',
  ],
  ["sqlide", "Browser database"],
  ["kompose", "Travel planning"],
  [
    "antarixsh",
    "Competitive coding",
    "#ffa788",
    '<path d="m108 71-51 44 51 44 M252 71l51 44-51 44 M197 36l-46 89h34l-22 69 53-91h-36z"/>',
  ],
  ["s0ulmon", "Solar monitoring"],
  [
    "entryclash",
    "Python tooling",
    "#d4d675",
    '<path d="M60 64h48q28 0 48 27l34 48q20 27 48 27h53m-20-20 20 20-20 20 M60 166h48q24 0 45-26 M200 87q16-23 38-23h53m-20-20 20 20-20 20"/>',
  ],
  ["scrawny-spend", "Personal finance"],
  [
    "chain100",
    "Streaming player",
    "#de9baf",
    '<rect x="72" y="48" width="216" height="121" rx="14"/><path d="m164 81 47 27-47 27z M137 187h86"/>',
  ],
  [
    "leettrack",
    "Coding activity",
    "#85ccb9",
    '<path d="M67 171h227 M90 146v-25 M137 146V95 M184 146V70 M231 146v-39 M278 146V49" stroke-width="12"/>',
  ],
];
function illustration(color, paths) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230">
 <defs><radialGradient id="halo"><stop stop-color="${color}" stop-opacity=".20"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
 <rect width="360" height="230" fill="#101113"/><rect width="360" height="230" fill="url(#halo)"/>
 <g transform="translate(81 52) scale(.55)" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
const $ = (q) => document.querySelector(q);
const library = $("#library"),
  large = $("#large");
const slides = [];
let photo = 0;
function openPhoto(n) {
  photo = (n + slides.length) % slides.length;
  const { entry, slide } = slides[photo];
  $("#large img").src = slide.src;
  $("#large img").alt = slide.caption;
  $("#label").textContent =
    entry.name + " / " + slide.label + (slide.demo ? " · Demo data" : "");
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
selection.forEach(([slug, type, color, paths], i) => {
  const entry = catalog.find((p) => p.slug === slug);
  const feature = projects.find((p) => p.name === entry.name);
  const images = feature?.slides ?? [
    {
      src: illustration(color, paths),
      caption: entry.description,
      label: "Overview",
    },
  ];
  const cover = feature?.cover ?? 0;
  const start = slides.length;
  for (let j = 0; j < images.length; j++) {
    const index = (cover + j) % images.length;
    slides.push({ entry, slide: images[index], index });
  }
  const card = document.createElement("button");
  const img = new Image();
  img.alt = "";
  img.loading = "lazy";
  img.src = feature ? preview(images[cover]) : images[cover].src;
  const number = document.createElement("span");
  number.textContent = String(i + 1).padStart(2, "0");
  const title = document.createElement("strong");
  title.textContent = entry.name;
  const meta = document.createElement("span");
  meta.textContent = type;
  card.style.setProperty("--tone", feature?.color ?? color);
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
