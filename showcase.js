import { exhibits as projects } from "./exhibits.js";
import { preview } from "./features.js";
const $ = (q) => document.querySelector(q);
const deck = $("#deck"),
  steps = $("#steps"),
  stage = $(".showcase");
let current = 0;
const cards = projects.map((g, i) => {
  const card = document.createElement("button"),
    img = new Image();
  img.src = preview(g.slides[g.cover]);
  img.alt = "";
  img.draggable = false;
  card.append(img);
  deck.append(card);
  card.onclick = () => {
    if (current === i) location.href = $("#visit").href;
    else select(i);
  };
  const dot = document.createElement("button");
  dot.ariaLabel = "Show " + g.name;
  dot.onclick = () => select(i);
  steps.append(dot);
  return card;
});
function select(index) {
  const n = projects.length;
  current = (index + n) % n;
  const g = projects[current];
  stage.style.setProperty("--tint", g.color);
  cards.forEach((card, i) => {
    let distance = (i - current + n) % n;
    if (distance > n / 2) distance -= n;
    card.dataset.side = Math.sign(distance);
    card.inert = Math.abs(distance) > 1;
    card.ariaLabel = (distance ? "Show " : "Explore ") + projects[i].name;
    steps.children[i].setAttribute("aria-pressed", String(!distance));
  });
  $("#visit").textContent = g.name;
  $("#visit").href = g.href;
  $("#subhead").textContent = g.type + (g.note ? " · " + g.note : "");
}
$("#advance").onclick = () => select(current + 1);
$("#previous").onclick = () => select(current - 1);
stage.onkeydown = (e) => {
  if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
  e.preventDefault();
  select(current + (e.key === "ArrowRight" ? 1 : -1));
  cards[current].focus({ preventScroll: true });
};
let start;
deck.ontouchstart = (e) => {
  start = e.touches[0].clientX;
};
deck.ontouchend = (e) => {
  const dx = e.changedTouches[0].clientX - start;
  if (Math.abs(dx) > 45) {
    e.preventDefault();
    select(current - Math.sign(dx));
  }
};
if (
  matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)")
    .matches
) {
  deck.onpointermove = (e) => {
    const box = deck.getBoundingClientRect();
    deck.style.setProperty(
      "--lean",
      ((e.clientX - box.left - box.width / 2) * 7) / box.width + "deg",
    );
    deck.style.setProperty(
      "--pitch",
      ((box.top + box.height / 2 - e.clientY) * 7) / box.height + "deg",
    );
  };
  deck.onpointerleave = () => {
    deck.style.removeProperty("--lean");
    deck.style.removeProperty("--pitch");
  };
}
select(0);
if ($("#find").value) $("#directory").scrollIntoView({ behavior: "instant" });
