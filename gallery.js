import { exhibits } from "./exhibits.js";
const $ = (q) => document.querySelector(q);
const large = $("#large");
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
  for (const [label, url] of [
    ["Explore project", entry.href],
    ...entry.links,
  ]) {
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
exhibits.forEach((entry) => {
  const { slides: images, cover, note } = entry;

  for (let j = 0; j < images.length; j++) {
    const index = (cover + j) % images.length;
    slides.push({
      entry,
      slide: images[index],
      index,
      note,
    });
  }
});
$("#back").onclick = () => openPhoto(photo - 1);
$("#forward").onclick = () => openPhoto(photo + 1);
window.addEventListener("keydown", (e) => {
  if (!large.open || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  openPhoto(photo + (e.key === "ArrowRight" ? 1 : -1));
});
