import * as T from "./assets/three.js";

const { lerp, smoothstep } = T.MathUtils;
const { PI, sin, cos } = Math,
  tau = 2 * PI;
const ink = 0x101112,
  graphite = 0x282a2c,
  steel = 0xa1a4a3,
  white = 0xfff7df;
const vec = (coords) => new T.Vector3(...coords);
function put(parent, object, x = 0, y = 0, z = 0) {
  parent.add(object);
  object.position.set(x, y, z);
  return object;
}
const group = (parent, ...xyz) => put(parent, new T.Group(), ...xyz);
function solid(parent, shape, color, ...xyz) {
  const material = color.isMaterial
    ? color
    : new T.MeshStandardMaterial({ color, roughness: 0.29, metalness: 0.67 });
  return put(parent, new T.Mesh(shape, material), ...xyz);
}
function light(color) {
  return new T.MeshBasicMaterial({ color });
}
function box(parent, w, h, d, color, ...xyz) {
  return solid(parent, new T.BoxGeometry(w, h, d), color, ...xyz);
}
// Bevel the enclosure while keeping a flat front for the display.
function panel(parent, w, h, d, r, color, ...xyz) {
  const a = w / 2,
    b = h / 2,
    s = new T.Shape();
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b);
  s.quadraticCurveTo(a, -b, a, -b + r);
  s.lineTo(a, b - r);
  s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b);
  s.quadraticCurveTo(-a, b, -a, b - r);
  s.lineTo(-a, -b + r);
  s.quadraticCurveTo(-a, -b, -a + r, -b);
  const bevel = Math.min(0.035, d / 3);
  const geometry = new T.ExtrudeGeometry(s, {
    depth: d - 2 * bevel,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
  });
  geometry.center();
  return solid(parent, geometry, color, ...xyz);
}
const disc = (parent, r, h, color, ...xyz) =>
  solid(parent, new T.CylinderGeometry(r, r, h, 56), color, ...xyz);
const ball = (parent, r, color, ...xyz) =>
  solid(parent, new T.SphereGeometry(r, 32, 20), color, ...xyz);
const ring = (parent, r, t, color, ...xyz) =>
  solid(parent, new T.TorusGeometry(r, t, 8, 100), color, ...xyz);
function line(parent, points, width, material) {
  const spline = new T.CatmullRomCurve3(points.map(vec));
  solid(parent, new T.TubeGeometry(spline, 64, width, 7), material);
  return spline;
}
function label(parent, str, size, color, x, y, z) {
  const surface = document.createElement("canvas"),
    ctx = surface.getContext("2d");
  surface.height = 128;
  surface.width = 80 * str.length;
  ctx.fillStyle = new T.Color(color).getStyle();
  ctx.font = "bold 108px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(str, surface.width / 2, 68);
  const map = new T.CanvasTexture(surface);
  map.colorSpace = T.SRGBColorSpace;
  return solid(
    parent,
    new T.PlaneGeometry((size * surface.width) / 128, size),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
}

// Softbox reflections, glows and contact shadows are generated locally.
function studioLight() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.scale(0.5, 0.5);
  ctx.fillStyle = "#202020";
  ctx.fillRect(0, 0, 512, 256);
  for (const [x, y, w, h, color] of [
    [0, 0, 512, 46, "#f8f8f8"],
    [0, 54, 512, 19, "#777777"],
    [35, 35, 65, 98, "#ffffff"],
    [320, 40, 15, 110, "#ffffff"],
    [380, 68, 65, 41, "#bbbbbb"],
    [395, 118, 44, 4, "#eeeeee"],
    [122, 87, 6, 78, "#eeeeee"],
    [180, 90, 77, 11, "#b2b2b2"],
    [0, 192, 512, 22, "#555555"],
  ]) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  const env = new T.CanvasTexture(canvas);
  env.mapping = T.EquirectangularReflectionMapping;
  env.colorSpace = T.SRGBColorSpace;
  return env;
}
function falloff() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const stop of [0, 0.14, 0.32, 0.53, 0.74, 1])
    gradient.addColorStop(stop, "rgba(255,255,255," + (1 - stop) ** 3 + ")");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}
