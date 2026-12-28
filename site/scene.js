/* The room behind the menu. Plain WebGL2, no libraries.
   Every object is built here from boxes, cylinders and tubes; nothing is loaded except fonts. */
(function () {
  'use strict';

  /* ---------- maths ---------- */
  const { sin, cos, tan, PI, max, min, hypot, exp, abs, round } = Math;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = v => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  function mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  function trs(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const a = cos(ry), b = sin(ry), c = cos(rx), d = sin(rx), e = cos(rz), f = sin(rz);
    // Ry * Rx * Rz
    return [a * e + b * d * f, c * f, -b * e + a * d * f, 0,
      -a * f + b * d * e, c * e, b * f + a * d * e, 0,
      b * c, -d, a * c, 0, x, y, z, 1];
  }
  const tp = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
  const tn = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
  function lookAt(e, t) {
    const z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
  }
  function persp(fov, asp, n, f, sx, sy) {
    const t = 1 / tan(fov / 2);
    return [t / asp, 0, 0, 0, 0, t, 0, 0, -sx, -sy, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
  }
  function ortho(w, h, n, f) { return [1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]; }

  /* ---------- label atlas: one canvas, brightness only ---------- */
  const A = 2048;
  const R = {
    white: [4, 4, 8, 8], globe: [0, 32, 1024, 512], crt: [1040, 32, 640, 480], sign: [0, 560, 1024, 420],
    cal: [1040, 530, 400, 480], doc: [1460, 530, 300, 420], cv: [1770, 530, 270, 380], lap: [0, 1000, 640, 400],
    phone: [650, 1000, 220, 440], play: [880, 1020, 270, 180], news: [880, 1210, 150, 210], page: [1160, 1020, 280, 380], docl: [880, 1450, 300, 64], calc: [1450, 1020, 260, 400], rcpt: [1720, 1020, 200, 640],
    solar: [0, 1410, 512, 320], dial: [520, 1460, 256, 256], keys: [520, 1720, 240, 300], tag: [0, 1740, 240, 120], drawer: [250, 1740, 200, 80],
    profaqlm: [1700, 32, 300, 220], runnerup: [1700, 268, 300, 220]
  };
  const TOOLS = ['SsupWoofer', "That's What I Like", 'ELstrm', 'BingeRecc', 'Wyvern', 'PasMa', 'Flask Namecard', 'Minecraft bot', 'consistent', 'dsASAP'];
  const PATCHES = ['Stash', 'zapfast', 'RushMark', 'supoclip', 'AudioPlayback', 'Awesome HN'];
  [...TOOLS, ...PATCHES].forEach((_, i) => { R['plate' + i] = [800 + (i % 5) * 240, 1700 + (i / 5 | 0) * 46, 232, 42]; });

  function drawAtlas(size) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const c = cv.getContext('2d'); c.scale(size / A, size / A);
    const g = v => { const n = round(v * 255); return `rgb(${n},${n},${n})`; };
    const at = (k, bg, fn) => { const r = R[k]; c.save(); c.beginPath(); c.rect(...r); c.clip(); c.translate(r[0], r[1]); c.fillStyle = g(bg); c.fillRect(0, 0, r[2], r[3]); fn(r[2], r[3]); c.restore(); };
    const font = (px, w = 700) => { c.font = `${w} ${px}px Rajdhani, sans-serif`; };
    c.fillStyle = '#000'; c.fillRect(0, 0, A, A);
    c.fillStyle = '#fff'; c.fillRect(0, 0, 24, 24);

    at('globe', .13, (w, h) => {
      c.fillStyle = g(1);
      (window.LAND || []).forEach(([lat, count, ...runs]) => {
        const sq = 1 / max(.2, cos(lat * PI / 180));
        for (let i = 0; i < runs.length; i += 2) for (let k = 0; k < runs[i + 1]; k++) {
          const lon = 360 * (runs[i] + k) / count;
          c.fillRect(lon / 360 * w - 1.1 * sq, (90 - lat) / 180 * h - 1.1, 2.2 * sq, 2.2);
        }
      });
    });
    at('crt', .05, (w, h) => {
      font(44); c.fillStyle = g(1); c.textBaseline = 'top';
      ['$ entryclash wheelhouse/', 'dotenv', '   dotenv-cli==3.4.1', '   python-dotenv==1.0.1', '', 'Conflicting commands: 1'].forEach((t, i) => { c.fillStyle = g(i === 0 || i === 5 ? 1 : .62); c.fillText(t, 38, 48 + i * 62); });
      c.fillRect(38, 48 + 6 * 62, 26, 40);
    });
    at('sign', 0, (w, h) => {
      c.font = '700 390px "Rajdhani Parth", Rajdhani, "Nirmala UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      const m = c.measureText('पार्थ'), asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
      c.translate(w / 2, h / 2 + (asc - desc) / 2); const s = min((w - 90) / m.width, (h - 60) / (asc + desc)); c.scale(s, s);
      c.translate(0, (asc - desc) / 2 / s - (asc - desc) / 2); c.fillStyle = '#fff'; c.fillText('पार्थ', 0, 0);
    });
    at('cal', .9, (w, h) => {
      c.fillStyle = g(.1); c.fillRect(0, 0, w, 96); c.fillStyle = g(1); font(60); c.textBaseline = 'middle'; c.fillText('LEETTRACK', 26, 52);
      for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) { const on = r * 7 + q < 24; c.fillStyle = g(on ? .18 : .74); c.fillRect(24 + q * 51, 122 + r * 70, 44, 60); }
    });
    const lines = (w, y, n, step, ink) => { for (let i = 0; i < n; i++) { c.fillStyle = g(ink); c.fillRect(28, y + i * step, (w - 56) * (i % 4 === 3 ? .55 : .92 + .08 * sin(i * 9)), 8); } };
    at('doc', .95, w => { font(46); c.fillStyle = g(.08); c.fillText('ProFAQ', 28, 62); lines(w, 96, 14, 22, .42); });
    at('cv', .97, w => { font(36); c.fillStyle = g(.06); c.fillText('Parth Bhuskade', 22, 78, w - 44); c.fillRect(22, 92, w - 44, 4); lines(w, 116, 12, 20, .45); });
    at('lap', .07, (w, h) => {
      font(46); c.fillStyle = g(1); c.fillText('ForwardClash', 34, 64);
      [.92, .6, .34].forEach((p, i) => { const y = 120 + i * 84; c.fillStyle = g(.22); c.fillRect(34, y, w - 68, 42); c.fillStyle = g(.85); c.fillRect(34, y, (w - 68) * p, 42); });
    });
    at('phone', .08, (w, h) => {
      c.fillStyle = g(.9); c.beginPath(); c.moveTo(w / 2, 90); c.lineTo(w / 2 + 62, 160); c.lineTo(w / 2 + 24, 160); c.lineTo(w / 2 + 24, 250); c.lineTo(w / 2 - 24, 250); c.lineTo(w / 2 - 24, 160); c.lineTo(w / 2 - 62, 160); c.fill();
      c.fillStyle = g(.3); c.fillRect(28, 320, w - 56, 26); c.fillStyle = g(.9); c.fillRect(28, 320, (w - 56) * .6, 26);
    });
    at('play', .1, (w, h) => { c.fillStyle = g(.95); c.beginPath(); c.moveTo(w / 2 - 34, h / 2 - 56); c.lineTo(w / 2 + 54, h / 2 - 8); c.lineTo(w / 2 - 34, h / 2 + 40); c.fill(); c.fillStyle = g(.35); c.fillRect(20, h - 24, w - 40, 8); c.fillStyle = g(1); c.fillRect(20, h - 24, (w - 40) * .45, 8); });
    at('news', .95, w => { font(34); c.fillStyle = g(.06); c.fillText('LINKS', 14, 38); c.fillRect(14, 48, w - 28, 4); for (let i = 0; i < 9; i++) { c.fillStyle = g(.35); c.fillRect(14, 64 + i * 15, 22 + i * 12, 7); } });
    at('page', .97, w => { font(66); c.fillStyle = g(.06); c.fillText('PDF', 24, 72); for (let i = 0; i < 13; i++) { c.fillStyle = g(i === 4 || i === 5 ? .12 : .5); c.fillRect(24, 102 + i * 20, (w - 48) * (i % 4 === 3 ? .5 : .95), 9); } });
    at('docl', .06, () => { font(52); c.fillStyle = g(1); c.textBaseline = 'middle'; c.fillText('DOCMEANT', 14, 35); });
    at('calc', .24, (w, h) => {
      c.fillStyle = g(.85); c.fillRect(20, 20, w - 40, 78); font(64); c.fillStyle = g(.05); c.textAlign = 'right'; c.fillText('₹', w - 34, 80);
      for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) { c.fillStyle = g(q === 3 ? .95 : .62); c.fillRect(20 + q * 57, 122 + r * 54, 48, 44); }
    });
    at('rcpt', .97, (w, h) => { for (let i = 0; i < 26; i++) { c.fillStyle = g(.4); c.fillRect(16, 20 + i * 24, 60 + 40 * abs(sin(i * 3)), 8); c.fillRect(w - 60, 20 + i * 24, 44, 8); } });
    at('solar', .16, (w, h) => {
      for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { const x = 8 + q * 83.5, y = 8 + r * 77; c.fillStyle = g(.34 + .1 * ((r + q) % 2)); c.fillRect(x, y, 78, 71); c.fillStyle = g(.8); c.fillRect(x + 25, y, 2.5, 71); c.fillRect(x + 52, y, 2.5, 71); }
    });
    at('dial', .95, (w, h) => {
      c.translate(w / 2, h / 2); c.fillStyle = g(.08);
      for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * PI / 6); c.fillRect(-5, -112, 10, 26); c.restore(); }
      c.save(); c.rotate(-.5); c.fillRect(-6, -92, 12, 100); c.restore(); c.save(); c.rotate(-1.7); c.fillRect(-8, -60, 16, 68); c.restore();
    });
    at('keys', .16, (w, h) => { for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { c.fillStyle = g(.92); c.fillRect(20 + q * 70, 20 + r * 68, 58, 54); font(42); c.fillStyle = g(.1); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('123456789*0#'[r * 3 + q], 49 + q * 70, 50 + r * 68); } });
    at('tag', .95, () => { font(52); c.fillStyle = g(.08); c.textBaseline = 'middle'; c.fillText('KOMPOSE', 16, 62); });
    at('drawer', .95, () => { font(54); c.fillStyle = g(.08); c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText('SQL', 100, 44); });
    at('profaqlm', .08, (w, h) => {
      c.strokeStyle = g(.9); c.lineWidth = 4; c.strokeRect(10, 10, w - 20, h - 20);
      font(42); c.fillStyle = g(1); c.textBaseline = 'top'; c.fillText('ProFAQLM', 26, 26);
      font(28, 600); c.fillStyle = g(.72); c.fillText('QWEN 2.5-3B', 26, 82);
      c.fillStyle = g(.24); c.fillRect(26, 132, w - 52, 54);
      font(34); c.fillStyle = g(.95); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Q4_K_M GGUF', w / 2, 160);
    });
    at('runnerup', .06, (w, h) => {
      font(30); c.fillStyle = g(.75); c.textBaseline = 'top'; c.fillText('```py', 24, 24);
      c.fillStyle = g(1); c.fillText('>>> print("ok")', 24, 72);
      c.fillStyle = g(.68); c.fillText('ok', 24, 118);
      c.fillStyle = g(.28); c.fillRect(24, 166, w - 48, 30);
      font(22); c.fillStyle = g(.95); c.textBaseline = 'middle'; c.fillText('SANDBOX EXIT 0', 36, 182);
    });
    [...TOOLS, ...PATCHES].forEach((t, i) => at('plate' + i, .95, (w, h) => { font(32); c.fillStyle = g(.05); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, h / 2 + 2, w - 14); }));
    return cv;
  }

  /* ---------- geometry ---------- */
  const uv = (k, u, v) => { const r = R[k]; return [(r[0] + u * r[2]) / A, (r[1] + v * r[3]) / A]; };
  class Geo {
    constructor() { this.v = []; this.l = []; this.m = I(); this.lo = [9, 9, 9]; this.hi = [-9, -9, -9]; this.a = .5; this.e = 0; }
    mat(a, e = 0) { this.a = a; this.e = e; return this; }
    at(...t) { this.m = trs(...t); return this; }
    in(parent, ...t) { this.m = mul(parent, trs(...t)); return this; }
    vert(p, n, t) {
      const q = tp(this.m, p), k = tn(this.m, n);
      for (let i = 0; i < 3; i++) { this.lo[i] = min(this.lo[i], q[i]); this.hi[i] = max(this.hi[i], q[i]); }
      this.v.push(...q, ...k, t[0], t[1], this.a, this.e);
    }
    tri(a, b, c, n, ta, tb, tc) { const w = uv('white', .5, .5); this.vert(a, n, ta || w); this.vert(b, n, tb || w); this.vert(c, n, tc || w); }
    quad(a, b, c, d, n, k) {
      n = n || norm(cross(sub(b, a), sub(d, a)));
      const t = k ? [uv(k, 0, 1), uv(k, 1, 1), uv(k, 1, 0), uv(k, 0, 0)] : [];
      this.tri(a, b, c, n, t[0], t[1], t[2]); this.tri(a, c, d, n, t[0], t[2], t[3]);
    }
    line(...pts) { for (let i = 0; i < pts.length - 1; i++) this.l.push(...tp(this.m, pts[i]), ...tp(this.m, pts[i + 1])); return this; }
    /* chamfered box centred on the current origin */
    box(w, h, d, b = .006, edges = true) {
      const X = w / 2, Y = h / 2, Z = d / 2; b = min(b, X * .9, Y * .9, Z * .9);
      const f = [
        [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], 2], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1], 2],
        [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1], 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], 0],
        [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1], 1], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], 1]];
      const P = (s, ax) => [s[0] * (ax === 0 ? X : X - b), s[1] * (ax === 1 ? Y : Y - b), s[2] * (ax === 2 ? Z : Z - b)];
      f.forEach(q => this.quad(P(q[0], q[4]), P(q[1], q[4]), P(q[2], q[4]), P(q[3], q[4])));
      // edge strips: every pair of axes, both signs, running along the third
      for (const [p, q, r] of [[0, 1, 2], [1, 2, 0], [0, 2, 1]]) for (const i of [-1, 1]) for (const j of [-1, 1]) {
        const s = k => { const o = []; o[p] = i; o[q] = j; o[r] = k; return o; };
        const a = P(s(-1), p), c = P(s(1), p), d2 = P(s(1), q), e = P(s(-1), q), n = []; n[p] = i * .707; n[q] = j * .707; n[r] = 0;
        this.quad(a, c, d2, e, n);
      }
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) this.tri(P([x, y, z], 0), P([x, y, z], 1), P([x, y, z], 2), norm([x, y, z]));
      if (edges) {
        // outlines sit on the middle of each bevel, not on the corner it cut away
        const x = X - b / 2, y = Y - b / 2, z = Z - b / 2, i = X - b, j = Y - b, k = Z - b;
        for (const p of [-1, 1]) for (const q of [-1, 1]) this.line([p * x, q * y, -k], [p * x, q * y, k]).line([p * x, -j, q * z], [p * x, j, q * z]).line([-i, p * y, q * z], [i, p * y, q * z]);
      }
      return this;
    }
    /* textured rectangle facing +z */
    face(w, h, k) { const X = w / 2, Y = h / 2; this.quad([-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, Y, 0], [0, 0, 1], k); return this; }
    cyl(r0, r1, h, seg = 20, rings = true) {
      const p = (i, r, y) => { const t = i / seg * 2 * PI; return [r * sin(t), y, r * cos(t)]; };
      const w = uv('white', .5, .5), top = [], bot = [];
      for (let i = 0; i < seg; i++) {
        const n0 = norm([sin(i / seg * 2 * PI), (r0 - r1) / h, cos(i / seg * 2 * PI)]), n1 = norm([sin((i + 1) / seg * 2 * PI), (r0 - r1) / h, cos((i + 1) / seg * 2 * PI)]);
        const a = p(i, r0, -h / 2), b = p(i + 1, r0, -h / 2), c = p(i + 1, r1, h / 2), d = p(i, r1, h / 2);
        [[a, n0], [b, n1], [c, n1], [a, n0], [c, n1], [d, n0]].forEach(([q, n]) => this.vert(q, n, w));
        this.tri([0, h / 2, 0], d, c, [0, 1, 0]); this.tri([0, -h / 2, 0], b, a, [0, -1, 0]); top.push(d); bot.push(a);
      }
      if (rings) { this.line(...top, top[0]); this.line(...bot, bot[0]); }
      return this;
    }
    sphere(r, k, nu = 48, nv = 24) {
      const q = (i, j) => { const lo = i / nu * 2 * PI - PI, la = PI / 2 - j / nv * PI; return [cos(la) * sin(lo), sin(la), cos(la) * cos(lo)]; };
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const P = [q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), q(i, j)], T = k ? [uv(k, i / nu, (j + 1) / nv), uv(k, (i + 1) / nu, (j + 1) / nv), uv(k, (i + 1) / nu, j / nv), uv(k, i / nu, j / nv)] : null, w = uv('white', .5, .5);
        [0, 1, 2, 0, 2, 3].forEach(x => this.vert(P[x].map(v => v * r), P[x], T ? T[x] : w));
      }
      return this;
    }
    /* convex outline (counter-clockwise, x/y) pushed out along z */
    prism(pts, d) {
      const z = d / 2, n = pts.length;
      for (let i = 1; i < n - 1; i++) { this.tri([...pts[0], z], [...pts[i], z], [...pts[i + 1], z], [0, 0, 1]); this.tri([...pts[0], -z], [...pts[i + 1], -z], [...pts[i], -z], [0, 0, -1]); }
      pts.forEach((a, i) => { const b = pts[(i + 1) % n]; this.quad([...a, z], [...a, -z], [...b, -z], [...b, z], norm([b[1] - a[1], a[0] - b[0], 0])); this.line([...a, z], [...b, z]).line([...a, -z], [...b, -z]).line([...a, z], [...a, -z]); });
      return this;
    }
    ring(R0, r, seg = 32) { return this.tube(Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * 2 * PI; return [cos(a) * R0, sin(a) * R0, 0]; }), r); }
    /* a round face looking at +z */
    disc(r, h = .006, seg = 24) { const m = this.m; this.m = mul(m, trs(0, 0, 0, 0, PI / 2)); this.cyl(r, r, h, seg); this.m = m; return this; }
    tube(pts, r, seg = 7) {
      let prev = null;
      const rings = pts.map((p, i) => {
        const t = norm(sub(pts[min(i + 1, pts.length - 1)], pts[max(i - 1, 0)])), k = prev && dot(prev, t), u = prev ? norm(prev.map((c, x) => c - t[x] * k)) : norm(cross(abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0], t)), v = cross(t, u); prev = u;
        return Array.from({ length: seg + 1 }, (_, k) => { const a = k / seg * 2 * PI, n = [0, 1, 2].map(x => u[x] * cos(a) + v[x] * sin(a)); return [n.map((c, x) => p[x] + c * r), n]; });
      });
      const w = uv('white', .5, .5);
      for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < seg; k++)
        [[i, k], [i, k + 1], [i + 1, k + 1], [i, k], [i + 1, k + 1], [i + 1, k]].forEach(([a, b]) => this.vert(rings[a][b][0], rings[a][b][1], w));
      return this;
    }
  }
  const curve = (pts, n = 24) => { // Catmull-Rom
    const o = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n / (pts.length - 1); k++) {
      const t = k / (n / (pts.length - 1)), p = j => pts[max(0, min(pts.length - 1, i + j))];
      o.push([0, 1, 2].map(x => { const a = p(-1)[x], b = p(0)[x], c = p(1)[x], d = p(2)[x]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }));
    } o.push(pts[pts.length - 1]); return o;
  };

  /* ---------- the room ---------- */
  const D = .76; // desk top height
  function build() {
    const obs = [];
    // group: which menu row owns it. yaw/pitch: how the camera looks at it.
    const add = (id, group, o, fn) => { const g = new Geo(); fn(g); obs.push(Object.assign({ id, group, geo: g, yaw: -.25, pitch: .2, pad: 1.5, move: [0, .03, 0], lit: 0, want: 0, t: 0 }, o)); };

    add('room', '', {}, g => {
      for (let i = -4; i < 4; i++) g.mat(.42).at(i * 1.15 + .3, 2, -.56).box(1.13, 4.4, .06, .012, false);
      g.mat(.3).at(0, .1, -.515).box(9.2, .2, .03, .008, false);
      g.mat(.24).at(0, -.02, 1.5).box(9.2, .04, 4.2, .001, false);
      g.mat(.5).at(0, D - .02, 0).box(3.76, .04, .92, .008);
      for (const x of [-1.7, 1.7]) { g.mat(.26).at(x, .36, -.3).box(.06, .72, .06); g.at(x, .36, .32).box(.06, .72, .06); g.at(x, .1, 0).box(.05, .05, .6); }
      g.mat(.22).at(0, .5, -.4).box(3.34, .3, .02);
      // shelf
      g.mat(.55).at(-.15, 1.495, -.42).box(1.62, .034, .2); for (const x of [-.8, .5]) g.mat(.3).at(x, 1.44, -.46).box(.02, .08, .12);
      g.mat(.55).at(1.675, 1.335, -.42).box(.99, .034, .2); for (const x of [1.33, 2.02]) g.mat(.3).at(x, 1.28, -.46).box(.02, .08, .12);
      // patch panel plate
      g.mat(.34).at(1.675, 1.81, -.5).box(.98, .17, .06);
      for (let i = 0; i < 6; i++) g.mat(.05).at(1.28 + i * .158, 1.82, -.468).box(.05, .05, .01, .002);
      // power runs along the wall
      g.mat(.2).at(0, 0, 0).tube(curve([[.66, 2.2, -.5], [.98, 2.17, -.5], [1.055, 1.95, -.5], [1.055, 1.4, -.5], [1.055, .5, -.5]]), .008);
    });

    add('profile', 'profile', { yaw: -.35, pitch: -.04, move: [0, 0, 0], pad: 1.7 }, g => {
      g.mat(.12).at(.12, 2.06, -.5).box(1.1, .48, .06, .012); g.mat(1, 1.5).at(.12, 2.06, -.467).face(1.0, .41, 'sign');
    });

    add('skyline-index', 'projects', { yaw: .12, pitch: .16, pad: 1.55 }, g => {
      g.mat(.55).at(.28, D + .012, -.1).cyl(.12, .11, .024, 28).at(.28, D + .06, -.1).cyl(.014, .014, .1, 10);
      const arc = Array.from({ length: 25 }, (_, i) => { const a = -PI / 2 + i / 24 * PI; return [cos(a) * .222, sin(a) * .222, 0]; });
      g.mat(.8).at(.28, D + .325, -.1, .5, 0, -.35).tube(arc, .007);
    });
    const part = (id, group, pos, move, live, fn) => { const o = { id, group, live, geo: new Geo(), pos, lit: 0, want: 0, t: 0, move }; fn(o.geo); obs.push(o); };
    part('skyline-index', 'projects', [.28, D + .325, -.1], [0, .03, 0], a => trs(.28, D + .325, -.1, a - 1.36), g => { g.mat(1, .55).sphere(.195, 'globe');
      const pt = (la, lo) => [cos(la * PI / 180) * sin(lo * PI / 180), sin(la * PI / 180), cos(la * PI / 180) * cos(lo * PI / 180)], O = pt(20.9, 77.8);
      g.mat(1, 1.2); for (const [la, lo] of [[51, 0], [36, 140], [1, 104], [30, 31], [-34, 151], [-26, 28]]) { const E = pt(la, lo); g.tube(Array.from({ length: 21 }, (_, i) => { const t = i / 20, v = norm(O.map((o, k) => o * (1 - t) + E[k] * t)); return v.map(k => k * .197 * (1 + .2 * sin(PI * t))); }), .0022, 5); } });

    add('profaq', 'projects', { yaw: -.35, pitch: .5 }, g => {
      [.05, -.09, .03, -.02, .12, -.05, .02].forEach((r, i) => {
        const m = trs(-1.2, D + .012 + i * .021, .25, r + .12); g.mat(.8 - (i % 2) * .22).in(m).box(.27, .018, .37, .003);
        g.mat(.9, .35).in(m, .15, 0, -.13 + i * .042).box(.05, .008, .034, .001);
      });
      g.mat(.95).in(trs(-1.2, D + .1495, .25, .14), 0, 0, 0, 0, -PI / 2).face(.25, .35, 'doc');
    });

    add('profaqlm', 'projects', { yaw: -.3, pitch: .24, pad: 1.55 }, g => {
      // compact quantized model cartridge with heatsink fins beside ProFAQ
      const m = trs(-1.58, D + .095, .23, .22);
      g.mat(.32).in(m, 0, -.083, 0).box(.21, .024, .11, .006);
      for (let i = 0; i < 6; i++) g.mat(.9, .2).in(m, -.072 + i * .029, -.074, .054).box(.016, .012, .006, .001, false);
      g.mat(.46).in(m).box(.19, .145, .086, .01);
      g.mat(.1).in(m, 0, .005, .044).box(.156, .114, .004, .001, false);
      g.mat(1, .88).in(m, 0, .005, .047).face(.148, .106, 'profaqlm');
      for (let i = 0; i < 5; i++) g.mat(.66).in(m, -.068 + i * .034, .082, 0).box(.014, .022, .078, .003);
      for (const s of [-1, 1]) { g.mat(.55).in(m, s * .102, 0, 0).box(.016, .112, .062, .003); }
      g.mat(1, 1.1).in(m, .076, .062, .045).disc(.0075, .005, 14);
    });

    add('runnerup', 'projects', { yaw: -.18, pitch: .2, pad: 1.55 }, g => {
      // sandboxed mini-runner enclosure with corner cage and code screen
      const m = trs(-.42, D + .095, -.22, .12);
      g.mat(.32).in(m, 0, -.083, 0).box(.22, .024, .18, .006);
      g.mat(.42).in(m).box(.19, .14, .14, .01);
      for (const x of [-.095, .095]) for (const z of [-.07, .07]) g.mat(.75).in(m, x, .005, z).box(.014, .162, .014, .003);
      g.mat(.72).in(m, 0, .085, 0).box(.204, .012, .154, .004);
      g.mat(.1).in(m, 0, .008, .071).box(.16, .112, .004, .001, false);
      g.mat(1, .9).in(m, 0, .008, .074).face(.15, .104, 'runnerup');
      for (let i = 0; i < 4; i++) g.mat(.18).in(m, .096, -.036 + i * .022, 0).box(.006, .008, .088, .001, false);
      g.mat(1, 1.2).in(m, -.072, .093, .052).box(.022, .008, .012, .001, false);
      g.mat(.6).in(m, .062, .093, -.038).cyl(.012, .012, .012, 14);
    });

    add('antarixsh', 'projects', { yaw: -.3, pitch: .14 }, g => {
      const m = trs(-.56, D + .085, .29, .12); g.mat(.42).in(m).box(.34, .15, .09, .014); g.mat(.3).in(m, 0, -.077, 0).box(.37, .02, .11, .005);
      for (const s of [-1, 1]) {
        g.mat(.75).in(m, s * .082, 0, .047, 0, PI / 2).cyl(.063, .063, .012, 28); g.mat(1, .12).in(m, s * .082, 0, .0545);
        const k = 28; for (let i = 0; i < k; i++) { const a = i / k * 2 * PI, b = (i + 1) / k * 2 * PI, r = .056; g.tri([0, 0, 0], [cos(a) * r, sin(a) * r, 0], [cos(b) * r, sin(b) * r, 0], [0, 0, 1], uv('dial', .5, .5), uv('dial', .5 + cos(a) * .5, .5 - sin(a) * .5), uv('dial', .5 + cos(b) * .5, .5 - sin(b) * .5)); }
        g.mat(.85).in(m, s * .082, .083 + s * .008, 0).cyl(.022, .022, .034, 16);
      }
    });

    add('forwardclash', 'projects', { yaw: -.2, pitch: .24, pad: 1.4 }, g => {
      const m = trs(-.17, D + .01, .13, .16); g.mat(.5).in(m).box(.36, .016, .25, .005); g.mat(.16).in(m, 0, .0095, -.02).box(.32, .003, .11, .001); g.mat(.3).in(m, 0, .0095, .085).box(.1, .002, .06, .001);
      const s = mul(m, trs(0, .118, -.158, 0, -.28)); g.mat(.4).in(s).box(.36, .24, .012, .005); g.mat(1, .8).in(s, 0, 0, .0075).face(.335, .215, 'lap');
      const p = trs(.125, D + .092, .2, -.35, -.22); g.mat(.4).in(p).box(.082, .165, .011, .005); g.mat(1, .8).in(p, 0, 0, .0065).face(.074, .15, 'phone');
      g.mat(.55).at(.125, D + .008, .2, -.35).box(.09, .014, .08, .003);
      g.mat(.6, .25).at(0, 0, 0); for (let i = 1; i < 6; i++) { const t = i / 6; g.at(-.03 + t * .14, D + .2 + sin(t * PI) * .06, .14 + t * .05).box(.01, .01, .01, .001, false); }
    });

    add('entryclash', 'projects', { yaw: 0, pitch: .3, pad: 1.45 }, g => {
      const m = trs(-.9, D + .2, -.17, .14); g.mat(.46).in(m, 0, 0, .06).box(.46, .37, .2, .018); g.mat(.38).in(m, 0, 0, -.1).box(.36, .28, .16, .03); g.mat(.3).in(m, 0, -.19, .02).box(.3, .02, .26, .004);
      g.mat(.1).in(m, 0, .012, .158).box(.39, .295, .012, .004); g.mat(1, .95).in(m, 0, .012, .166).face(.36, .27, 'crt');
      for (let i = 0; i < 3; i++) g.mat(.8).in(m, .12 + i * .035, -.16, .162).box(.02, .012, .01, .002, false);
    });

    add('nephilis', 'projects', { yaw: -.15, pitch: .12 }, g => {
      for (const [x, z, r] of [[.5, .24, .5], [.655, .21, -.35]]) {
        const m = trs(x, D + .085, z, r); g.mat(.45).in(m).box(.07, .17, .036, .008); g.mat(.7).in(m, .02, .145, -.004).cyl(.0065, .005, .13, 8); g.mat(.6).in(m, -.018, .094, 0).cyl(.01, .01, .02, 10);
        g.mat(1, .9).in(m, 0, .045, .0195).box(.05, .036, .003, .001); for (let i = 0; i < 5; i++) g.mat(.08).in(m, 0, .008 - i * .013, .0188).box(.046, .006, .003, .001, false);
      }
    });

    add('kompose', 'projects', { yaw: .1, pitch: .12, pad: 1.45 }, g => {
      const m = trs(-1.52, D + .27, -.12, .28); g.mat(.5).in(m).box(.36, .46, .19, .03);
      for (let i = -2; i < 3; i++) g.mat(.62).in(m, i * .062, 0, .097).box(.018, .4, .012, .004);
      for (const x of [-.13, .13]) g.mat(.2).in(m, x, -.245, 0).box(.04, .04, .16, .01);
      g.mat(.75).in(m).tube([[-.07, .23, 0], [-.07, .31, 0], [-.06, .325, 0], [.06, .325, 0], [.07, .31, 0], [.07, .23, 0]], .008);
      g.mat(.95, .12).in(m, .05, .12, .108, 0, 0, -.12).box(.15, .075, .003, .001); g.mat(.95, .15).in(m, .05, .12, .111, 0, 0, -.12).face(.14, .068, 'tag');
    });

    add('sqlide', 'projects', { yaw: .16, pitch: .3, pad: 1.5 }, g => {
      const m = trs(.94, D + .165, -.2, -.06); g.mat(.34).in(m).box(.44, .33, .34, .008);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const open = r === 1 && c === 0 ? .16 : 0, x = (c - 1) * .14, y = .102 - r * .102; g.mat(.58).in(m, x, y, .172 + open).box(.13, .092, .012, .004);
        g.mat(.95, .1).in(m, x, y + .016, .1795 + open).face(.062, .026, 'drawer'); g.mat(.85).in(m, x, y - .02, .185 + open).box(.036, .009, .014, .002, false);
        if (open) { g.mat(.4).in(m, x, y - .038, .17 + open / 2).box(.12, .006, open, .001); for (let i = 0; i < 8; i++) g.mat(.95).in(m, x, y - .004, .18 + i * .018, 0, -.12).box(.108, .066 + (i % 3) * .008, .002, .0005, false); }
      }
    });

    const DOC = trs(.94, D + .33, -.2, -.1), FEED = mul(DOC, trs(0, .245, -.07, 0, -.3));
    add('docmeant', 'projects', { yaw: -.22, pitch: .2, pad: 1.45 }, g => {
      g.mat(.46).in(DOC, 0, .058, 0).box(.37, .105, .25, .016); g.mat(.3).in(DOC, 0, .118, -.02).box(.29, .02, .16, .005);
      g.mat(.34).in(mul(FEED, trs(0, -.02, -.012))).box(.25, .26, .01, .004); for (const x of [-.122, .122]) g.mat(.6).in(FEED, x, -.07, .004).box(.012, .12, .02, .003);
      g.mat(.97, .16).in(FEED, 0, .02, .002).face(.215, .292, 'page');
      g.mat(.04).in(DOC, 0, .034, .1245).box(.25, .016, .006, .002); g.mat(.95, .05).in(DOC, 0, .02, .185, 0, .12).box(.215, .003, .13, .001); g.mat(.95, .08).in(DOC, 0, .0225, .186, 0, .12 - PI / 2).face(.2, .12, 'doc');
      g.mat(1, .8).in(DOC, -.085, .078, .1265).face(.15, .032, 'docl'); for (let i = 0; i < 3; i++) g.mat(i ? .7 : 1, i ? 0 : .9).in(DOC, .09 + i * .032, .078, .1265).disc(.0095, .006, 14);
    });
    part('docmeant', 'projects', [.94, D + .575, -.27], [0, .03, 0], a => mul(FEED, trs(0, .03 + .125 * cos(a * 11), .007)), g => { g.mat(1, 1.4).box(.236, .007, .005, .001, false); });

    add('s0ulmon', 'projects', { yaw: -.3, pitch: .3, pad: 1.45 }, g => {
      const m = trs(1.5, D + .2, -.14, -.12, -.72); g.mat(.7).in(m).box(.52, .36, .02, .004); g.mat(1, .1).in(m, 0, 0, .0115).face(.5, .34, 'solar');
      for (const x of [-.18, .18]) g.mat(.4).at(1.5 + x, D + .1, -.22, 0, .2).box(.018, .22, .018, .003);
      for (const [x, r] of [[1.22, .15], [1.8, -.3]]) { g.mat(.5).at(x, D + .06, .1, r).box(.1, .12, .06, .008); g.mat(1, 1).in(trs(x, D + .06, .1, r), 0, .025, .031).box(.06, .024, .003, .001); }
      g.mat(.25).at(0, 0, 0).tube(curve([[1.24, D + .012, .08], [1.32, D + .01, .12], [1.4, D + .01, 0]]), .005).tube(curve([[1.77, D + .012, .08], [1.7, D + .01, .1], [1.62, D + .01, 0]]), .005);
    });

    add('leettrack', 'projects', { yaw: -.25, pitch: .02, move: [0, 0, .03] }, g => {
      g.mat(.7).at(-1.2, 1.66, -.515).box(.38, .46, .018, .003); g.mat(1, .1).at(-1.2, 1.66, -.505).face(.365, .438, 'cal'); g.mat(.6).at(0, 0, 0).tube([[-1.3, 1.89, -.51], [-1.2, 1.96, -.52], [-1.1, 1.89, -.51]], .003);
    });

    add('scrawny-spend', 'projects', { yaw: -.3, pitch: .42 }, g => {
      const m = trs(.92, D + .024, .22, -.1, .1); g.mat(.36).in(m).box(.15, .032, .23, .008); g.mat(1, .12).in(m, 0, .017, 0, 0, -PI / 2).face(.138, .212, 'calc');
      const x = 1.055, w = .052, path = curve([[x, D + .06, .02], [x, D + .075, .06], [x, D + .012, .14], [x, D + .008, .3], [x, D + .008, .45], [x, D - .03, .476], [x, D - .2, .48], [x, D - .27, .5], [x, D - .255, .54]], 48), n = path.length - 1;
      g.mat(.95, .06).at(0, 0, 0); for (let i = 0; i < n; i++) { const a = path[i], b = path[i + 1], q = [[a[0] - w, a[1], a[2]], [b[0] - w, b[1], b[2]], [b[0] + w, b[1], b[2]], [a[0] + w, a[1], a[2]]], N = norm(cross(sub(q[1], q[0]), sub(q[3], q[0]))), t = i / n, s = (i + 1) / n; g.tri(q[0], q[1], q[2], N, uv('rcpt', 0, t), uv('rcpt', 0, s), uv('rcpt', 1, s)); g.tri(q[0], q[2], q[3], N, uv('rcpt', 0, t), uv('rcpt', 1, s), uv('rcpt', 1, t)); }
      g.mat(.8).at(x, D + .04, 0, 0, 0, PI / 2).cyl(.036, .036, .1, 18);
    });

    /* ten tools on the long shelf. m stands at the bottom centre of each place. */
    const lines = (g, m, x, y, z, w, n, step) => { for (let i = 0; i < n; i++) g.mat(.2).in(m, x, y - i * step, z).box(w * (i === n - 1 ? .6 : 1), step * .4, .002, .0005, false); };
    const place = (id, group, i, x, y, plate, o, fn) => add(id, group, Object.assign({ yaw: -.22, pitch: .12, pad: 1.7, move: [0, .012, .05] }, o), g => { fn(g, trs(x, y, -.41)); g.mat(.95, .1).at(x, y - .017, -.3185).face(.144, .026, 'plate' + plate); });
    const TX = i => -.861 + i * .158, TY = 1.512;
    [
      (g, m) => { // SsupWoofer: a speaker, all bass
        g.mat(.34).in(m, 0, .105, 0).box(.128, .21, .11, .012);
        for (const [y, r] of [[.073, .05], [.168, .022]]) { g.mat(.8).in(m, 0, y, .056).disc(r, .008, 28); g.mat(.12).in(m, 0, y, .0585).disc(r * .8, .006, 28); g.mat(.55).in(m, 0, y, .0605).disc(r * .56, .006, 24); g.mat(.95).in(m, 0, y, .062).disc(r * .22, .009, 18); }
      },
      (g, m) => { g.mat(.62).in(m, -.012, .08, -.022, 0, -.12).box(.15, .156, .008, .002); g.mat(.95).in(m, -.012, .08, -.0175, 0, -.12).box(.09, .09, .002, .001); g.mat(.3).in(m, 0, .006, 0).box(.14, .012, .07, .003); }, // That's What I Like: a record, half out of its sleeve
      (g, m) => { g.mat(.3).in(m, 0, .1, 0).box(.15, .104, .012, .003); g.mat(1, .8).in(m, 0, .1, .0068).face(.138, .09, 'play'); g.mat(.5).in(m, 0, .03, -.004).box(.02, .045, .01, .002); g.in(m, 0, .005, 0).box(.08, .01, .06, .003); g.mat(.75).in(m, .05, .013, .045, .5).box(.018, .008, .05, .003); }, // ELstrm: a TV with its remote
      (g, m) => { // BingeRecc: a clapperboard
        g.mat(.3).in(m, 0, .052, 0).box(.142, .1, .012, .003); lines(g, m, 0, .08, .0066, .12, 4, .017); g.mat(.9).in(m, -.03, .024, .0066).box(.05, .02, .002, .0005, false);
        const up = mul(m, trs(-.071, .124, 0, 0, 0, .36)); for (let i = 0; i < 6; i++) { g.mat(i % 2 ? .95 : .1).in(m, -.0592 + i * .0237, .113, .001).box(.0237, .02, .015, .001, false); g.mat(i % 2 ? .1 : .95).in(up, .0118 + i * .0237, .01, .001).box(.0237, .02, .015, .001, false); }
        g.mat(.8).in(m, -.064, .122, .009).disc(.007, .004, 12);
      },
      (g, m) => { g.mat(.45).in(m, 0, .008, 0).box(.144, .016, .09, .004); for (const x of [-.065, .065]) g.in(m, x, .035, 0).box(.014, .05, .09, .003); g.mat(.95, .12).in(m, 0, .145, 0).box(.038, .075, .034, .003); g.in(m, 0, 0, 0).prism([[0, .04], [.056, .108], [-.056, .108]], .034); }, // Wyvern: a download arrow dropping into its tray
      (g, m) => { // PasMa: a padlock
        g.mat(.62).in(m, 0, .052, 0).box(.12, .104, .05, .01); g.mat(.9).in(m).tube([[-.037, .1, 0], [-.037, .135, 0], ...Array.from({ length: 11 }, (_, i) => { const a = PI - i / 10 * PI; return [cos(a) * .037, .14 + sin(a) * .037, 0]; }), [.037, .135, 0], [.037, .1, 0]], .0095, 10);
        g.mat(.04).in(m, 0, .062, .026).disc(.013, .004, 18); g.in(m, 0, .042, .026).box(.01, .034, .004, .001, false);
      },
      (g, m) => { // Flask Namecard: a flask, with the card leaning on it
        g.mat(.42).in(m, -.014, .056, -.012).cyl(.06, .017, .112, 26); g.in(m, -.014, .135, -.012).cyl(.017, .017, .05, 18); g.mat(.75).in(m, -.014, .162, -.012).cyl(.022, .022, .008, 18); g.mat(.95, .22).in(m, -.014, .028, -.012).cyl(.061, .0385, .057, 26);
        const c = mul(m, trs(.03, .03, .05, -.2, -.25)); g.mat(.97, .08).in(c).box(.082, .052, .002, .0008); g.mat(.08).in(c, -.012, .01, .0016).box(.044, .008, .001, .0003, false); g.mat(.4).in(c, -.006, -.004, .0016).box(.056, .004, .001, .0003, false); g.in(c, -.014, -.013, .0016).box(.04, .004, .001, .0003, false);
      },
      (g, m) => { // Minecraft bot: a robot built from blocks
        g.mat(.62).in(m, 0, .158, 0).box(.08, .074, .074, .003); g.mat(.05).in(m, 0, .16, .0375).box(.068, .03, .002, .0005, false); g.mat(1, 1.2); for (const x of [-.018, .018]) g.in(m, x, .16, .039).box(.016, .016, .002, .0005, false);
        g.mat(.45).in(m, 0, .084, 0).box(.076, .07, .044, .003); g.mat(.95, .5).in(m, 0, .09, .0225).box(.026, .026, .003, .001, false); g.mat(.55); for (const x of [-.052, .052]) g.in(m, x, .084, 0).box(.024, .07, .036, .003); g.mat(.32); for (const x of [-.02, .02]) g.in(m, x, .024, 0).box(.034, .048, .042, .003);
        g.mat(.8).in(m, 0, .207, 0).box(.006, .026, .006, .001, false); g.mat(1, .9).in(m, 0, .224, 0).box(.014, .014, .014, .002, false);
      },
      (g, m) => { g.mat(.4).in(m, 0, .007, 0).box(.09, .014, .06, .004); g.mat(.6).in(m, 0, .022, -.004).box(.014, .02, .014, .002); }, // consistent: a hash ring, turning
      (g, m) => { // dsASAP: a binary tree
        g.mat(.4).in(m, 0, .006, 0).box(.146, .012, .06, .004); const N = [[0, .188], [-.036, .122], [.036, .122], [-.056, .052], [-.018, .052], [.018, .052], [.056, .052]];
        N.forEach((n, i) => { g.mat(i ? .7 : .97, i ? 0 : .25).in(m, n[0], n[1], 0).sphere(i ? .0145 : .018, null, 18, 10); if (i) { const q = N[(i - 1) >> 1]; g.mat(.85).in(m).tube([[q[0], q[1], 0], [n[0], n[1], 0]], .0036, 6); } if (i > 2) g.mat(.5).in(m).tube([[n[0], n[1], 0], [n[0], .01, 0]], .0025, 6); });
      }
    ].forEach((fn, i) => place('tool-' + i, 'tools', i, TX(i), TY, i, {}, fn));
    const SH = [0, .012, .05];
    part('tool-1', 'tools', [TX(1) + .03, TY + .083, -.405], SH, a => mul(trs(TX(1) + .03, TY + .083, -.405, 0, PI / 2 - .12), trs(0, 0, 0, a * 9)), g => { g.mat(.13).at(0, 0, 0).cyl(.071, .071, .003, 36); g.mat(.95, .15).cyl(.025, .025, .0048, 24, false); g.mat(.1).at(.014, 0, 0).box(.012, .0058, .004, .0005, false); g.at(0, .0018, 0); for (const q of [.036, .047, .058]) g.line(...Array.from({ length: 33 }, (_, i) => [cos(i / 16 * PI) * q, 0, sin(i / 16 * PI) * q])); });
    part('tool-8', 'tools', [TX(8), TY + .103, -.414], SH, a => trs(TX(8), TY + .103, -.414, 0, 0, a * 2.4), g => { g.mat(.75).at(0, 0, 0).ring(.066, .0055, 40); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + (i % 3) * .12; g.mat(i % 4 ? .7 : 1, i % 4 ? 0 : .6).at(cos(a) * .066, sin(a) * .066, 0, 0, 0, a).box(.022, .022, .022, .003); } });

    /* six contributions: other people's machines, each fed by one of Parth's cables */
    const PX = i => 1.28 + i * .158, PY = 1.352;
    [
      (g, m) => { g.mat(.5).in(m, 0, .052, 0).box(.146, .1, .034, .006); g.mat(.08).in(m, 0, .062, .0172).box(.092, .04, .003, .001); g.mat(.95).in(m, -.026, .062, .019).disc(.0135, .004, 16).in(m, .026, .062, .019).disc(.0135, .004, 16); g.mat(.1).in(m, -.026, .062, .0212).disc(.005, .002, 6).in(m, .026, .062, .0212).disc(.005, .002, 6); g.mat(.9).in(m, 0, .022, .0175).box(.092, .014, .002, .0005, false); for (let i = 0; i < 4; i++) g.mat(i ? .75 : 1, i ? 0 : .5).in(m, -.045 + i * .024, .106, 0).box(.018, .01, .018, .002, false); }, // Stash: a cassette player
      (g, m) => { g.mat(.8, .06).in(m, 0, .122, 0).box(.142, .086, .03, .01); g.in(m, 0, 0, 0).prism([[-.046, .046], [-.004, .082], [-.046, .082]], .028); g.mat(.06); for (let i = -1; i < 2; i++) g.in(m, i * .034, .122, .0155).disc(.011, .004, 18); g.mat(.4).in(m, .02, .008, 0).box(.08, .016, .05, .004); g.in(m, .02, .045, -.004).box(.01, .07, .01, .002); }, // zapfast: a message
      (g, m) => { // RushMark: a camcorder on a tripod
        const c = mul(m, trs(0, .135, 0, -.75)); g.mat(.46).in(c).box(.052, .062, .112, .008); g.mat(.7).in(c, 0, .002, .07, 0, PI / 2).cyl(.024, .027, .034, 22); g.mat(.06).in(c, 0, .002, .0885).disc(.021, .003, 22); g.mat(.3).in(c, 0, .041, .02).box(.018, .018, .06, .004); g.mat(1, 1).in(c, .012, .022, .0565).box(.007, .007, .003, .001, false);
        const v = mul(c, trs(.029, .002, .02, 1.15)); g.mat(.4).in(v, .031, 0, 0).box(.06, .046, .005, .002); g.mat(1, .8).in(v, .031, 0, .003).face(.052, .038, 'play'); g.mat(.6).in(m, 0, .098, 0).cyl(.012, .012, .014, 12); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; g.mat(.7).in(m).tube([[0, .094, 0], [sin(a) * .052, .003, cos(a) * .045]], .0038, 6); }
      },
      (g, m) => { // supoclip: film being cut
        for (const s of [-1, 1]) { const f = mul(m, trs(s * .043, .045 - (s > 0 ? .006 : 0), 0, 0, 0, s > 0 ? -.16 : .02)); g.mat(.16).in(f).box(.074, .066, .004, .001); for (const x of [-.018, .018]) g.mat(.9, .15).in(f, x, 0, .0022).box(.03, .036, .001, .0003, false); for (let i = 0; i < 6; i++) for (const y of [-.026, .026]) g.mat(.95).in(f, -.03 + i * .012, y, .0022).box(.006, .006, .001, .0003, false); }
        for (const s of [-1, 1]) { const b = mul(m, trs(0, .118, .012 + s * .002, 0, 0, s * .24)); g.mat(.92, .05).in(b).prism([[0, -.075], [.007, 0], [-.007, 0]], .004); g.mat(.6).in(b).tube([[0, 0, 0], [0, .032, 0]], .0055, 8).in(b, 0, .05, 0).ring(.018, .005, 20); } g.mat(.2).in(m, 0, .118, .018).disc(.006, .004, 12);
      },
      (g, m) => { g.mat(.42).in(m, 0, .052, 0).box(.15, .084, .11, .006); g.mat(.2); for (const x of [-.055, .055]) g.in(m, x, .005, .03).box(.02, .01, .02, .002, false); g.mat(1, .8).in(m, -.034, .07, .056).box(.056, .02, .003, .001, false); for (let i = 0; i < 3; i++) g.mat(.8).in(m, -.054 + i * .02, .036, .058).disc(.006, .006, 10); g.mat(.8); for (let i = 0; i < 9; i++) { const a = -.7 + i / 8 * 4.54; g.in(m, .038 + cos(a) * .033, .052 + sin(a) * .033, .0555).box(.003, .003, .002, .0005, false); } g.mat(.75).in(m).tube([[-.06, .09, -.04], [-.072, .2, -.045]], .0028, 6); }, // AudioPlaybackConnectorFork: a receiver with a volume knob
      (g, m) => { g.mat(.55).in(m, .012, .084, -.02, -.1, -.16, -.07).box(.118, .164, .01, .002); g.mat(.95).in(m, -.004, .082, 0, .06, -.16, .03).box(.118, .164, .008, .002); g.mat(.97, .08).in(m, -.004, .082, .0045, .06, -.16, .03).face(.114, .16, 'news'); g.mat(.4).in(m, 0, .007, .012).box(.13, .014, .05, .003); } // Awesome Hacker News: links, sorted by length
    ].forEach((fn, i) => place('patch-' + i, 'open-source', i, PX(i), PY, 10 + i, { yaw: -.26, pitch: .08, pad: 1.3, frame: [[PX(i) - .09, 1.33, -.5], [PX(i) + .09, 1.63, -.33]] }, (g, m) => {
      fn(g, m); const x = PX(i); g.mat(.75).at(x, 1.82, -.43).box(.042, .036, .07, .006); g.mat(1, 1).at(x, 1.872, -.4685).box(.018, .01, .006, .001, false);
      g.mat(.45 + (i % 2) * .2).at(0, 0, 0).tube(curve([[x, 1.82, -.4], [x + .004, 1.808, -.335], [x + .04, 1.74, -.31], [x + .078, 1.63, -.36], [x + .06, 1.5, -.46], [x + .01, 1.42, -.475]], 40), .0075, 8);
    }));
    part('patch-4', 'open-source', [PX(4) + .038, PY + .052, -.345], SH, a => trs(PX(4) + .038, PY + .052, -.345, 0, 0, sin(a * 7) * 1.4), g => { g.mat(.85).at(0, 0, 0).disc(.025, .02, 24); g.mat(.06).at(0, .015, .0105).box(.004, .014, .002, .0005, false); });

    add('resume', 'resume', { yaw: -.2, pitch: .02, move: [0, 0, .04], pad: 1.7 }, g => {
      const m = trs(.9, 1.83, -.505, 0, 0, .05); g.mat(.95, .08).in(m).face(.22, .31, 'cv'); g.line([-.11, -.155, .001], [.11, -.155, .001], [.11, .155, .001], [-.11, .155, .001], [-.11, -.155, .001]); g.mat(.9).in(m, 0, .13, .01).cyl(.009, .009, .02, 10);
    });

    add('contact', 'contact', { yaw: -.35, pitch: .3, pad: 1.7 }, g => {
      const m = trs(1.44, D, .27, -.32); g.mat(.42).in(m, 0, .03, .01, 0, .12).box(.24, .05, .2, .012); g.mat(1, .1).in(m, .035, .0565, .03, 0, .12 - PI / 2).face(.1, .125, 'keys');
      g.mat(.62).in(m, -.075, .1, .005, 0, .12).box(.048, .028, .2, .012); for (const z of [-.082, .092]) g.in(m, -.075, .08 - z * .1, z, 0, .12).box(.058, .04, .05, .014);
      g.mat(.35).in(m); const coil = []; for (let i = 0; i <= 150; i++) { const t = i / 150, a = t * 2 * PI * 14; coil.push([-.09 - sin(t * PI) * .07 + cos(a) * .009, .012 + sin(a) * .009, .12 - t * .16]); } g.tube(coil, .0028, 5);
    });
    return obs;
  }

  /* ---------- shaders ---------- */
  const VS = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 t; layout(location=3) in vec2 m;
  uniform mat4 uVP,uM,uL,uB; out vec3 vP,vN; out vec2 vT,vM; out vec3 vS;
  void main(){ vec4 w=uM*vec4(p,1.); vP=w.xyz; vN=mat3(uM)*n; vT=t; vM=m; vS=(uL*uB*vec4(p,1.)).xyz; gl_Position=uVP*w; }`;
  const RAMP = `
  vec3 ramp(float l,float c){
    vec3 r=l<.22?mix(vec3(.075,.012,.036),vec3(.31,.018,.075),l/.22):l<.5?mix(vec3(.31,.018,.075),vec3(.79,.07,.13),(l-.22)/.28):l<.78?mix(vec3(.79,.07,.13),vec3(1.,.36,.27),(l-.5)/.28):mix(vec3(1.,.36,.27),vec3(1.,.87,.79),(l-.78)/.22);
    vec3 b=l<.22?mix(vec3(.0,.07,.1),vec3(.0,.22,.28),l/.22):l<.5?mix(vec3(.0,.22,.28),vec3(.05,.58,.66),(l-.22)/.28):l<.78?mix(vec3(.05,.58,.66),vec3(.38,.94,.98),(l-.5)/.28):mix(vec3(.38,.94,.98),vec3(.93,1.,1.),(l-.78)/.22);
    return mix(r,b,c); }`;
  const FS = `#version 300 es
  precision highp float; in vec3 vP,vN; in vec2 vT,vM; in vec3 vS; out vec4 o;
  uniform sampler2D uTex; uniform highp sampler2DShadow uSh; uniform vec3 uEye,uKey; uniform float uLit,uDim,uSign;
  ${RAMP}
  float edge(float a,float b,float x){return smoothstep(a,a+.02,x)*(1.-smoothstep(b-.02,b,x));}
  void main(){
    vec3 N=normalize(vN),V=normalize(uEye-vP); if(dot(N,V)<0.)N=-N;
    float tx=texture(uTex,vT).r, nl=max(dot(N,uKey),0.);
    vec3 s=vS*.5+.5; float sh=0.; float bias=.0012+.002*(1.-nl);
    for(int i=0;i<4;i++){ vec2 d=vec2(float(i&1),float(i>>1))-.5; sh+=texture(uSh,vec3(s.xy+d*.0011,s.z-bias)); } sh*=.25;
    // light arrives through a blind: a slanted window of slats
    float a=vS.y+vS.x*.16; float slat=smoothstep(.16,.26,abs(fract(a*7.5)-.5)*1.02);
    float win=edge(-.62,.66,vS.x)*edge(-.8,.62,a)*(1.-edge(.0,.05,vS.x));
    float key=nl*sh*(.16+win*slat*1.25);
    vec3 q=vec3(.12,2.06,-.2)-vP; float d2=dot(q,q); float sg=max(dot(N,q/sqrt(d2))*.6+.4,0.)/(1.+d2*1.7);
    float fill=.5+.5*dot(N,normalize(vec3(-.45,.55,.7)));
    float fr=pow(1.-max(dot(N,V),0.),3.);
    float l=vM.x*tx*(.17*fill+1.1*key+uSign*.95*sg)+.07*fr+vM.y*tx*.75;
    l+=uLit*(.1*fill*vM.x+.05);
    l=1.-exp(-l*1.75); l*=mix(1.,.5,uDim*(1.-uLit));
    float fog=smoothstep(2.2,5.2,length(vP.xz-vec2(.2,0.))); l*=1.-fog*.75;
    o=vec4(ramp(clamp(l,0.,1.),step(.5,uLit)),1.);
  }`;
  const LVS = `#version 300 es
  layout(location=0) in vec3 p; uniform mat4 uVP,uM; void main(){ gl_Position=uVP*uM*vec4(p,1.); gl_Position.z-=.0009*gl_Position.w; }`;
  const LFS = `#version 300 es
  precision highp float; uniform float uLit,uDim; out vec4 o; void main(){ o=mix(vec4(1.,.38,.32,.26*(1.-.6*uDim)),vec4(.55,.97,1.,.95),step(.5,uLit)); }`;
  const SVS = `#version 300 es
  layout(location=0) in vec3 p; uniform mat4 uVP,uM; void main(){ gl_Position=uVP*uM*vec4(p,1.); }`;
  const SFS = `#version 300 es
  precision mediump float; void main(){}`;

  /* ---------- runtime ---------- */
  function create(canvas, opt) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const FOV = 30 * PI / 180, small = min(innerWidth, innerHeight) < 600;
    let obs, progs, tex, shTex, shFbo, dead = false;

    function program(v, f) {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
      gl.linkProgram(p); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u };
    }
    const KEY = norm([-.62, .72, 1]), REST = I();
    const lightVP = mul(ortho(2.7, 1.9, .5, 9), lookAt([KEY[0] * 5 + .1, KEY[1] * 5 + 1.2, KEY[2] * 5 - .2], [.1, 1.2, -.2]));

    function setup() {
      progs = { main: program(VS, FS), line: program(LVS, LFS), sh: program(SVS, SFS) };
      obs = obs || build();
      for (const o of obs) {
        const mk = (data, layout, stride) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); layout.forEach(([n, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, off); }); return vao; };
        o.data = o.data || new Float32Array(o.geo.v); o.ldata = o.ldata || new Float32Array(o.geo.l);
        o.vao = mk(o.data, [[3, 0], [3, 12], [2, 24], [2, 32]], 40); o.n = o.data.length / 10;
        o.lvao = o.ldata.length ? mk(o.ldata, [[3, 0]], 12) : null; o.ln = o.ldata.length / 3;
        if (o.geo) { o.lo = o.geo.lo; o.hi = o.geo.hi; if (o.live) { o.lo = o.lo.map((v, i) => v + o.pos[i]); o.hi = o.hi.map((v, i) => v + o.pos[i]); } o.geo = null; }
      }
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, drawAtlas(small ? 1024 : 2048));
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      // shadows never change, so they are drawn once
      const S = small ? 1024 : 2048; shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, S, S);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      shFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      gl.viewport(0, 0, S, S); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(progs.sh.p); gl.uniformMatrix4fv(progs.sh.u.uVP, false, lightVP);
      for (const o of obs) { gl.uniformMatrix4fv(progs.sh.u.uM, false, o.live ? o.live(0) : I()); gl.bindVertexArray(o.vao); gl.drawArrays(gl.TRIANGLES, 0, o.n); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const { p, u } = progs.main; gl.useProgram(p); gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uSh, 1); gl.uniformMatrix4fv(u.uL, false, lightVP); gl.uniform3fv(u.uKey, KEY);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    }
    try { setup(); } catch (e) { console.error(e); return null; }

    /* camera: every number sits on its own critically damped spring */
    const cam = { x: 0, y: 1.3, z: 0, yaw: -.3, pitch: .1, dist: 4, sx: 0, sy: 0 }, vel = {}, goal = {}; for (const k in cam) { vel[k] = 0; goal[k] = cam[k]; }
    let motion = true, W = 1, H = 1, stage = { x: 0, y: 0, w: 1, h: 1 }, focus = null, dim = 0, dimWant = 0, sign = 0, signT = 0, spinA = 0, ptr = [0, 0], pt = [0, 0], raf = 0, last = 0, stiff = 6.5, paused = false, clock = 0, near = 1, homePad = 1;

    const HOME = { lo: [-1.72, .62, -.5], hi: [2.16, 2.3, .4], yaw: -.34, pitch: .13, pad: 1 };
    function bounds(id) {
      if (!id) return HOME;
      const set = obs.filter(o => o.id === id || (o.group === id && o.id !== 'room')); if (!set.length) return HOME;
      const first = set[0], b = { lo: [9, 9, 9], hi: [-9, -9, -9], yaw: first.yaw, pitch: first.pitch, pad: first.id === id ? first.pad : 1.35 };
      if (first.id === id && first.frame) return Object.assign(b, { lo: first.frame[0], hi: first.frame[1] });
      for (const o of set) for (let i = 0; i < 3; i++) { b.lo[i] = min(b.lo[i], o.lo[i]); b.hi[i] = max(b.hi[i], o.hi[i]); }
      return b;
    }
    function fit(b) {
      const c = [0, 1, 2].map(i => (b.lo[i] + b.hi[i]) / 2), e = [0, 1, 2].map(i => (b.hi[i] - b.lo[i]) / 2), t = 2 * tan(FOV / 2);
      const hw = e[0] * abs(cos(b.yaw)) + e[2] * abs(sin(b.yaw)), hh = e[1] * cos(b.pitch) + e[2] * abs(sin(b.pitch)), pad = b === HOME ? homePad : b.pad;
      const d = max(2 * hw * pad * H / stage.w, 2 * hh * b.pad * H / stage.h) / t + e[2] * .8;
      return { x: c[0], y: c[1], z: c[2], yaw: b.yaw, pitch: b.pitch, dist: max(d, .7) };
    }
    function aim(jump) {
      Object.assign(goal, fit(bounds(focus)), { sx: (stage.x + stage.w / 2) / W * 2 - 1, sy: 1 - (stage.y + stage.h / 2) / H * 2 });
      if (near < 1) { const f = near, h = fit(HOME); for (const k of ['x', 'y', 'z', 'yaw', 'pitch', 'dist']) goal[k] = h[k] + (goal[k] - h[k]) * f; }
      if (jump || !motion) for (const k in cam) { cam[k] = goal[k]; vel[k] = 0; }
      wake();
    }
    let VP = I(), eye = [0, 0, 0];
    function matrices() {
      const yaw = cam.yaw + pt[0] * .07 + (motion ? sin(clock * .25) * .012 : 0), pitch = cam.pitch + pt[1] * .035;
      eye = [cam.x + cam.dist * sin(yaw) * cos(pitch), max(.12, cam.y + cam.dist * sin(pitch)), cam.z + cam.dist * cos(yaw) * cos(pitch)];
      VP = mul(persp(FOV, W / H, .08, 14, cam.sx, cam.sy), lookAt(eye, [cam.x, cam.y, cam.z]));
    }
    const STRIKE = [[45, .85], [95, .12], [140, .7], [185, .25]];
    function step(dt) {
      let busy = false; clock += dt;
      for (const k in cam) {
        const d = cam[k] - goal[k], w = stiff, e = exp(-w * dt), v = vel[k], q = (v + w * d) * dt;
        cam[k] = goal[k] + (d + q) * e; vel[k] = (v - q * w) * e; if (abs(cam[k] - goal[k]) > 1e-4 || abs(vel[k]) > 1e-4) busy = true;
      }
      for (const o of obs) {
        if (o.want) { o.t += dt * 1000; const s = motion ? STRIKE.find(x => o.t < x[0]) : null; o.lit = s ? s[1] : 1; if (s) busy = true; }
        else { o.t = 0; if (o.lit > 0) { o.lit = motion ? max(0, o.lit - dt * 6) : 0; busy = true; } }
      }
      if (signT < 900) { signT += dt * 1000; sign = !motion ? 1 : signT < 120 ? .2 : signT < 200 ? .9 : signT < 260 ? .25 : signT < 420 ? 1 : signT < 460 ? .5 : 1; busy = true; }
      if (abs(dim - dimWant) > .002) { dim += (dimWant - dim) * (1 - exp(-dt * 8)); busy = true; } else dim = dimWant;
      for (const i of [0, 1]) { const g = motion ? ptr[i] : 0; if (abs(pt[i] - g) > .0005) { pt[i] += (g - pt[i]) * (1 - exp(-dt * 4)); busy = true; } }
      if (motion) { spinA += dt * .12; busy = true; }
      return busy;
    }
    function draw() {
      matrices(); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(.075, .012, .036, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      const a = progs.main, b = progs.line;
      for (const o of obs) { const s = o.lit; o.mat = o.live ? o.live(spinA) : I(); o.rest = o.live ? o.mat.slice() : REST; for (let i = 0; i < 3; i++) o.mat[12 + i] += o.move[i] * s; }
      gl.useProgram(a.p); gl.uniformMatrix4fv(a.u.uVP, false, VP); gl.uniform3fv(a.u.uEye, eye); gl.uniform1f(a.u.uDim, dim); gl.uniform1f(a.u.uSign, sign);
      for (const o of obs) { gl.uniformMatrix4fv(a.u.uM, false, o.mat); gl.uniformMatrix4fv(a.u.uB, false, o.rest); gl.uniform1f(a.u.uLit, o.lit); gl.bindVertexArray(o.vao); gl.drawArrays(gl.TRIANGLES, 0, o.n); }
      gl.useProgram(b.p); gl.uniformMatrix4fv(b.u.uVP, false, VP); gl.uniform1f(b.u.uDim, dim); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      for (const o of obs) if (o.lvao) { gl.uniformMatrix4fv(b.u.uM, false, o.mat); gl.uniform1f(b.u.uLit, o.lit); gl.bindVertexArray(o.lvao); gl.drawArrays(gl.LINES, 0, o.ln); }
      gl.depthMask(true); gl.disable(gl.BLEND);
      if (opt.onFrame) opt.onFrame();
    }
    function tick(now) {
      raf = 0; if (dead || paused) return;
      const dt = max(0, min((now - last) / 1000, .04)); /* a frame can be stamped earlier than the call that woke it */ last = now; const busy = step(dt); draw(); if (busy) raf = requestAnimationFrame(tick);
    }
    function wake() { if (!raf && !paused && !dead) { last = performance.now(); raf = requestAnimationFrame(tick); } }

    /* screen rectangle of an object, for labels and picking */
    function rect(o) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const p = [i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]], w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; if (w <= 0) return null;
        const X = ((VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / w * .5 + .5) * W, Y = (.5 - (VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / w * .5) * H;
        x0 = min(x0, X); x1 = max(x1, X); y0 = min(y0, Y); y1 = max(y1, Y);
      } return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; cancelAnimationFrame(raf); raf = 0; });
    canvas.addEventListener('webglcontextrestored', () => { dead = false; setup(); wake(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); });

    return {
      resize() {
        W = canvas.clientWidth; H = canvas.clientHeight; const r = min(devicePixelRatio || 1, small ? 2 : 1.5), w = round(W * r), h = round(H * r);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      },
      /* id: object id, group name, or null for the whole room */
      look(id, rectPx, o = {}) { focus = id; stage = rectPx; near = o.near === undefined ? 1 : o.near; homePad = o.homePad || 1; dimWant = id && near === 1 ? 1 : 0; aim(o.jump); },
      light(id) { for (const o of obs) o.want = id && (o.id === id || o.group === id) ? 1 : 0; wake(); },
      rectOf(id) { const o = obs.find(o => o.id === id); return o ? rect(o) : null; },
      pick(x, y) { let best = null, area = 1e9; for (const o of obs) { if (o.id === 'room' || o.live) continue; const r = rect(o); if (r && x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h && r.w * r.h < area) { area = r.w * r.h; best = o; } } return best && { id: best.id, group: best.group }; },
      pointer(x, y) { ptr = [x, y]; if (motion) wake(); },
      motion(on) { motion = on; if (!on) aim(true); wake(); },
      pause(p) { paused = p; if (p) { cancelAnimationFrame(raf); raf = 0; } else wake(); },
      warm() { for (const o of obs) { o.lit = 1; } draw(); for (const o of obs) o.lit = 0; draw(); gl.finish(); },
      strike() { signT = 0; wake(); }, draw
    };
  }
  window.Room = { create };
})();
