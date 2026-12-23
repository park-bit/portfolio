import * as T from "./assets/three.js";
import { projects, preview } from "./features.js";
import { catalog } from "./catalog.js";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)],
  groups = projects,
  slides = [],
  library = $("#library"),
  large = $("#large"),
  clamp = (v) => Math.max(0, Math.min(1, v));
let photo = 0;
function openPhoto(n) {
  photo = (n + slides.length) % slides.length;
  const s = slides[photo];
  $("#large img").src = s.src;
  $("#large img").alt = s.caption;
  $("#label").textContent =
    s.name + " / " + s.label + (s.demo ? " · Demo data" : "");
  $("#cap").textContent = s.caption;
  if (!large.open) large.showModal();
}
$("#back").onclick = () => openPhoto(photo - 1);
$("#forward").onclick = () => openPhoto(photo + 1);
$("#browse").onclick = () => library.showModal();
groups.forEach((g, i) => {
  let sec = document.createElement("section");
  sec.id = "work" + i;
  sec.dataset.repo = g.repo;
  sec.className = "panel";
  sec.innerHTML =
    "<div class=copy><small>0" +
    (i + 1) +
    " / " +
    g.type +
    (g.slides[0].demo ? " · Demo data" : "") +
    "</small><h2>" +
    g.name +
    "</h2><p>" +
    g.desc +
    '</p><a class=pill href="https://github.com/park-bit/' +
    g.repo +
    '">View source</a></div><div class=display><button class=shot aria-label="Inspect ' +
    g.name +
    ' screenshot"><img loading=lazy></button><div class=tools></div></div>';
  sec.style.setProperty("--tint", g.color);
  const entry = catalog.find((p) => p.name === g.name);
  const copy = sec.querySelector(".copy");
  const live = entry?.links.find(([label]) => label !== "GitHub");
  if (live) {
    const link = document.createElement("a");
    link.href = live[1];
    link.textContent = live[0];
    link.className = "secondary";
    copy.append(link);
  }
  const tags = document.createElement("div");
  tags.className = "stack";
  tags.textContent = entry?.tags.join("  /  ") || "";
  copy.querySelector("p").after(tags);
  $("#contact").before(sec);
  const start = slides.length,
    screen = sec.querySelector(".shot"),
    img = screen.firstElementChild;
  g.slides.forEach((s, j) => {
    slides.push({ ...s, name: g.name });
    let tab = document.createElement("button");
    tab.textContent = s.label;
    const thumb = new Image();
    thumb.alt = "";
    thumb.loading = "lazy";
    thumb.src = preview(s);
    tab.prepend(thumb);
    sec.querySelector(".tools").append(tab);
    tab.onclick = () => {
      img.src = preview(s);
      img.alt = s.caption;
      screen.onclick = () => openPhoto(start + j);
      for (let b of tab.parentElement.children) {
        b.classList.toggle("on", b === tab);
        b.setAttribute("aria-pressed", String(b === tab));
      }
    };
    if (j === g.cover) tab.click();
    let card = document.createElement("button");
    card.innerHTML = '<img loading=lazy alt="">' + g.name + " / " + s.label;
    card.firstChild.src = preview(s);
    card.onclick = () => openPhoto(start + j);
    $("#index").append(card);
  });
});
const sections = all("section"),
  last = sections.length - 1,
  names = ["Studio", ...groups.map((g) => g.name), "About"];
sections.forEach((s, i) => {
  let a = document.createElement("a");
  a.href = "#" + s.id;
  a.setAttribute("aria-label", names[i]);
  $("#dots").append(a);
});
let active = -1,
  target = 0,
  pos = 0,
  still = matchMedia("(prefers-reduced-motion: reduce)").matches,
  px = 0,
  py = 0;
function scroll() {
  const dist = sections.map((s) => s.getBoundingClientRect().top);
  let n = dist.findLastIndex((y) => y <= 0);
  n = Math.max(n, 0);
  target = n + (n === last ? 0 : clamp(-dist[n] / (dist[n + 1] - dist[n])));
  $("#progress").style.width = (target * 100) / last + "%";
  if (active !== Math.round(target)) {
    active = Math.round(target);
    $("#current").textContent = "0" + active + " / " + names[active];
    all("#dots a").forEach((a, i) => a.classList.toggle("on", active === i));
    $("#next").href = "#" + sections[(active + 1) % sections.length].id;
    $("#next").textContent = active === last ? "Top ↑" : "Scroll ↓";
  }
  sections.forEach((s, i) => {
    const amount = still
      ? 0
      : clamp(Math.abs(dist[i] / innerHeight) * 1.32 - 0.12);
    s.style.opacity = 1 - amount * 0.88;
    if (i > 0 && i < last)
      s.querySelector(".shot").style.transform =
        "rotateY(" + -amount * 20 + "deg) scale(" + (1 - 0.12 * amount) + ")";
  });
}
function mode() {
  $("#motion").textContent = still ? "Motion off" : "Motion on";
  document.documentElement.style.scrollBehavior = still ? "auto" : "smooth";
  scroll();
}
$("#motion").onclick = () => {
  still = !still;
  mode();
};
mode();
const linked = groups.findIndex((p) => p.repo === location.hash.slice(1));
if (linked >= 0) sections[linked + 1].scrollIntoView({ behavior: "instant" });
else if (location.hash === "#gallery") library.showModal();
else if (location.hash)
  document
    .getElementById(location.hash.slice(1))
    ?.scrollIntoView({ behavior: "instant" });
