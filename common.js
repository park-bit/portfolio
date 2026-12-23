import { projects } from "./features.js";
import { catalog } from "./catalog.js";
const $ = (s) => document.querySelector(s);
function element(parent, tag, text, href) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (href) node.href = href;
  parent.append(node);
  return node;
}
const matches = (item, q) =>
  [item.name, ...item.tags, item.description]
    .join(" ")
    .toLowerCase()
    .includes(q.toLowerCase().trim());
if ($("#results")) {
  const field = $("#find"),
    category = $("#category"),
    results = $("#results");
  field.value = new URLSearchParams(location.search).get("q") || "";
  function render() {
    const entries = catalog.filter(
      (p) =>
        (category.selectedIndex === 0 || category.value === p.category) &&
        matches(p, field.value),
    );
    $("#count").textContent = entries.length
      ? entries.length + " of " + catalog.length + " entries"
      : "No matches. Try another name or clear the filters.";
    results.replaceChildren();
    for (const item of entries) {
      const article = element(results, "article", "");
      const featured = projects.find((g) => g.name === item.name);
      element(article, "small", item.category);
      element(article, "h2", item.name);
      element(article, "p", item.description);
      const tags = element(article, "div", "");
      for (const t of item.tags)
        element(tags, "button", t).onclick = () => {
          field.value = t;
          category.selectedIndex = 0;
          render();
          field.focus();
        };
      if (featured)
        element(article, "a", "Explore in 3D", "./#" + featured.repo);
      for (const [label, url] of item.links) element(article, "a", label, url);
    }
  }
  field.oninput = category.onchange = render;
  render();
}
if ($("#skills")) {
  const tags = catalog.flatMap((p) => p.tags);
  for (const t of [...new Set(tags)]
    .sort(
      (a, b) =>
        tags.filter((x) => x === b).length - tags.filter((x) => x === a).length,
    )
    .slice(0, 14))
    element($("#skills"), "a", t, "projects.html?q=" + encodeURIComponent(t));
  import("./activity.js").then(({ activity }) => {
    const summary =
      activity.reduce((n, d) => n + d[1], 0) +
      " contributions through " +
      activity.at(-1)[0];
    $("#stats").textContent = summary;
    for (const [date, n] of activity) {
      const dot = element($("#heat"), "i", "");
      dot.title = date + " · " + n + " contributions";
      dot.style.opacity = n ? Math.min(0.4 + n * 0.055, 1) : 0.1;
      dot.onpointerenter = dot.onclick = () =>
        ($("#day").textContent = dot.title);
    }
    fetch("https://api.github.com/users/park-bit")
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        if (u)
          $("#stats").textContent =
            u.public_repos +
            " public repositories · " +
            u.followers +
            " followers · " +
            summary;
      })
      .catch(() => {});
  });
}
const dlg = $("#commands"),
  input = $("#cmd"),
  out = $("#output");
const pages = [
  ["Studio", "./"],
  ["Projects", "projects.html"],
  ["Gallery", "./#gallery"],
  ["About", "about.html"],
  ["Résumé", "assets/resume.pdf"],
  ["GitHub", "https://github.com/park-bit"],
  ["Contact", "mailto:parthbhuskade@proton.me"],
];
function search() {
  const q = input.value.trim().toLowerCase();
  out.replaceChildren();
  for (const [name, url] of pages)
    if (name.toLowerCase().includes(q)) {
      element(out, "a", name, url).onclick = () => {
        dlg.close();
        if (name === "Gallery") $("#browse")?.click();
      };
    }
  if (q)
    for (const p of catalog.filter((p) => matches(p, q)).slice(0, 6))
      element(
        out,
        "a",
        p.name,
        "projects.html?q=" + encodeURIComponent(p.name),
      );
  if (!out.childElementCount)
    out.textContent = "Press Enter to run a command. Type help for a list.";
}
function open() {
  if (document.querySelector("dialog[open]")) return;
  input.value = "";
  search();
  dlg.showModal();
  input.focus();
}
$("#menu").onclick = open;
$("#closecmd").onclick = () => dlg.close();
input.oninput = search;
input.onkeydown = (e) => {
  if (e.key !== "Enter") return;
  switch (input.value.trim().toLowerCase()) {
    case "help":
      out.textContent =
        "Commands — whoami, projects, gallery, github, contact, clear, exit. Try coffee.";
      break;
    case "whoami":
      out.textContent = "Parth Bhuskade / park-bit · Developer based in India";
      break;
    case "coffee":
      out.textContent =
        "☕ Turning caffeine into models since the first import.";
      break;
    case "clear":
      out.replaceChildren();
      break;
    case "exit":
      dlg.close();
      break;
    default:
      if (out.firstElementChild) out.firstElementChild.click();
      else out.textContent = "Unknown command. Try help.";
  }
  input.select();
};
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    dlg.open ? dlg.close() : open();
  }
});
if (
  matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)")
    .matches
) {
  const dot = element(document.body, "div", "");
  dot.id = "cursor";
  document.addEventListener("pointermove", (e) => {
    dot.style.transform =
      "translate(" +
      e.clientX +
      "px," +
      e.clientY +
      "px) scale(" +
      (e.target.closest("a,button") ? 1.65 : 1) +
      ")";
  });
}
