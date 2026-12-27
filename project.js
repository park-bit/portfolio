import { exhibits } from "./exhibits.js";
import { preview } from "./features.js";
import { interactions } from "./interactions.js";
const $ = (selector) => document.querySelector(selector);
const index = exhibits.findIndex(
  (item) => item.slug === document.body.dataset.project,
);
const project = exhibits[index];
const [accent, group, options, descriptions] = interactions[project.slug];
document.body.style.setProperty("--tone", accent);
$("#category").textContent = project.type;
$("#tech").textContent = project.tags.join("  /  ");
for (const [label, url] of project.links) {
  const a = document.createElement("a");
  a.textContent = label;
  a.href = url;
  $("#outside").append(a);
}
const next = exhibits[(index + 1) % exhibits.length];
$("#onward").href = next.href;
$("#onward").textContent = next.name + " →";
$("#note").textContent = project.note || "";
const viewer = $("#viewer");
let photo = 0;
function show(n) {
  photo = (n + project.slides.length) % project.slides.length;
  const slide = project.slides[photo];
  $("#full").src = slide.src;
  $("#full").alt = slide.caption;
  $("#caption").textContent = slide.caption;
  $("#original").href = slide.src;
  if (!viewer.open) viewer.showModal();
}
for (const [i, slide] of project.slides.entries()) {
  const button = document.createElement("button");
  const image = new Image();
  image.alt = slide.caption;
  image.loading = "lazy";
  image.src = preview(slide);
  const label = document.createElement("span");
  label.textContent = slide.label;
  button.append(image, label);
  button.onclick = () => show(i);
  $("#screens").append(button);
}
$("#prevShot").onclick = () => show(photo - 1);
$("#nextShot").onclick = () => show(photo + 1);
$("#prevShot").hidden = $("#nextShot").hidden = project.slides.length === 1;
viewer.onkeydown = (e) => {
  if (e.key === "ArrowLeft") show(photo - 1);
  if (e.key === "ArrowRight") show(photo + 1);
};
$("#exit").onclick = () => viewer.close();
const controls = $("#options");
controls.setAttribute("aria-label", group);
let model,
  selected = 0;
function choose(i) {
  selected = i;
  for (const [n, button] of [...controls.children].entries())
    button.setAttribute("aria-pressed", String(i === n));
  $("#explanation").textContent = descriptions[i];
  model?.select(i);
  if (!model)
    $("#poster").src =
      "assets/scenes/" + project.slug + (i ? "-" + i : "") + ".webp";
}
options.forEach((text, i) => {
  const button = document.createElement("button");
  button.textContent = text;
  button.onclick = () => choose(i);
  controls.append(button);
});
choose(0);
const pause = $("#pause");
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
function motion() {
  pause.textContent = paused ? "Play motion" : "Pause motion";
  model?.pause(paused);
}
pause.onclick = () => {
  paused = !paused;
  motion();
};
motion();
const canvas = $("canvas");
try {
  const { mount } = await import("./scenes.js");
  model = mount(canvas, project.slug, accent, paused);
  choose(selected);
  canvas.hidden = false;
  $("#poster").hidden = true;
  pause.hidden = false;
} catch (error) {
  console.warn("Using still artwork", error);
}