window.addEventListener("scroll", scroll, { passive: true });
window.onkeydown = (e) => {
  if ($("#commands").open) return;
  if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
  let d = e.key === "ArrowRight" ? 1 : -1;
  if (large.open) openPhoto(photo + d);
  else if (!library.open)
    sections[(active + d + sections.length) % sections.length].scrollIntoView();
};
window.onpointermove = (e) => {
  px = e.clientX / innerWidth - 0.5;
  py = e.clientY / innerHeight - 0.5;
};
function scene() {
  const renderer = new T.WebGLRenderer({
      canvas: $("#world"),
      antialias: true,
      powerPreference: "low-power",
    }),
    world = new T.Scene(),
    cam = new T.PerspectiveCamera(54, 1, 0.08, 100);
  world.background = new T.Color(0x0c0d0f);
  world.fog = new T.FogExp2(0x0c0d0f, 0.035);
  const cube = new T.BoxGeometry(),
    basic = (c) => new T.MeshBasicMaterial({ color: c }),
    dark = new T.MeshStandardMaterial({ color: 0x17181a, roughness: 0.65 }),
    stone = new T.MeshStandardMaterial({ color: 0x2f3032 }),
    edge = basic(0x88898b),
    white = basic(0xdedfe1);
  function mesh(geo, mat, x, y, z) {
    let o = new T.Mesh(geo, mat);
    o.position.set(x, y, z);
    world.add(o);
    return o;
  }
  function box(x, y, z, w, h, d, m) {
    let o = mesh(cube, m, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  world.add(new T.HemisphereLight(0xb3b4b6, 0x262729, 1.6));
  let sun = new T.DirectionalLight(0xb1b2b4, 2.2);
  sun.position.set(6, 10, -5);
  world.add(sun);
  let lamp = new T.PointLight(0x757678, 63, 19);
  world.add(lamp);
  const floor = new T.ShaderMaterial({
    vertexShader:
      "varying vec3 v;void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
    fragmentShader: `
varying vec3 v;
void main(){
vec2 p=v.xz;
float d=length(vec2(p.x-2.,mod(p.y+7.,14.)-7.));
float pool=exp(-d*.52);
vec2 line=abs(fract(p/2.+.5)-.5)/max(fwidth(p/2.),vec2(.0001));
float seam=1.-smoothstep(.1,.85,min(line.x,line.y));
float l=pow(max(0.,1.-abs(p.x-2.)/2.6),3.)*.23+pool*.72;
vec3 col=vec3(.029,.031,.034)+vec3(.33,.35,.37)*l;
col*=1.-.56*seam;
gl_FragColor=vec4(mix(col,vec3(.06,.065,.07),smoothstep(6.,34.,distance(cameraPosition,v))),1.);
}`,
  });
  box(0, -0.11, -7 * last, 32, 0.2, 14 * last + 60, floor);
  for (let i = 0; i < 4 * last + 12; i++) {
    let z = 14 - i * 3.5;
    for (let side of [-1, 1]) {
      box(side * 8, 5, z, 1.4, 10, 1.35, dark);
      box(
        side * 7.26,
        4.4,
        z - 0.59,
        0.045,
        8.8,
        0.045,
        i % 3 === 0 ? white : stone,
      );
      box(side * 9.3, 5, z, 1, 10, 3.55, stone);
      box(side * 6.9, 0.06, z, 0.04, 0.04, 3.5, edge);
      box(side * 5.3, 9.8, z, 7.8, 0.55, 1.4, dark);
      for (let k = 0; k < 3; k++)
        box(
          side * (6.15 + k * 0.39),
          0.15 * (k + 1),
          z,
          0.41,
          0.3 * (k + 1),
          3.51,
          dark,
        );
    }
    box(0, 10.5, z, 4, 0.1, 3.55, white);
  }
  for (let i = 0; i < sections.length; i++) {
    let z = -14 * i;
    for (let k = 0; k < 3; k++) {
      let disc = mesh(
        new T.CylinderGeometry(2.25 - k * 0.17, 2.25 - k * 0.17, 0.15, 96),
        dark,
        2,
        0.08 + k * 0.16,
        z,
      );
      mesh(
        new T.TorusGeometry(2.24 - k * 0.17, 0.014, 6, 100),
        k === 1 ? white : edge,
        2,
        0.15 + k * 0.16,
        z,
      ).rotation.x = Math.PI / 2;
    }
    mesh(new T.TorusGeometry(2.4, 0.032, 10, 128), white, 2, 8, z).rotation.x =
      Math.PI / 2;
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  let c = canvas.getContext("2d"),
    glow = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "#d6d7d9");
  glow.addColorStop(0.28, "#999a9c69");
  glow.addColorStop(1, "#8b8c8e00");
  c.fillStyle = glow;
  c.fillRect(0, 0, 128, 128);
  const spriteMat = new T.SpriteMaterial({
    map: new T.CanvasTexture(canvas),
    transparent: true,
    blending: T.AdditiveBlending,
    opacity: 0.15,
    depthWrite: false,
  });
  for (let i = 0; i < sections.length; i++) {
    let sp = new T.Sprite(spriteMat);
    sp.position.set(2, 3, -14 * i - 2);
    sp.scale.set(15, 14, 1);
    world.add(sp);
  }
  const depth = 8,
    shape = new T.Group();
  world.add(shape);
  const pattern = [
    "11110010000",
    "10001010000",
    "10001011110",
    "11110010001",
    "10000010001",
    "10000011110",
    "10000000000",
  ];
  let cells = [];
  pattern.forEach((r, j) =>
    [...r].forEach((v, i) => {
      if (v === "1") cells.push([i - 5, 3 - j]);
    }),
  );
  let positions = [],
    seeds = [];
  for (let [x, y] of cells)
    for (let u = 0; u < 8; u++)
      for (let v = 0; v < 8; v++)
        for (let w = 0; w < 12; w++) {
          if (w > 0 && w < 11 && u > 0 && u < 7 && v > 0 && v < 7) continue;
          positions.push(
            (x + (u - 3.5) / 8) * 0.39,
            (y + (v - 3.5) / 8) * 0.39,
            (w - 5.5) * 0.061,
          );
          seeds.push(Math.random(), Math.random(), Math.random());
        }
  let geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("seed", new T.Float32BufferAttribute(seeds, 3));
  let dots = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, amount: { value: 0 }, size: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 seed;uniform float time,amount,size;varying float lum;
void main(){vec3 p=position+amount*(seed-.5)*vec3(16.,10.,12.);
float pulse=sin(time*2.2+p.x*1.8-p.y+seed.y*.6);
lum=(.44+.29*pulse+.23*seed.x)*(.68+position.z)*(1.-amount);
vec4 view=modelViewMatrix*vec4(p,1.);
gl_Position=projectionMatrix*view;
gl_PointSize=clamp(size*(.85+.42*seed.z)*8./-view.z,1.,7.);}`,
    fragmentShader: `varying float lum;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.76,.80,.84,(1.-smoothstep(.25,.5,d))*lum);}`,
  });
  shape.add(new T.Points(geometry, dots));
  let prev = 0,
    rx = 0,
    ry = 0,
    t = 0,
    dirty = true;
  function size() {
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1340 / innerWidth, 1.65));
    renderer.setSize(innerWidth, innerHeight, false);
    scroll();
    dirty = true;
  }
  window.onresize = size;
  size();
  function loop(now) {
    requestAnimationFrame(loop);
    if (
      now - prev < 30 ||
      document.hidden ||
      document.querySelector("dialog[open]")
    )
      return;
    if (still && !dirty && pos === target && rx === 0 && ry === 0) return;
    let dt = Math.min(80, now - prev);
    prev = now;
    dirty = false;
    if (!still) t += dt * 0.001;
    pos = still ? target : pos + (target - pos) * (1 - Math.exp(-dt / 135));
    rx = still ? 0 : rx + (px - rx) * 0.09;
    ry = still ? 0 : ry + (py - ry) * 0.09;
    const mobile = cam.aspect < 0.9,
      z = -14 * pos,
      blend = Math.sin(pos * Math.PI),
      first = 1 - clamp(pos * 1.65);
    cam.position.set(
      (mobile ? 1 : 0) + blend * 3 + rx * 0.8,
      3.25 + blend * 0.6 + ry * 0.65,
      z + 8.6,
    );
    cam.lookAt(mobile ? 1.4 : -0.55, 3.1 + ry * 0.2, z - 1.3);
    lamp.position.set(2, 4.5, z + 1.6);
    shape.position.set(
      mobile ? 1.32 : 2,
      mobile ? 5.61 : 3.2 + 0.14 * Math.sin(t),
      0,
    );
    shape.scale.setScalar(mobile ? Math.min(0.52, cam.aspect * 0.99) : 0.91);
    shape.rotation.set(
      ry * 0.35,
      -0.28 + rx * 0.62 + Math.sin(t * 0.6) * 0.14,
      0,
    );
    shape.visible = first > 0;
    dots.uniforms.amount.value = (1 - first) ** 2;
    dots.uniforms.time.value = t;
    dots.uniforms.size.value = Math.max(
      2.2,
      renderer.domElement.height * 0.0048 * (mobile ? 0.68 : 1),
    );
    renderer.render(world, cam);
  }
  $("#motion").addEventListener("click", () => {
    dirty = true;
  });
  requestAnimationFrame(loop);
}
try {
  scene();
} catch (e) {
  console.warn(e);
}