function glow(parent, color, size, x = 0, y = 0, z = 0, intensity = 0.85) {
  const material = new T.SpriteMaterial({
    map: falloff(),
    color,
    opacity: intensity,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const sprite = put(parent, new T.Sprite(material), x, y, z);
  sprite.scale.set(size, size, 1);
  return sprite;
}
function plate(parent, w, d, h, color, x = 0, y = 0, z = 0, r = 0.14) {
  const pad = panel(parent, w, d, h, r, color, x, y, z);
  pad.rotation.x = -PI / 2;
  return pad;
}
function hoop(parent, r, width, color, x = 0, y = 0, z = 0) {
  const obj = ring(parent, r, width, color, x, y, z);
  obj.rotation.x = -PI / 2;
  return obj;
}
function repeated(parent, shape, color, count, layout) {
  const mesh = new T.InstancedMesh(
    shape,
    color.isMaterial
      ? color
      : new T.MeshStandardMaterial({ color, roughness: 0.39, metalness: 0.53 }),
    count,
  );
  const pose = new T.Object3D();
  for (let i = 0; i < count; i++) {
    layout(pose, i);
    pose.updateMatrix();
    mesh.setMatrixAt(i, pose.matrix);
  }
  parent.add(mesh);
  return mesh;
}
function graduations(parent, r, y, count, material, length = 0.16) {
  repeated(
    parent,
    new T.BoxGeometry(0.018, 0.024, length),
    material,
    count,
    (pose, i) => {
      const theta = (i * tau) / count;
      pose.position.set(r * sin(theta), y, r * cos(theta));
      pose.rotation.y = theta;
      pose.scale.z = i % 5 ? 0.5 : 1;
    },
  );
}
function pedestal(parent, r, y, lit) {
  disc(parent, r, 0.27, ink, 0, y - 0.14, 0);
  disc(parent, r + 0.01, 0.036, lit, 0, y - 0.19, 0);
  disc(parent, r + 0.016, 0.05, graphite, 0, y - 0.26, 0);
  hoop(parent, r - 0.04, 0.028, steel, 0, y, 0);
  graduations(parent, r - 0.23, y, 100, steel);
}
const forward = new T.Vector3(0, 0, 1);
function follow(obj, curve, u) {
  obj.position.copy(curve.getPointAt(u));
  obj.quaternion.setFromUnitVectors(forward, curve.getTangentAt(u));
}
function pulse(parent, curve, lit, animate, rate = 0.23, offset = 0) {
  const p = group(parent);
  ball(p, 0.066, light(white));
  glow(p, lit.color, 0.92);
  for (let j = 1; j <= 4; j++)
    ball(p, 0.055 - j * 0.009, lit, 0, 0, -j * 0.098);
  animate((t) => follow(p, curve, (offset + t * rate) % 1));
}
function aircraft(parent, lit) {
  const jet = group(parent);
  const body = ball(jet, 0.24, white);
  body.scale.set(1, 0.95, 5.6);
  const wing = (points, mat) => {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    const part = solid(
      jet,
      new T.ExtrudeGeometry(shape, {
        depth: 0.035,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 2,
      }),
      mat,
    );
    part.rotation.x = PI / 2;
    return part;
  };
  for (const side of [-1, 1]) {
    wing(
      [
        [0, 0.43],
        [side * 1.49, -0.43],
        [side * 1.5, -0.55],
        [0, -0.17],
      ],
      white,
    );
    wing(
      [
        [0, -0.75],
        [side * 0.64, -1.19],
        [side * 0.6, -1.31],
        [0, -1.08],
      ],
      steel,
    );
    const engine = disc(jet, 0.113, 0.44, steel, side * 0.58, -0.135, 0.14);
    engine.rotation.x = PI / 2;
    ring(jet, 0.103, 0.015, lit, side * 0.58, -0.135, 0.37);
    disc(jet, 0.081, 0.02, ink, side * 0.58, -0.135, 0.37).rotation.x = PI / 2;
    ball(jet, 0.046, lit, side * 1.48, 0, -0.48);
    for (let i = 0; i < 9; i++)
      ball(jet, 0.028, ink, side * 0.215, 0.067, 0.57 - i * 0.13);
  }
  box(jet, 0.065, 0.45, 0.32, lit, 0, 0.24, -1.07).rotation.x = -0.39;
  ball(jet, 0.15, ink, 0, 0.084, 1.03).scale.set(1, 0.53, 0.76);
  return jet;
}

const exhibits = {
  forwardclash(root, c, lit, animate) {
    root.rotation.set(0.32, -0.14, 0);
    root.position.x = 0.27;
    const laptop = group(root, -1.39, -1.18, -0.22);
    laptop.rotation.y = 0.37;
    plate(laptop, 4.13, 2.56, 0.135, steel, 0, 0, 0.39);
    plate(laptop, 4.1, 2.54, 0.055, graphite, 0, 0.081, 0.39);
    plate(laptop, 1.47, 0.72, 0.016, steel, 0, 0.119, 1.18, 0.07);
    repeated(laptop, new T.BoxGeometry(0.224, 0.042, 0.19), ink, 70, (p, i) =>
      p.position.set(
        ((i % 14) - 6.5) * 0.26,
        0.144,
        -0.53 + Math.floor(i / 14) * 0.265,
      ),
    );
    const lid = group(laptop, 0, 1.42, -1.05);
    lid.rotation.x = -0.16;
    panel(lid, 4.12, 2.65, 0.14, 0.16, steel);
    panel(lid, 4.06, 2.6, 0.038, 0.14, ink, 0, 0, 0.084);
    label(lid, "FORWARD / 01", 0.19, white, -1, 0.93, 0.117);
    label(lid, "Paired", 0.4, c, -1.06, 0.32, 0.117);
    for (let i = 0; i < 3; i++) {
      box(lid, 3.42, 0.016, 0.015, graphite, 0, -0.19 - i * 0.34, 0.12);
      box(
        lid,
        0.17,
        0.17,
        0.015,
        i ? steel : lit,
        -1.56,
        -0.36 - i * 0.34,
        0.123,
      );
      box(
        lid,
        1.25 - i * 0.18,
        0.048,
        0.015,
        steel,
        -0.64 - i * 0.09,
        -0.36 - i * 0.34,
        0.123,
      );
    }
    const phone = group(root, 2.16, 0, 0.81);
    phone.rotation.set(-0.42, -0.34, -0.12);
    panel(phone, 1.66, 3.39, 0.19, 0.26, steel);
    panel(phone, 1.61, 3.33, 0.046, 0.24, ink, 0, 0, 0.113);
    panel(phone, 1.45, 3.15, 0.026, 0.22, lit, 0, 0, 0.153);
    panel(phone, 0.44, 0.088, 0.023, 0.04, ink, 0, 1.38, 0.19);
    box(phone, 0.59, 0.034, 0.021, ink, 0, -1.41, 0.19);
    for (let i = 0; i < 3; i++)
      ring(phone, 0.39 + i * 0.093, 0.014, ink, 0, 0.01, 0.2);
    const arrow = label(phone, "↓", 0.65, ink, 0, 0, 0.22);
    label(phone, "LOCAL", 0.21, ink, 0, -1, 0.2);
    const route = line(
      root,
      [
        [-0.98, 0.38, -0.28],
        [-0.65, 1.97, 0.39],
        [1.15, 2.04, 1.13],
        [2.2, 0.12, 1.36],
      ],
      0.015,
      lit,
    );
    const packet = group(root);
    panel(packet, 0.8, 0.58, 0.09, 0.07, lit);
    panel(packet, 0.34, 0.2, 0.08, 0.036, lit, -0.205, 0.28, 0);
    box(packet, 0.6, 0.045, 0.015, ink, 0, -0.14, 0.063);
    glow(packet, c, 1.74);
    let phase = 0.51,
      prev = 0;
    animate((t, m, v) => {
      phase = (phase + (t - prev) * 0.29 * (1 - 2 * v) + 1) % 1;
      prev = t;
      packet.position.copy(route.getPointAt(phase));
      packet.rotation.set(
        -0.31,
        0.48 * sin(phase * tau),
        0.19 * cos(phase * PI),
      );
      packet.scale.setScalar(0.14 + 0.86 * sin(phase * PI));
      arrow.rotation.z = v * PI;
      phone.position.y = 0.08 * sin(1.9 * t);
    });
  },
  "skyline-index"(root, c, lit, animate) {
    root.rotation.set(0.46, -0.24, 0);
    root.position.y = -0.02;
    root.scale.setScalar(0.96);
    pedestal(root, 3.21, -0.95, lit);
    const field = group(root, 0, -0.91, 0);
    for (let j = 1; j <= 4; j++) hoop(field, j * 0.68, 0.009, graphite);
    for (let j = 0; j < 4; j++)
      box(field, 0.012, 0.01, 5.36, steel).rotation.y = (j * PI) / 4;
    const scan = group(field);
    box(scan, 0.017, 0.018, 2.76, lit, 0, 0.018, 1.38);
    animate((t) => (scan.rotation.y = t * 0.76));
    const ports = Array.from({ length: 7 }, (_, i) => [
      sin((i * tau) / 7) * 2.61,
      0,
      cos((i * tau) / 7) * 2.61,
    ]);
    disc(field, 0.38, 0.082, steel);
    hoop(field, 0.43, 0.04, lit);
    ports.forEach(([x, y, z], i) => {
      disc(field, 0.114, 0.12, lit, x, 0, z);
      glow(field, c, 0.82, x, 0.08, z);
      for (let j = 0; j < 2; j++) {
        const lines = group(field);
        const a = j ? ports[(i + 1) % 7] : [0, 0.06, 0];
        const path = line(
          lines,
          [
            a,
            [
              (x + a[0]) * 0.5,
              j ? 0.72 : 0.74 + (i % 3) * 0.29,
              (z + a[2]) * 0.5,
            ],
            [x, 0.08, z],
          ],
          0.016,
          j ? steel : lit,
        );
        pulse(lines, path, lit, animate, 0.21, i / 7);
        if (j)
          animate((t, m, v) => {
            lines.visible = v > 0.01;
            lines.scale.y = Math.max(0.01, v);
          });
      }
    });
    const jet = aircraft(root, lit);
    jet.scale.setScalar(1.19);
    animate((t, m, v) => {
      jet.position.set(0.25 * sin(t), 1.48 + 0.15 * cos(t * 1.4), -0.43);
      jet.rotation.set(
        -0.16,
        -0.68 + 0.26 * sin(t * 0.59) + v * 1.27,
        0.25 * sin(t * 0.7 + 0.5),
      );
    });
  },
  profaq(root, c, lit, animate) {
    root.rotation.set(0.22, -0.45, -0.06);
    root.scale.setScalar(0.9);
    root.position.y = -0.16;
    const stack = group(root, -0.4, 0, 0);
    for (let i = 0; i < 4; i++) {
      const doc = group(stack);
      const paper = i === 2 ? lit : graphite;
      const type = i === 2 ? ink : white;
      panel(doc, 3.18, 3.92, 0.15, 0.12, paper);
      panel(doc, 0.91, 0.41, 0.095, 0.06, paper, -0.93, 1.97, 0);
      panel(doc, 3.02, 3.74, 0.025, 0.075, i === 2 ? lit : ink, 0, 0, 0.092);
      label(doc, "0" + (i + 1), 0.21, type, -0.96, 2, 0.061);
      label(doc, "PDF / 0" + (i + 1), 0.32, type, -0.44, 1.35, 0.129);
      for (let j = 0; j < 11; j++) {
        const w = [2.48, 1.95, 2.27, 1.36][j % 4];
        box(
          doc,
          w,
          0.064,
          0.018,
          j === 4 || j === 5
            ? i === 2
              ? ink
              : lit
            : i === 2
              ? graphite
              : steel,
          (w - 2.47) / 2,
          0.86 - j * 0.214,
          0.121,
        );
      }
      animate((t, m, v) => {
        const rank = lerp(i, [1, 2, 0, 3][i], v),
          lift = i === 2 ? sin(PI * v) : 0;
        doc.position.set(
          (rank - 1.5) * 0.57 + lift * 1.47,
          0.19 * (rank - 1.5) + 0.04 * sin(t + i) + lift * 0.35,
          (1.5 - rank) * 0.92,
        );
        doc.rotation.z = -rank * 0.055;
      });
    }
    const lens = group(root, 0.79, 0.03, 2.16);
    ring(lens, 0.85, 0.09, steel);
    ring(lens, 0.756, 0.023, lit);
    const glass = disc(
      lens,
      0.75,
      0.08,
      new T.MeshStandardMaterial({
        color: c,
        transparent: true,
        opacity: 0.25,
        roughness: 0.08,
        metalness: 0.75,
      }),
    );
    glass.rotation.x = PI / 2;
    disc(lens, 0.134, 1.21, graphite, 0.91, -1, 0).rotation.z = 0.73;
    disc(lens, 0.148, 0.2, c, 0.661, -0.72, 0).rotation.z = 0.73;
    animate((t, m, v) => {
      lens.position.set(
        0.66 + 0.62 * sin(t * 1.28) - v * 0.59,
        0.21 + 0.55 * cos(t * 1.04),
        2.2,
      );
      lens.rotation.y = 0.44 + 0.14 * sin(t);
    });
  },
  nephilis(root, c, lit, animate) {
    root.rotation.x = 0.18;
    root.position.y = -0.22;
    const points = [
      [-2.3, -0.58, 0.25],
      [0, 1.39, -0.74],
      [2.3, -0.58, 0.25],
    ];
    for (const [i, xyz] of points.entries()) {
      const node = group(root, ...xyz);
      const core = solid(
        node,
        new T.IcosahedronGeometry(0.69, 1),
        new T.MeshStandardMaterial({
          color: c,
          emissive: c,
          emissiveIntensity: 0.18,
          roughness: 0.09,
          metalness: 0.87,
          flatShading: true,
        }),
      );
      const cage = solid(
        node,
        new T.IcosahedronGeometry(0.735, 1),
        new T.MeshBasicMaterial({ color: c, wireframe: true }),
      );
      const race = group(node);
      ring(race, 0.89, 0.053, steel);
      ring(race, 0.96, 0.014, lit);
      const orbit = group(node);
      ring(orbit, 1.13, 0.026, lit);
      ball(orbit, 0.105, light(white), 1.13, 0, 0);
      glow(orbit, c, 1.4, 1.13, 0, 0);
      glow(node, c, 2, 0, 0, 0.77, 0.38);
      animate((t, m, v) => {
        const power = i === 1 ? 0.54 + 0.46 * v : 1;
        node.scale.setScalar(power);
        node.position.y = xyz[1] + sin(t * 1.3 + i) * 0.11;
        core.rotation.set(t * 0.3, 0.39 * i + t * 0.38, t * 0.2);
        cage.rotation.copy(core.rotation);
        race.rotation.set(0.7 + 0.39 * sin(t + i), -0.6 + i * 0.77, t);
        orbit.rotation.set(0.7 * cos(t + i), 1.02 * sin(t * 0.7 + i), t * 1.24);
      });
    }
    for (let j = 0; j < 2; j++) {
      const path = group(root);
      const spline = line(
        path,
        j ? points : [points[0], [0, -1.31, 0.65], points[2]],
        0.025,
        lit,
      );
      pulse(path, spline, lit, animate, 0.23, 0.24);
      pulse(path, spline, lit, animate, 0.23, 0.68);
      animate((t, m, v) => {
        const a = j ? v : 1 - v;
        path.visible = a > 0.005;
        path.scale.setScalar(0.01 + 0.99 * a);
      });
    }
  },
  sqlide(root, c, lit, animate) {
    const drive = group(root, -1.51, 0.17, -0.43);
    drive.rotation.x = 0.44;
    for (let i = 0; i < 3; i++) {
      const disk = group(drive);
      disc(disk, 1.51, 0.83, graphite);
      disc(disk, 1.52, 0.057, steel, 0, 0.38, 0);
      disc(disk, 1.52, 0.04, lit, 0, -0.35, 0);
      disc(disk, 1.44, 0.05, ink, 0, 0.43, 0);
      hoop(disk, 1.21, 0.022, lit, 0, 0.46, 0);
      hoop(disk, 0.92, 0.06, graphite, 0, 0.46, 0);
      disc(disk, 0.41, 0.08, steel, 0, 0.46, 0);
      graduations(disk, 1.33, 0.46, 72, steel, 0.1);
      const indicators = group(disk);
      for (let j = 0; j < 4; j++)
        ball(
          indicators,
          0.037,
          j ? lit : light(white),
          1.51 * sin(j * 0.081),
          0,
          1.51 * cos(j * 0.081),
        );
      glow(indicators, c, 0.87, 0, 0, 1.51);
      animate((t, m, v) => {
        disk.position.y = (1 - i) * (1.06 + 0.21 * v) + 0.06 * sin(t * 2 + i);
        disk.rotation.y = -0.54 + 0.31 * sin(t * 1.7 - i * 0.43);
      });
    }
    const terminal = group(root, 1.16, -0.24, 1.73);
    terminal.rotation.set(0.17, -0.42, 0.013);
    panel(terminal, 4.03, 3.18, 0.15, 0.19, steel);
    panel(terminal, 3.96, 3.1, 0.06, 0.17, ink, 0, 0, 0.098);
    label(terminal, ">_ orders", 0.3, c, -0.8, 1.13, 0.14);
    for (let i = 0; i < 3; i++)
      ball(terminal, 0.046, i ? steel : lit, 1.57 - i * 0.18, 1.13, 0.153);
    box(terminal, 3.5, 0.013, 0.01, steel, 0, 0.87, 0.144);
    for (let i = 1; i <= 4; i++) {
      const row = group(terminal);
      const paid = i % 2;
      label(row, "#" + (136 + i), 0.33, white, -1.15, 0, 0.15);
      panel(
        row,
        1.39,
        0.343,
        0.035,
        0.08,
        paid ? lit : graphite,
        0.99,
        0,
        0.157,
      );
      label(
        row,
        paid ? "PAID" : "UNPAID",
        0.248,
        paid ? ink : white,
        0.99,
        0,
        0.187,
      );
      animate((t, m, v) => {
        const k = paid ? 1 : 1 - smoothstep(v, 0, 0.58);
        row.visible = k > 0;
        row.scale.setScalar(k);
        row.position.y =
          1.16 - lerp(i, Math.ceil(i / 2), smoothstep(v, 0.45, 1)) * 0.56;
      });
    }
  },
  kompose(root, c, lit, animate) {
    root.rotation.set(0.56, -0.22, 0);
    root.position.y = -0.27;
    plate(root, 5.84, 4.14, 0.4, graphite, 0, -0.59, 0, 0.44);
    plate(root, 5.81, 4.11, 0.05, lit, 0, -0.435, 0, 0.44);
    plate(root, 5.75, 4.05, 0.17, ink, 0, -0.34, 0, 0.44);
    const pathPoints = [
      [-2.25, 0.1, 1.29],
      [-1, 0.1, 0.55],
      [0.4, 0.1, -0.72],
      [2.24, 0.1, -1.29],
    ];
    for (const side of [-1, 1]) {
      const hill = group(root, side * -1.72, -0.24, side * -1.07);
      for (let i = 0; i < 3; i++) {
        const layer = disc(
          hill,
          0.98 - 0.21 * i,
          0.187,
          graphite,
          0,
          0.09 + i * 0.17,
          0,
        );
        layer.scale.z = 0.82;
      }
      for (let j = 0; j < 4; j++) {
        const tree = group(
          hill,
          0.44 * cos(j * 1.6),
          0.52,
          0.37 * sin(j * 1.6),
        );
        disc(tree, 0.04, 0.26, steel);
        solid(
          tree,
          new T.ConeGeometry(0.19, 0.65 + j * 0.076, 8),
          j % 2 ? 0x50625b : 0x87968a,
          0,
          0.33,
          0,
        );
      }
      const pin = group(root, ...pathPoints[side === 1 ? 3 : 0]);
      disc(pin, 0.33, 0.36, steel, 0, -0.17, 0);
      hoop(pin, 0.34, 0.03, lit);
      disc(pin, 0.035, 0.77, lit, 0, 0.4, 0);
      ring(pin, 0.21, 0.072, lit, 0, 0.94, 0);
      glow(pin, c, 1.45, 0, 0.94, 0);
    }
    const routes = [
      pathPoints,
      [pathPoints[0], [-0.98, 0.1, -0.51], [0.99, 0.1, 0.37], pathPoints[3]],
      [pathPoints[0], [0, 2.25, 0], pathPoints[3]],
    ];
    routes.forEach((points, i) => {
      const layer = group(root);
      const path = line(layer, points, [0.046, 0.112, 0.023][i], lit);
      if (!i)
        for (let j = 1; j < 26; j++) {
          const sleeper = box(layer, 0.44, 0.05, 0.089, steel);
          follow(sleeper, path, j / 26);
        }
      const car = group(layer);
      if (i === 2) aircraft(car, lit).scale.setScalar(0.51);
      else
        for (let j = 0; j < (i ? 1 : 2); j++) {
          const coach = group(car, 0, 0, i ? 0 : j * 0.77 - 0.38);
          plate(coach, 0.43, 0.73, 0.27, c, 0, 0, 0, 0.083);
          plate(coach, 0.39, 0.63, 0.09, ink, 0, 0.15, 0, 0.065);
          plate(coach, 0.36, i ? 0.32 : 0.56, 0.046, white, 0, 0.21, 0, 0.06);
          for (const side of [-1, 1])
            for (const z of [-0.22, 0.22])
              disc(coach, 0.102, 0.081, ink, side * 0.21, -0.12, z).rotation.z =
                PI / 2;
        }
      animate((t, m, v) => {
        const s = Math.max(0, 1 - Math.abs(i - v));
        layer.visible = s > 0.01;
        layer.scale.y = Math.max(0.01, s);
        const u = 0.5 + 0.35 * sin(t * 1.04);
        follow(car, path, u);
        car.position.y += 0.24;
        if (i) car.rotateY(PI * smoothstep(-cos(t * 1.04), -0.22, 0.22));
        car.scale.setScalar(s);
      });
    });
  },
  antarixsh(root, c, lit, animate) {
    root.rotation.set(0.59, -0.79, 0);
    root.position.y = -0.39;
    root.scale.setScalar(0.91);
    for (let i = 0; i < 2; i++) {
      const lane = group(root);
      const tone = i ? light(white) : lit;
      plate(lane, 1.71, 6.42, 0.32, graphite, 0, -0.2, 0, 0.19);
      plate(lane, 1.61, 6.22, 0.095, ink);
      for (const side of [-1, 1]) {
        box(lane, 0.031, 0.036, 5.85, tone, side * 0.75, 0.087, 0);
        repeated(
          lane,
          new T.BoxGeometry(0.111, 0.025, 0.047),
          steel,
          30,
          (obj, j) => obj.position.set(side * 0.613, 0.081, 2.9 - j * 0.2),
        );
      }
      const flags = [];
      for (let j = 0; j < 6; j++) {
        const gate = group(lane, 0, 0.081, 2.51 - j);
        plate(gate, 1.02, 0.88, 0.047, graphite, 0, 0, 0, 0.06);
        label(gate, "0" + (j + 1), 0.37, white, 0, 0.034, 0).rotation.x =
          -PI / 2;
        flags.push(box(gate, 0.85, 0.034, 0.052, tone, 0, 0.046, 0.34));
      }
      const finish = group(lane, 0, 0, -2.96);
      for (const side of [-1, 1])
        box(finish, 0.109, 1.24, 0.13, steel, 0.75 * side, 0.6, 0);
      panel(finish, 1.69, 0.39, 0.13, 0.06, tone, 0, 1.22, 0);
      label(finish, "PASS", 0.31, ink, 0, 1.22, 0.085);
      const runner = group(lane);
      plate(runner, 1.19, 0.75, 0.19, steel);
      panel(runner, 1.22, 0.83, 0.16, 0.123, ink, 0, 0.48, 0);
      label(runner, i ? "{ }" : "</>", 0.48, i ? white : c, 0, 0.48, 0.11);
      box(runner, 1.03, 0.05, 0.08, tone, 0, 0.079, 0.31);
      glow(runner, tone.color, 1.53, 0, 0.08, 0.45);
      animate((t, m, v) => {
        lane.visible = !i || v > 0.01;
        lane.scale.x = i ? v : 1;
        lane.position.x = (i ? 1 : -1) * v * 0.94;
        const u = (0.448 + t * 0.146 - i * 0.209) % 1;
        runner.position.set(
          0.049 * sin(t * 4),
          0.31 + 0.046 * cos(t * 2),
          2.87 - u * 5.61,
        );
        flags.forEach((flag, j) => (flag.visible = j < 6 * u));
      });
    }
  },
  s0ulmon(root, c, lit, animate) {
    root.rotation.set(0.29, -0.39, 0);
    root.position.y = -0.16;
    root.scale.setScalar(0.945);
    plate(root, 5.51, 2.84, 0.3, graphite, 0, -1.55, 0, 0.36);
    plate(root, 5.47, 2.8, 0.044, lit, 0, -1.45, 0, 0.34);
    plate(root, 5.37, 2.72, 0.12, ink, 0, -1.38, 0, 0.33);
    for (let i = -1; i <= 1; i++) {
      const frame = group(root, 1.62 * i, -0.58, 0);
      disc(frame, 0.15, 0.88, steel, 0, -0.4, 0);
      disc(frame, 0.39, 0.13, graphite, 0, -0.67, 0);
      const array = group(frame);
      box(array, 1.53, 2.35, 0.104, steel);
      const cells = repeated(
        array,
        new T.BoxGeometry(0.337, 0.344, 0.052),
        0x292b2e,
        24,
        (p, j) =>
          p.position.set(
            ((j % 4) - 1.5) * 0.371,
            (Math.floor(j / 4) - 2.5) * 0.376,
            0.073,
          ),
      );
      repeated(array, new T.BoxGeometry(0.006, 2.25, 0.01), steel, 8, (p, j) =>
        p.position.set((j - 3.5) * 0.186, 0, 0.105),
      );
      const reflection = box(array, 1.45, 0.026, 0.018, lit, 0, 0, 0.12);
      animate((t, m, v) => {
        array.rotation.set(-0.78, -0.28 + 0.28 * v, 0.013);
        reflection.position.y = 1.11 * sin(t * 1.6 + 0.62 * i);
        cells.material.emissive
          .set(c)
          .multiplyScalar(
            0.04 + 0.17 * (1 - Math.abs(v - 1)) + 0.014 * sin(t * 2 + i),
          );
      });
    }
    const sun = group(root);
    ball(sun, 0.499, light(0xffe089));
    glow(sun, c, 3.68, 0, 0, 0.53, 1.33);
    for (let i = 0; i < 2; i++) ring(sun, 0.57 + i * 0.123, 0.011, lit);
    repeated(sun, new T.BoxGeometry(0.02, 0.123, 0.02), lit, 24, (p, j) => {
      p.position.set(
        0.819 * sin((j * tau) / 24),
        0.819 * cos((j * tau) / 24),
        0,
      );
      p.rotation.z = (-j * tau) / 24;
    });
    const path = (x) => [x, 1.62 - 0.165 * x * x, -0.78];
    line(
      root,
      Array.from({ length: 31 }, (_, i) => path((i - 15) * 0.18)),
      0.012,
      steel,
    );
    const rays = put(root, new T.PointLight(c, 7, 6));
    animate((t, m, v) => {
      sun.position.set(...path((v - 1) * 2.17));
      sun.rotation.z = t * 0.23;
      rays.position.copy(sun.position);
      rays.position.z += 0.9;
    });
  },
  entryclash(root, c, lit, animate) {
    root.rotation.set(0.34, -0.32, 0);
    for (const side of [-1, 1]) {
      const pack = group(root, side * 1.75, 1.22, 0);
      box(pack, 1.64, 1.34, 1.55, graphite);
      box(pack, 1.66, 0.074, 1.571, lit, 0, 0.43, 0);
      box(pack, 1.74, 0.26, 1.65, steel, 0, 0.615, 0);
      box(pack, 0.32, 1.46, 1.681, c, 0, 0.051, 0);
      panel(pack, 1.27, 0.64, 0.04, 0.067, ink, 0, -0.1, 0.86);
      label(pack, ".whl", 0.363, c, 0, 0.015, 0.89);
      repeated(
        pack,
        new T.BoxGeometry(0.04, 0.123, 0.013),
        white,
        19,
        (p, j) => {
          p.position.set((j - 9) * 0.047, -0.264, 0.892);
          p.scale.x = 0.29 + ((j * 7) % 13) / 17;
        },
      );
      for (let j = 0; j < 2; j++) {
        const link = group(root);
        const x = j ? side * 1.74 : 0;
        const path = line(
          link,
          [
            [side * 1.75, 0.6, 0],
            [side * 1.75, -0.31, 0],
            [x, -1.33, 0.15],
          ],
          0.052,
          lit,
        );
        pulse(link, path, lit, animate, 0.36, 0.55);
        if (j || side === 1) {
          const command = group(link, x, -1.51, 0.15);
          panel(command, 2.77, 0.91, 0.57, 0.17, steel);
          panel(command, 2.68, 0.82, 0.062, 0.13, j ? ink : lit, 0, 0, 0.31);
          label(
            command,
            j ? "dotenv" : "! dotenv",
            0.44,
            j ? c : ink,
            0,
            0,
            0.36,
          );
          glow(command, c, 1.75, 0, 0.54, 0.32, 0.6);
        }
        animate((t, m, v) => {
          const a = j ? v : 1 - v;
          link.visible = a > 0.007;
          link.scale.setScalar(a);
          link.position.y = 0.52 * (1 - a);
        });
      }
      animate((t) => {
        pack.rotation.y = side * 0.17 + 0.184 * sin(t * 1.32);
        pack.position.y = 1.22 + 0.11 * sin(t * 1.67 + side);
      });
    }
  },
  "scrawny-spend"(root, c, lit, animate) {
    root.rotation.set(0.69, 0, 0);
    root.scale.setScalar(0.93);
    pedestal(root, 2.88, -0.81, lit);
    const coin = group(root, 0, 0.49, 0);
    disc(coin, 0.991, 0.4, c);
    disc(coin, 0.879, 0.411, graphite);
    hoop(coin, 0.897, 0.032, lit, 0, 0.21);
    graduations(coin, 0.967, 0.216, 54, ink, 0.058);
    label(coin, "₹", 1.3, c, 0, 0.224, 0).rotation.x = -PI / 2;
    animate((t) => {
      coin.position.y = 0.48 + 0.11 * sin(t * 1.53);
      coin.rotation.set(0.27, 0.25 * sin(t * 0.77), 0.07 * cos(t * 1.67));
    });
    const chart = group(root);
    chart.rotation.x = -PI / 2;
    let from = 0;
    [0.34, 0.24, 0.19, 0.14, 0.09].forEach((part, i) => {
      const to = from + part * tau,
        angle = (to + from) / 2;
      const shape = new T.Shape();
      shape.absarc(0, 0, 2.39, from + 0.02, to - 0.02, false);
      shape.absarc(0, 0, 1.21, to - 0.02, from + 0.02, true);
      shape.closePath();
      const segment = solid(
        chart,
        new T.ExtrudeGeometry(shape, {
          depth: 0.885,
          bevelThickness: 0.048,
          bevelSize: 0.036,
          bevelSegments: 4,
          curveSegments: 48,
        }),
        [c, 0xffe3b0, 0xff883f, 0xa54f26, 0x934534][i],
      );
      const pct = label(
        segment,
        Math.round(part * 100) + "%",
        0.393,
        i < 2 ? ink : white,
        1.81 * cos(angle),
        1.81 * sin(angle),
        0.95,
      );
      animate((t, m, v) => {
        const k = smoothstep(v, i * 0.088, 0.64 + i * 0.088);
        const r = 0.044 + 0.53 * k;
        pct.visible = k > 0.45;
        segment.position.set(
          r * cos(angle),
          r * sin(angle),
          -0.687 + k * part * 2.66 + 0.049 * sin(t * 1.62 + i),
        );
      });
      from = to;
    });
  },
  leettrack(root, c, lit, animate) {
    root.rotation.set(0.27, -0.42, 0);
    plate(root, 6.3, 1.99, 0.31, graphite, 0, -1.7, 0, 0.2);
    plate(root, 6.28, 1.96, 0.044, lit, 0, -1.79, 0, 0.2);
    const totals = [2, 4, 3, 1, 5, 3, 6];
    const tips = [];
    let sum = 0;
    totals.forEach((value, i) => {
      sum += value;
      const count = sum,
        x = (i - 3) * 0.824;
      const bar = group(root, x, -1.52, 0);
      plate(bar, 0.666, 0.74, 1, i === 6 ? c : graphite, 0, 0.5, 0, 0.063);
      const cap = group(root, x, 0, 0);
      plate(cap, 0.676, 0.75, 0.067, lit, 0, 0, 0, 0.057);
      glow(cap, c, 0.87, 0, 0.05, 0.39, 0.49);
      label(root, "MTWTFSS"[i], 0.322, white, x, -1.696, 1.006);
      const dot = ball(root, 0.081, light(white));
      tips.push(dot.position);
      const labelDay = label(cap, String(value), 0.311, white, 0, 0.68, 0.08);
      const labelSum = label(cap, String(count), 0.311, white, 0, 0.68, 0.08);
      animate((t, m, v) => {
        const k = smoothstep(v, i * 0.047, 0.71 + i * 0.047);
        const h = lerp(value / 6, count / 24, k) * 2.83;
        bar.scale.y = h;
        cap.position.y = h - 1.51;
        labelDay.visible = k < 0.5;
        labelSum.visible = !labelDay.visible;
        dot.position.set(x, cap.position.y + 0.31, 0);
      });
    });
    const graph = put(
      root,
      new T.Line(
        new T.BufferGeometry().setFromPoints(tips),
        new T.LineBasicMaterial({ color: c }),
      ),
    );
    graph.frustumCulled = false;
    const tracker = group(root);
    ball(tracker, 0.096, lit);
    glow(tracker, c, 1.22);
    animate((t) => {
      graph.geometry.setFromPoints(tips);
      const step = (t * 1.44 + 1.51) % 6;
      const j = Math.floor(step);
      tracker.position.lerpVectors(tips[j], tips[j + 1], step - j);
    });
  },
};

// Reuse one WebGL context across every preview in the gallery.
export function createStudio(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const env = studioLight();
  return function display(slug, accent, paused, preview = false) {
    const scene = new T.Scene();
    scene.environment = env;
    const camera = new T.OrthographicCamera(-4, 4, 3.03, -3.03, 0.1, 50);
    camera.position.z = 15;
    scene.add(new T.HemisphereLight(0xfffdf9, 0x868686, 1.65));
    put(scene, new T.DirectionalLight(0xfffaf5, 2.55), 4, 7, 5);
    put(scene, new T.DirectionalLight(accent, 3.28), -4, 3, -4);
    const pivot = group(scene),
      root = group(pivot);
    const updates = [];
    exhibits[slug](root, accent, light(accent), (fn) => updates.push(fn));
    let mode = 0,
      previous = 0,
      position = 0,
      changed = 0,
      t = 0,
      last = 0,
      frame,
      visible = false;
    const target = new T.Vector2(),
      tilt = new T.Vector2();
    let drag;
    const events = new AbortController();
    const listen = (node, event, fn) =>
      node.addEventListener(event, fn, { signal: events.signal });
    function draw() {
      position = lerp(previous, mode, smoothstep(t - changed, 0, 0.78));
      for (const update of updates) update(t, mode, position);
      pivot.rotation.y = 0.104 * sin(t * 0.69) + tilt.x;
      pivot.rotation.x = 0.041 * sin(t * 0.51) + tilt.y;
      pivot.position.y = 0.065 * sin(t * 1.18);
      pivot.scale.setScalar(1 - 0.13 * Math.min(1, tilt.length() * 1.45));
      renderer.render(scene, camera);
    }
    function resize() {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      renderer.setPixelRatio(
        Math.min(preview ? 1.35 : 2, window.devicePixelRatio, 1350 / w),
      );
      renderer.setSize(w, h, false);
      draw();
    }
    function loop(now) {
      frame = requestAnimationFrame(loop);
      if (now - last < 32) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      t += dt;
      last = now;
      tilt.lerp(target, 1 - Math.exp(-dt * 9));
      draw();
    }
    function schedule() {
      cancelAnimationFrame(frame);
      if (visible && !paused && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    }
    if (!preview) {
      listen(canvas, "pointerdown", (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        canvas.setPointerCapture(e.pointerId);
        drag = { x: e.clientX, y: e.clientY };
      });
      listen(canvas, "pointermove", (e) => {
        if (!e.isPrimary) return;
        if (drag) {
          target.set(
            T.MathUtils.clamp(
              ((e.clientX - drag.x) / canvas.clientWidth) * 2.4,
              -1,
              1,
            ),
            T.MathUtils.clamp(
              (e.clientY - drag.y) / canvas.clientHeight,
              -0.38,
              0.38,
            ),
          );
          if (paused) {
            tilt.copy(target);
            draw();
          }
        } else if (!paused && e.pointerType !== "touch") {
          target.set(
            (e.offsetX / canvas.clientWidth - 0.5) * 0.35,
            (e.offsetY / canvas.clientHeight - 0.5) * 0.23,
          );
        }
      });
      listen(canvas, "lostpointercapture", () => {
        drag = null;
        target.set(0, 0);
      });
      listen(canvas, "pointerleave", () => {
        if (!drag) target.set(0, 0);
      });
      listen(canvas, "keydown", (e) => {
        const steps = {
          ArrowLeft: [-0.21, 0],
          ArrowRight: [0.21, 0],
          ArrowUp: [0, -0.11],
          ArrowDown: [0, 0.11],
          Home: [0, 0],
        };
        if (!Object.hasOwn(steps, e.key)) return;
        e.preventDefault();
        const [dx, dy] = steps[e.key];
        if (e.key === "Home") target.set(0, 0);
        else
          target.set(
            T.MathUtils.clamp(target.x + dx, -1, 1),
            T.MathUtils.clamp(target.y + dy, -0.38, 0.38),
          );
        if (paused) {
          tilt.copy(target);
          draw();
        }
      });
      listen(canvas, "blur", () => target.set(0, 0));
    }
    const resizer = new ResizeObserver(resize);
    resizer.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(canvas);
    listen(document, "visibilitychange", schedule);
    resize();
    return {
      select(index) {
        previous = paused ? index : position;
        changed = t;
        mode = index;
        draw();
      },
      pause(value) {
        paused = value;
        if (paused) {
          previous = mode;
          draw();
        }
        schedule();
      },
      dispose() {
        cancelAnimationFrame(frame);
        events.abort();
        observer.disconnect();
        resizer.disconnect();
        scene.traverse((obj) => {
          obj.geometry?.dispose();
          obj.material?.map?.dispose();
          obj.material?.dispose();
          if (obj.isInstancedMesh) obj.dispose();
        });
        renderer.renderLists.dispose();
      },
    };
  };
}
export function mount(canvas, slug, accent, paused) {
  return createStudio(canvas)(slug, accent, paused);
}
