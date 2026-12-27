import { exhibits } from "./exhibits.js";
import { interactions } from "./interactions.js";
import { preview } from "./features.js";

const collection = document.querySelector("#collection");
const views = document.querySelectorAll("#options button");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const canvas = document.createElement("canvas");
canvas.setAttribute("aria-hidden", "true");
let active,
  studio,
  scene,
  timer,
  unavailable = false;
function stop() {
  clearTimeout(timer);
  active?.classList.remove("playing");
  active = null;
  scene?.dispose();
  scene = null;
  canvas.remove();
}
function play(figure, slug, accent) {
  if (
    !motion.matches ||
    unavailable ||
    collection.classList.contains("screenshots") ||
    active === figure
  )
    return;
  stop();
  active = figure;
  timer = setTimeout(async () => {
    try {
      const { createStudio } = await import("./scenes.js");
      if (active !== figure) return;
      studio ??= createStudio(canvas);
      figure.append(canvas);
      scene = studio(slug, accent, false, true);
      figure.classList.add("playing");
    } catch (error) {
      unavailable = true;
      stop();
      console.warn("Using still previews", error);
    }
  }, 140);
}
motion.addEventListener("change", stop);
window.addEventListener("pagehide", stop);
for (const [i, entry] of exhibits.entries()) {
  const link = document.createElement("a");
  const tone = interactions[entry.slug][0];
  link.href = entry.href;
  link.style.setProperty("--tone", tone);
  const figure = document.createElement("div");
  figure.style.viewTransitionName = "model-" + entry.slug;
  const art = new Image(),
    screen = new Image();
  art.src = "assets/scenes/" + entry.slug + ".webp";
  screen.src = preview(entry.slides[entry.cover]);
  for (const image of [art, screen]) {
    image.alt = "";
    if (i > 2) image.loading = "lazy";
    figure.append(image);
  }
  const title = document.createElement("strong"),
    type = document.createElement("span");
  title.textContent = entry.name;
  type.textContent = entry.type;
  link.append(figure, title, type);
  link.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") play(figure, entry.slug, tone);
  });
  link.addEventListener("focus", () => {
    if (link.matches(":focus-visible")) play(figure, entry.slug, tone);
  });
  for (const event of ["pointerleave", "blur"])
    link.addEventListener(event, () => {
      if (active === figure) stop();
    });
  collection.append(link);
}
views.forEach((button, index) => {
  button.onclick = () => {
    stop();
    collection.classList.toggle("screenshots", index === 1);
    for (const view of views)
      view.setAttribute("aria-pressed", String(view === button));
  };
});
