import * as T from "./assets/three.js";

const { lerp, smoothstep } = T.MathUtils;
const { PI, sin, cos } = Math,
  tau = 2 * PI;
const ink = 0x15171a,
  graphite = 0x35373a,
  steel = 0x969899,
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
    : new T.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.31 });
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

const exhibits = {
  forwardclash(root, c, lit, animate) {
    const monitor = group(root, -1.35, 0.46, -0.5);
    monitor.rotation.y = 0.38;
    panel(monitor, 4.4, 2.83, 0.22, 0.16, steel);
    panel(monitor, 4.34, 2.77, 0.08, 0.15, ink, 0, 0, 0.13);
    box(monitor, 0.6, 0.85, 0.18, steel, 0, -1.77, 0);
    panel(monitor, 1.9, 1.12, 0.09, 0.1, steel, 0, -2.19, 0.13).rotation.x =
      -PI / 2;
    label(monitor, ">_", 0.92, c, -1.3, 0.55, 0.19);
    for (let i = 0; i < 5; i++)
      box(
        monitor,
        [2, 1.15, 1.65, 0.92, 1.6][i],
        0.049,
        0.023,
        i === 2 ? lit : steel,
        [-0.75, -1.18, -0.93, -1.29, -0.95][i],
        -0.17 - i * 0.18,
        0.18,
      );
    const phone = group(root, 2.33, -0.34, 1.25);
    phone.rotation.set(-0.13, -0.47, -0.13);
    panel(phone, 1.65, 3.32, 0.19, 0.24, steel);
    panel(phone, 1.58, 3.25, 0.045, 0.22, ink, 0, 0, 0.11);
    panel(phone, 1.42, 3.08, 0.02, 0.19, lit, 0, 0, 0.15);
    panel(phone, 0.46, 0.09, 0.03, 0.045, ink, 0, 1.36, 0.175);
    box(phone, 0.53, 0.036, 0.01, ink, 0, -1.38, 0.17);
    const badge = ring(phone, 0.42, 0.025, ink, 0, 0, 0.18);
    const arrow = label(phone, "↓", 0.72, ink, 0, 0, 0.2);
    animate((t, m, position) => {
      arrow.rotation.z = position * PI;
      badge.scale.setScalar(1 + 0.08 * sin(t * 4));
    });
    const route = line(
      root,
      [
        [-0.9, 0.4, 0.13],
        [0.1, 1.5, 1.5],
        [1.65, 1.85, 1.95],
        [2.6, 0.2, 1.9],
        [2.45, -0.33, 1.55],
      ],
      0.014,
      lit,
    );
    for (let i = 0; i < 6; i++) {
      const packet = box(root, 0.21, 0.21, 0.21, c);
      animate((t, m) => {
        const u = (t * 0.24 + i / 6 + 0.09) % 1;
        packet.position.copy(route.getPointAt(m ? 1 - u : u));
        packet.rotation.set(u * 4, u * 8, u * 2);
        packet.scale.setScalar(0.42 + sin(PI * u));
      });
    }
  },
  "skyline-index"(root, c, lit, animate) {
    root.rotation.set(0.47, -0.29, 0);
    root.position.y = -0.55;
    const hubs = [
      [0, 0, 0],
      [-3, 0, 1],
      [-1.7, 0, -2.4],
      [1.8, 0, -1.7],
      [3.3, 0, 0.1],
      [1.3, 0, 2.45],
      [-1.2, 0, 2.35],
    ];
    for (let i = -3; i <= 3; i++) {
      const w = 2 * Math.sqrt(13 - i * i);
      box(root, w, 0.013, 0.013, graphite, 0, -0.08, i);
      box(root, 0.013, 0.013, w, graphite, i, -0.08, 0);
    }
    for (const [i, point] of hubs.entries()) {
      const hub = group(root, ...point);
      disc(hub, i ? 0.16 : 0.32, 0.1, i ? steel : c);
      disc(hub, 0.09, 0.18, lit);
      ring(hub, i ? 0.27 : 0.46, 0.018, lit).rotation.x = PI / 2;
      if (!i) continue;
      for (const multi of [0, 1]) {
        const layer = group(root);
        const start = hubs[multi ? (i % 6) + 1 : 0];
        const curve = line(
          layer,
          [
            start,
            [
              (point[0] + start[0]) / 2,
              multi ? 1 : 1.25 + i * 0.24,
              (point[2] + start[2]) / 2,
            ],
            point,
          ],
          0.019,
          multi ? steel : lit,
        );
        const jet = ball(layer, 0.075, light(white));
        animate((t, m) => {
          layer.visible = !multi || !!m;
          jet.position.copy(
            curve.getPointAt((i * 0.21 + t * 0.2 + multi * 0.4) % 1),
          );
        });
      }
    }
  },
  profaq(root, c, lit, animate) {
    root.scale.setScalar(0.9);
    root.rotation.set(0.18, -0.47, -0.09);
    for (let i = 0; i < 4; i++) {
      const page = group(root);
      panel(page, 3.27, 4.03, 0.07, 0.12, i === 2 ? c : graphite);
      panel(page, 3.15, 3.91, 0.02, 0.08, i === 2 ? lit : ink, 0, 0, 0.052);
      const color = i === 2 ? ink : c;
      label(page, "PDF / 0" + (i + 1), 0.26, color, -0.63, 1.42, 0.073);
      for (let j = 0; j < 11; j++) {
        const width = [2.46, 2.1, 2.33, 1.5][j % 4];
        box(
          page,
          width,
          0.059,
          0.014,
          i === 2 ? graphite : j >= 4 && j <= 5 ? lit : steel,
          (width - 2.46) / 2,
          0.86 - j * 0.218,
          0.076,
        );
      }
      const scan = box(page, 2.76, 0.045, 0.028, lit, 0, 0, 0.12);
      animate((t, m, position) => {
        const order = lerp(i, [1, 2, 0, 3][i], position);
        const lift = i === 2 ? sin(position * PI) : 0;
        page.position.set(
          (order - 1.5) * 0.56 + lift,
          0.27 * (order - 1.5) + lift * 0.55 + 0.08 * sin(t * 1.4 + i),
          (0.5 - order / 3) * 3.5,
        );
        scan.visible = !order && !m;
        scan.position.y = -0.32 + 1.2 * cos(t * 2);
      });
    }
  },
  nephilis(root, c, lit, animate) {
    root.rotation.x = 0.22;
    const points = [
      [-2.48, -0.35, 0],
      [0, 1.64, -0.35],
      [2.48, -0.35, 0],
    ];
    for (const [i, pos] of points.entries()) {
      const node = group(root, ...pos);
      const core = solid(node, new T.IcosahedronGeometry(0.66), c);
      const shell = solid(
        node,
        new T.IcosahedronGeometry(0.99, 1),
        new T.MeshBasicMaterial({ color: c, wireframe: true }),
      );
      ring(node, 1.22, 0.017, steel).rotation.x = 1.22;
      animate((t, m) => {
        core.rotation.set(t * 0.24, i - t * 0.5, 0.2);
        shell.rotation.set(i + t * 0.13, t * 0.37, i);
        const idle = i === 1 && !m;
        core.material.color.set(idle ? graphite : c);
        shell.material.color.set(idle ? steel : c);
        node.scale.setScalar(idle ? 0.64 : 1);
      });
    }
    for (const m of [0, 1]) {
      const path = group(root);
      const curve = line(
        path,
        m ? points : [points[0], [0, -1.1, 1], points[2]],
        0.021,
        lit,
      );
      const msg = ball(path, 0.16, light(white));
      ring(msg, 0.25, 0.025, lit);
      animate((t, mode) => {
        path.visible = mode === m;
        msg.position.copy(curve.getPointAt((t * 0.24 + 0.33) % 1));
      });
    }
  },
  sqlide(root, c, lit, animate) {
    const db = group(root, -1.52, 0.11, -0.63);
    db.rotation.x = 0.38;
    for (let i = 0; i < 3; i++) {
      const disk = group(db, 0, 1.03 - i * 1.03, 0);
      disc(disk, 1.36, 0.85, graphite);
      disc(disk, 1.38, 0.055, lit, 0, 0.38, 0);
      disc(disk, 1.32, 0.052, steel, 0, 0.43, 0);
      disc(disk, 1.25, 0.04, ink, 0, 0.46, 0);
      const led = ball(disk, 0.054, lit, -0.52, 0, 1.26);
      animate((t) => {
        led.visible = sin(t * 3 + i) > -0.3;
        disk.position.y = 1.03 - i * 1.03 + 0.08 * sin(t * 2 + i);
      });
    }
    const view = group(root, 1.11, -0.33, 1.55);
    view.rotation.set(0.12, -0.42, 0);
    for (let i = 0; i <= 4; i++) {
      const row = group(view);
      panel(row, 4.28, 0.56, 0.085, 0.045, i ? ink : lit);
      const paid = i % 2 === 1;
      label(
        row,
        i
          ? "#0" + (136 + i) + "    " + (paid ? "  PAID" : "UNPAID")
          : "ORDER    STATUS",
        0.36,
        i ? (paid ? c : white) : ink,
        0,
        0,
        0.06,
      );
      animate((t, m, position) => {
        const scale = i && !paid ? 1 - smoothstep(position, 0, 0.6) : 1;
        row.visible = scale > 0;
        row.scale.setScalar(scale);
        row.position.y =
          1.43 -
          lerp(i, Math.ceil(i / 2), smoothstep(position, 0.5, 1)) * 0.68 +
          0.035 * sin(t * 2 + i);
      });
    }
  },
  kompose(root, c, lit, animate) {
    root.rotation.set(0.55, -0.23, 0);
    for (let i = -1; i <= 1; i++) {
      const fold = group(root, 2.03 * i, -0.66, 0);
      fold.rotation.z = (i === 0 ? -1 : 1) * 0.18;
      box(fold, 2.04, 0.1, 4.42, graphite);
      for (let j = -3; j <= 3; j++)
        box(fold, 2, 0.012, 0.018, steel, 0, 0.06, j * 0.57);
      for (let j = -1; j <= 1; j++)
        box(fold, 0.018, 0.012, 4.4, steel, j * 0.62, 0.06, 0);
    }
    const a = [-2.6, -0.29, 1.6],
      b = [2.56, -0.29, -1.55];
    for (const pos of [a, b]) {
      const pin = group(root, ...pos);
      disc(pin, 0.04, 0.97, lit, 0, 0.47, 0);
      ball(pin, 0.23, c, 0, 1, 0);
      ring(pin, 0.34, 0.025, lit).rotation.x = PI / 2;
    }
    const routes = [
      [a, [-1, -0.25, 0.9], [0.3, -0.25, -0.85], b],
      [a, [-1.58, -0.25, -1.34], [1.33, -0.25, 1.14], b],
      [a, [0, 2.38, 0], b],
    ];
    routes.forEach((points, i) => {
      const layer = group(root);
      const path = line(layer, points, i === 1 ? 0.093 : 0.04, lit);
      if (!i)
        for (let j = 1; j < 27; j++) {
          const track = box(layer, 0.42, 0.045, 0.055, white);
          track.position.copy(path.getPointAt(j / 27));
          track.lookAt(track.position.clone().add(path.getTangentAt(j / 27)));
        }
      const vehicle = group(layer);
      if (i === 2) {
        box(vehicle, 0.18, 0.18, 1.3, white);
        box(vehicle, 1.33, 0.07, 0.33, c);
        box(vehicle, 0.54, 0.09, 0.23, c, 0, 0, -0.54);
      } else {
        box(vehicle, 0.37, 0.34, i === 0 ? 1.15 : 0.6, c);
        box(vehicle, 0.39, 0.12, i === 0 ? 0.94 : 0.4, ink, 0, 0.04, 0);
        if (!i)
          for (const side of [-1, 1])
            box(vehicle, 0.39, 0.12, 0.04, ink, 0, 0.04, side * 0.54);
      }
      animate((t, mode) => {
        layer.visible = i === mode;
        const u = (t * 0.16 + 0.48) % 1;
        vehicle.position.copy(path.getPointAt(u));
        vehicle.position.y += 0.21;
        vehicle.quaternion.setFromUnitVectors(
          new T.Vector3(0, 0, 1),
          path.getTangentAt(u),
        );
      });
    });
  },
  antarixsh(root, c, lit, animate) {
    root.scale.setScalar(0.96);
    root.rotation.set(0.64, -0.82, 0);
    for (const side of [0, 1]) {
      const lane = group(root);
      box(lane, 1.72, 0.22, 6.8, ink);
      for (const x of [-0.82, 0.82])
        box(lane, 0.035, 0.025, 6.78, lit, x, 0.13, 0);
      for (let j = 0; j < 6; j++) {
        const gate = group(lane, 0, 0.15, 2.6 - j * 1.04);
        box(gate, 1.42, 0.04, 0.85, graphite);
        const check = label(gate, "0" + (j + 1), 0.39, white, 0, 0.04, 0);
        check.rotation.x = -PI / 2;
        const led = box(gate, 0.16, 0.04, 0.16, lit, 0.51, 0.047, 0);
        animate(
          (t) => (led.visible = ((0.5 + t * 0.17 - side * 0.2) % 1) * 6 > j),
        );
      }
      const runner = group(lane);
      box(runner, 1.8, 0.13, 0.14, lit, 0, 1.35, 0);
      for (const x of [-0.84, 0.84])
        box(runner, 0.12, 1.3, 0.14, c, x, 0.71, 0);
      label(runner, side ? "{}" : "</>", 0.56, c, 0, 0.78, 0);
      animate((t, m, position) => {
        lane.visible = !side || position > 0;
        lane.position.x = (side ? 1.03 : -1.03) * position;
        if (side) lane.scale.x = position;
        runner.position.z = 3.12 - 6.24 * ((0.5 + t * 0.17 - side * 0.2) % 1);
      });
    }
  },
  s0ulmon(root, c, lit, animate) {
    root.scale.setScalar(0.89);
    root.position.y = -0.22;
    root.rotation.set(0.24, -0.28, 0);
    for (let i = -1; i <= 1; i++) {
      const stand = group(root, i * 1.92, -0.65, 0);
      box(stand, 0.16, 1.39, 0.16, steel, 0, -0.58, 0);
      box(stand, 1.35, 0.12, 1.03, graphite, 0, -1.25, 0);
      const array = group(stand);
      array.rotation.x = -0.91;
      box(array, 1.86, 2.97, 0.1, steel);
      for (let x = 0; x < 4; x++)
        for (let y = 0; y < 6; y++) {
          const cell = box(
            array,
            0.42,
            0.45,
            0.04,
            ink,
            (x - 1.5) * 0.45,
            (y - 2.5) * 0.48,
            0.068,
          );
          animate((t, m) => {
            cell.material.emissive
              .set(c)
              .multiplyScalar(
                0.035 +
                  (0.5 + 0.5 * sin(t * 2 + x * 0.26 + i + y * 0.31)) *
                    (m === 1 ? 0.31 : 0.16),
              );
          });
        }
    }
    const sun = group(root);
    ball(sun, 0.6, lit);
    for (let j = 0; j < 3; j++)
      ring(sun, 0.74 + j * 0.13, 0.012, lit).rotation.y = j * 0.35;
    const arc = [];
    for (let i = 0; i <= 32; i++)
      arc.push([(i - 16) * 0.19, 2.03 - 0.006 * (i - 16) ** 2, -1.42]);
    line(root, arc, 0.012, steel);
    animate((t, m, position) => {
      const offset = (position - 1) * 12;
      sun.position.set(offset * 0.19, 2.03 - 0.006 * offset ** 2, -1.42);
      sun.scale.setScalar(1 + 0.04 * sin(t * 2));
      sun.rotation.y = sin(t * 0.65) * 0.42;
    });
  },
  entryclash(root, c, lit, animate) {
    root.rotation.set(0.24, -0.38, 0);
    for (const side of [-1, 1]) {
      const pack = group(root, side * 1.93, 1, 0);
      box(pack, 1.66, 1.47, 1.65, graphite);
      box(pack, 0.32, 1.49, 1.68, c);
      box(pack, 1.1, 0.56, 0.035, ink, 0, -0.17, 0.86);
      label(pack, ".whl", 0.35, c, 0, -0.17, 0.89);
      animate((t) => (pack.rotation.y = 0.28 * sin(t * 1.5 + side)));
      for (const i of [0, 1]) {
        const layer = group(root);
        const x = i ? side * 1.93 : 0;
        const route = line(
          layer,
          [
            [side * 1.93, 0.28, 0],
            [side * 1.93, -0.42, 0],
            [x, -1.32, 0],
          ],
          0.041,
          lit,
        );
        const particle = ball(layer, 0.11, light(white));
        if (i || side === 1) {
          panel(layer, 2.64, 0.83, 0.42, 0.1, i ? graphite : lit, x, -1.62, 0);
          label(layer, "dotenv", 0.48, i ? c : ink, x, -1.62, 0.26);
        }
        animate((t, m) => {
          layer.visible = i === m;
          particle.position.copy(route.getPointAt((t * 0.42 + 0.47) % 1));
        });
      }
    }
  },
  "scrawny-spend"(root, c, lit, animate) {
    root.scale.setScalar(0.93);
    root.rotation.x = -0.88;
    const colors = [c, 0xffdab2, 0xe56b38, 0x9b532b, 0x743a27];
    let start = 0;
    [0.34, 0.24, 0.19, 0.14, 0.09].forEach((amount, i) => {
      const end = start + amount * tau,
        mid = (start + end) / 2;
      const shape = new T.Shape();
      shape.absarc(0, 0, 2.55, start + 0.014, end - 0.014, false);
      shape.absarc(0, 0, 1.3, end - 0.014, start + 0.014, true);
      shape.closePath();
      const slice = solid(
        root,
        new T.ExtrudeGeometry(shape, {
          depth: 0.9,
          bevelThickness: 0.04,
          bevelSize: 0.027,
          bevelSegments: 3,
          curveSegments: 48,
        }),
        colors[i],
      );
      const percent = label(
        slice,
        Math.round(amount * 100) + "%",
        0.4,
        white,
        1.88 * cos(mid),
        1.88 * sin(mid),
        0.96,
      );
      animate((t, m, position) => {
        const gap = lerp(0.03, 0.52, position);
        percent.visible = position > 0.65;
        slice.position.set(
          gap * cos(mid),
          gap * sin(mid),
          -0.45 + position * (amount * 3 - 0.48) + 0.08 * sin(t * 1.7 + i),
        );
      });
      start = end;
    });
    ring(root, 2.94, 0.011, lit, 0, 0, -0.61);
    for (let j = 0; j < 60; j++) {
      const tick = box(
        root,
        0.018,
        j % 5 ? 0.08 : 0.21,
        0.018,
        j % 5 ? steel : lit,
        3.11 * sin((j * tau) / 60),
        3.11 * cos((j * tau) / 60),
        -0.61,
      );
      tick.rotation.z = (-j * tau) / 60;
    }
    animate((t) => (root.rotation.z = 0.24 * sin(t * 0.4)));
  },
  chain100(root, c, lit, animate) {
    root.rotation.set(0.16, -0.43, 0);
    root.scale.setScalar(0.9);
    root.position.y = -0.41;
    panel(root, 5.62, 3.52, 1.74, 0.33, graphite);
    panel(root, 5.53, 3.4, 0.16, 0.29, c, 0, 0, 0.89);
    panel(root, 4.04, 2.96, 0.21, 0.46, ink, -0.54, 0, 1.02);
    for (const x of [-1.92, 1.92]) {
      disc(root, 0.22, 0.48, ink, x, -1.9, 0);
      line(
        root,
        [
          [0, 1.8, 0],
          [x * 0.76, 3.14, 0],
        ],
        0.038,
        steel,
      );
      ball(root, 0.085, lit, x * 0.76, 3.14, 0);
    }
    disc(root, 0.39, 0.25, ink, 0, 1.83, 0);
    for (const y of [0.99, 0.18]) {
      const dial = group(root, 2.08, y, 1.04);
      disc(dial, 0.34, 0.26, ink).rotation.x = PI / 2;
      box(dial, 0.09, 0.54, 0.08, steel, 0, 0, 0.16);
      animate((t, m, position) => (dial.rotation.z = 0.37 + position * 1.15));
    }
    for (let j = 0; j < 6; j++)
      box(root, 0.68, 0.058, 0.06, ink, 2.09, -0.53 - j * 0.147, 0.986);
    const screen = group(root, -0.54, 0, 1.16);
    const news = group(screen),
      sport = group(screen),
      film = group(screen);
    label(news, "NEWS", 1.21, white, 0, 0.14, 0);
    box(news, 3.39, 0.15, 0.01, lit, 0, -0.55, 0);
    const ticker = box(news, 0.63, 0.15, 0.02, white, 0, -0.55, 0.01);
    label(sport, "2 : 1", 0.83, c, 0, 0.51, 0);
    box(sport, 3.48, 0.04, 0.02, steel, 0, -0.65, 0);
    const puck = ball(sport, 0.17, light(white));
    box(film, 3.46, 1.43, 0.02, lit);
    label(film, "CINEMA", 0.78, ink, 0, 0, 0.02);
    const reel = box(film, 0.025, 1.43, 0.03, white);
    animate((t, m) => {
      [news, sport, film].forEach((item, i) => (item.visible = i === m));
      ticker.position.x = 1.35 * sin(t * 2);
      puck.position.set(
        1.45 * sin(t * 2),
        -0.45 + 0.39 * Math.abs(cos(t * 4)),
        0.05,
      );
      reel.position.x = 1.64 * sin(t * 0.9);
    });
  },
  leettrack(root, c, lit, animate) {
    root.rotation.set(0.31, -0.45, 0);
    const counts = [2, 4, 3, 1, 5, 3, 6];
    let sum = 0;
    const tips = [];
    counts.forEach((n, i) => {
      sum += n;
      const totals = sum;
      const x = (i - 3) * 0.88;
      const bar = box(root, 0.69, 1, 0.76, i === 6 ? c : graphite, x, 0, 0);
      const cap = box(root, 0.69, 0.055, 0.76, lit, x, 0, 0);
      const day = label(root, "MTWTFSS"[i], 0.32, white, x, -2, 0.45);
      const mark = ball(root, 0.075, light(white));
      tips.push(mark.position);
      animate((t, m, position) => {
        const height = lerp(n / 6, totals / 24, position) * 3.23;
        bar.scale.y = height;
        bar.position.y = -1.66 + height / 2;
        cap.position.y = -1.66 + height;
        mark.position.set(x, cap.position.y + 0.41 + 0.065 * sin(t * 2 + i), 0);
        day.material.opacity = 0.75 + 0.25 * cos(t * 2 - i);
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
    animate(() => graph.geometry.setFromPoints(tips));
  },
};

export function mount(canvas, slug, accent, paused) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-4, 4, 3.03, -3.03, 0.1, 50);
  camera.position.z = 15;
  scene.add(new T.HemisphereLight(0xfffdf8, 0x85848c, 1.65));
  put(scene, new T.DirectionalLight(0xffffff, 2.45), 4, 7, 5);
  put(scene, new T.DirectionalLight(accent, 3.1), -4, 3, -4);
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
  const pointer = new T.Vector2();
  function draw() {
    position = lerp(previous, mode, smoothstep(t - changed, 0, 0.62));
    for (const update of updates) update(t, mode, position);
    pivot.rotation.y = 0.088 * sin(t * 0.67) + pointer.x;
    pivot.rotation.x = 0.04 * sin(t * 0.49) + pointer.y;
    pivot.position.y = 0.063 * sin(t * 1.26);
    renderer.render(scene, camera);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(w, h, false);
    draw();
  }
  function loop(now) {
    frame = requestAnimationFrame(loop);
    if (now - last < 32) return;
    t += Math.min((now - last) / 1000, 0.06);
    last = now;
    draw();
  }
  function schedule() {
    cancelAnimationFrame(frame);
    if (visible && !paused && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }
  canvas.addEventListener("pointermove", (e) => {
    if (paused || e.pointerType === "touch") return;
    pointer.set(
      (e.offsetX / canvas.clientWidth - 0.5) * 0.38,
      (e.offsetY / canvas.clientHeight - 0.5) * 0.3,
    );
  });
  canvas.addEventListener("pointerleave", () => {
    if (!paused) pointer.set(0, 0);
  });
  new ResizeObserver(resize).observe(canvas.parentElement);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(canvas);
  document.addEventListener("visibilitychange", schedule);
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
  };
}
