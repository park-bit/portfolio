import { exhibits } from "./exhibits.js";
import { interactions } from "./interactions.js";
import { preview } from "./features.js";
for (const [i, entry] of exhibits.entries()) {
  const link = document.createElement("a");
  link.href = entry.href;
  link.style.setProperty("--tone", interactions[entry.slug][0]);
  const figure = document.createElement("div");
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
  document.querySelector("#collection").append(link);
}

const collection = document.querySelector("#collection");
const views = document.querySelectorAll("#options button");
views.forEach((button, index) => {
  button.onclick = () => {
    collection.classList.toggle("screenshots", index === 1);
    for (const view of views)
      view.setAttribute("aria-pressed", String(view === button));
  };
});
