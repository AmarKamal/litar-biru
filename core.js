// core.js: car physics, litar layout and road paths. No graphics here, so it can be tested on its own.
// World: x = east, z = south, metres. Heading h: forward = (-sin h, -cos h); h = 0 faces north.
const CAR = {
  L: 2.455, W: 1.62, front: 3.175, rear: 0.465, track: 0.705, R: 0.285, mass: 1020, // 890 kg car plus two people
  maxSteer: 0.675,           // front wheel angle that gives the 4.5 m turning radius
  wheelTurns: 1.6,           // steering wheel turns from centre to full lock
  manual: { gears: [0, 3.416, 1.947, 1.25, 0.865, 0.707], rev: -3.143, final: 4.5, T: 91, peak: 4400 },
  auto:   { gears: [0, 2.731, 1.526, 1.0, 0.696], rev: -2.29, final: 4.439, T: 91, peak: 4400 }
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const RPM = 60 / (2 * Math.PI);

/* ---------- Litar layout ---------- */
const HILL = { x: -40, w: 5, z0: 97, up: 85, top: 79, z1: 67, h: 1.5, boxA: 90.4, boxB: 89.0, pole: 90.36 };
const BRIDGE = { x0: 175, x1: 285, z: 180, h: 3.2 };
// speed bumps across the outer roads (x, z)
const HUMPS = [[-320, -262], [-320, -258.4], [-320, -200], [-200, -70], [-200, -66.4], [-200, 40], [320, 30], [320, 33.6], [320, 100]];
function humpAt(x, z) {
  for (const [a, b] of HUMPS) if (Math.abs(x - a) < 3.5 && Math.abs(z - b) < .75) return .085 * Math.cos((z - b) / .75 * Math.PI / 2) ** 2;
  return 0;
}
function groundY(x, z) {
  if (x > BRIDGE.x0 && x < BRIDGE.x1 && Math.abs(z - BRIDGE.z) < 4.3) return BRIDGE.h * Math.sin((x - BRIDGE.x0) / (BRIDGE.x1 - BRIDGE.x0) * Math.PI) ** 2;
  if (Math.abs(x - HILL.x) > HILL.w / 2 + .3 || z > HILL.z0 || z < HILL.z1) return 0;
  const ramp = t => { // straight slope with short rounded ends
    const e = .07; t = clamp(t, 0, 1);
    if (t < e) return t * t / (2 * e) / (1 - e);
    if (t > 1 - e) return 1 - (1 - t) ** 2 / (2 * e) / (1 - e);
    return (t - e / 2) / (1 - e);
  };
  if (z > HILL.up) return HILL.h * ramp((HILL.z0 - z) / (HILL.z0 - HILL.up));
  if (z < HILL.top) return HILL.h * ramp((z - HILL.z1) / (HILL.top - HILL.z1));
  return HILL.h;
}
// lane built from [ 's', length ] and [ 'a', radius, degrees (+right) ]
function lane(x, z, h, segs, w) {
  const C = [], push = () => C.push([x, z, h]); push();
  for (const [k, a, b] of segs) {
    const len = k == 's' ? a : a * Math.abs(b) * Math.PI / 180, n = Math.max(1, Math.round(len / .5));
    for (let i = 0; i < n; i++) {
      if (k == 'a') h -= Math.sign(b) * len / n / a / 2;
      x -= Math.sin(h) * len / n; z -= Math.cos(h) * len / n;
      if (k == 'a') h -= Math.sign(b) * len / n / a / 2;
      push();
    }
  }
  const side = s => C.map(([x, z, h]) => [x + s * w / 2 * Math.cos(h), z - s * w / 2 * Math.sin(h)]);
  return { C, left: side(-1), right: side(1) };
}
const S_LANE = lane(32, 72, 0, [['s', 8], ['a', 9, 130], ['a', 9, -130], ['s', 8]], 3.8);
const Z_L = [[30.1, 118], [30.1, 98.1], [48.1, 98.1], [48.1, 78]], Z_R = [[33.9, 118], [33.9, 101.9], [51.9, 101.9], [51.9, 78]];
const PARK = { x0: -19.9, x1: -17.35, z0: 82.0, z1: 87.9, laneR: -12.6 };
const TIGA = { x0: 7.6, x1: 14.9, z0: 58, z1: 104 };
const polySeg = p => p.slice(1).map((b, i) => [...p[i], ...b]);
const LITAR = {
  bukit: { spawn: [HILL.x, 107, 0], limit: 180, stallFail: false,
    kerbs: [[HILL.x - 2.5, 97, HILL.x - 2.5, 67], [HILL.x + 2.5, 97, HILL.x + 2.5, 67]],
    poles: [[HILL.x + 2.25, HILL.pole], [HILL.x - 2.25, HILL.pole]] },
  parking: { spawn: [-15.6, 101, 0], limit: 300, stallFail: false,
    kerbs: [[PARK.x0 - .1, PARK.z0 - .1, PARK.x0 - .1, PARK.z1 + .1], [PARK.laneR, 96, PARK.laneR, 70]],
    poles: [[PARK.x0, PARK.z0], [PARK.x0, PARK.z1], [PARK.x1, PARK.z0], [PARK.x1, PARK.z1]] },
  tiga: { spawn: [9.4, 101, 0], limit: 180, stallFail: true,
    kerbs: [[TIGA.x0, TIGA.z1, TIGA.x0, TIGA.z0], [TIGA.x1, TIGA.z1, TIGA.x1, TIGA.z0], [TIGA.x0, TIGA.z0, TIGA.x1, TIGA.z0]],
    poles: [] },
  s: { spawn: [32, 74, 0], limit: 180, stallFail: true, kerbs: [...polySeg(S_LANE.left), ...polySeg(S_LANE.right)], poles: [] },
  z: { spawn: [32, 121, 0], limit: 180, stallFail: true, kerbs: [...polySeg(Z_L), ...polySeg(Z_R)], poles: [] }
};

// Site plan: asphalt pad, grass islands, road centre lines and the small roundabout. The 3D world and the map both draw from this.
const SITE = {
  pad: [-114, 8, 80, 134], split: -57.5,
  grass: [[-48, 37.5, -43.3, 121.5], [-36.6, 37.5, -20.9, 43.5], [-36.6, 50.5, -20.9, 121.5], [-12, 37.5, -1.5, 43.5], [-12, 50.5, -1.5, 56], [-12, 57.6, 7, 121.5], [15.6, 58, 20.6, 121.5], [28, 37.5, 66.6, 71.2], [28, 78.8, 66.6, 121.5], [18.8, 37.5, 20.6, 43.5], [-46, 10.5, -8, 20], [62, 10.5, 77.5, 28.5]],
  moto: [[-103.5, 45, -68.5, 119]],
  ring: [[-52, 33, 71, 33], [71, 33, 71, 126], [-52, 126, 71, 126], [-52, 33, -52, 126]], roads: [[-37, 47, 0, 47], [18, 47, 24, 47], [24, 36.5, 24, 122.5], [27, 75, 67.5, 75], [-108, 40, -64, 40], [-108, 124, -64, 124], [-108, 40, -108, 124], [-64, 40, -64, 124]],
  rb: { x: 9, z: 47, r: 8.6, inner: 3.6 }
};
const lanePoly = (L) => [...L.left, ...L.right.slice().reverse()];

/* ---------- Geometry helpers ---------- */
const toWorld = (c, lx, lz) => [c.x + lx * Math.cos(c.h) + lz * Math.sin(c.h), c.z - lx * Math.sin(c.h) + lz * Math.cos(c.h)];
const toLocal = (c, wx, wz) => { const a = wx - c.x, b = wz - c.z; return [a * Math.cos(c.h) - b * Math.sin(c.h), a * Math.sin(c.h) + b * Math.cos(c.h)]; };
const tyres = c => [[-1, -CAR.L], [1, -CAR.L], [-1, 0], [1, 0]].map(p => [p[0] * CAR.track, p[1]]).map(p => toWorld(c, ...p));
const corners = c => [[-.8, -CAR.front], [.8, -CAR.front], [.8, CAR.rear], [-.8, CAR.rear]].map(p => toWorld(c, ...p));
function segDist(px, pz, [ax, az, bx, bz]) {
  const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}
const hitsPole = (c, p) => { const [x, z] = toLocal(c, p[0], p[1]); return Math.abs(x) < .85 && z < CAR.rear + .04 && z > -CAR.front - .04; };
const hitsKerb = (c, segs) => tyres(c).some(([x, z]) => segs.some(s => segDist(x, z, s) < .1));

/* ---------- Car ---------- */
class Car {
  constructor(type = 'manual') { this.type = type; this.reset(0, 0, 0); }
  reset(x, z, h, on = false) {
    Object.assign(this, { x, z, h, v: 0, a: 0, steer: 0, thr: 0, brk: 0, clu: 0, hand: true, gear: this.type == 'auto' ? 'P' : 0,
      ag: 1, ign: on ? 2 : 0, crank: 0, we: on ? 90 : 0, pitch: 0, y: groundY(x, z), dist: 0, wet: false, stalled: false, sinceShift: 9 });
  }
  get rpm() { return this.we * RPM; }
  get kmh() { return Math.abs(this.v) * 3.6; }
  get neutral() { return this.type == 'auto' ? this.gear == 'N' || this.gear == 'P' : this.gear === 0; }
  ratio() {
    const g = CAR[this.type];
    if (this.neutral) return 0;
    if (this.gear == 'R') return g.rev * g.final;
    return g.gears[this.type == 'auto' ? this.ag : this.gear] * g.final;
  }
  setGear(g) { // returns 'ok', 'grind', 'brake' or 'no'
    if (g === this.gear) return 'ok';
    if (this.type == 'manual') {
      if (this.clu < .6 && g !== 0 && this.ign == 2) return 'grind';
      if (g == 'R' && this.v > .6) return 'grind';
    } else {
      if ((g == 'R' && this.v > .8) || (g == 'D' && this.v < -.8) || (g == 'P' && Math.abs(this.v) > .5)) return 'no';
      if (this.gear == 'P' && this.brk < .2) return 'brake';
      this.ag = 1;
    }
    this.gear = g; return 'ok';
  }
  key() { // off -> on -> crank ; running -> off
    if (this.ign == 0) { this.ign = 1; return 'on'; }
    if (this.ign == 2) { this.ign = 0; return 'off'; }
    if (this.crank > 0) return '';
    if (this.type == 'auto' && !this.neutral) return 'needP';
    if (this.type == 'manual' && !this.neutral && this.clu < .6) { this.v += this.gear == 'R' ? -.5 : .5; return 'lurch'; }
    this.crank = .8; return 'crank';
  }
  step(dt) {
    const N = Math.max(1, Math.ceil(dt * 240)), d = dt / N; let ev = null;
    for (let i = 0; i < N; i++) ev = this.sub(d) || ev;
    return ev;
  }
  sub(dt) {
    const g = CAR[this.type], m = CAR.mass; let ev = null;
    if (this.crank > 0 && (this.crank -= dt) <= 0) { this.crank = 0; this.ign = 2; this.we = 115; this.stalled = false; ev = 'started'; }
    // engine
    const rpm = this.rpm; let Te = 0;
    if (this.ign == 2) {
      const open = 1 - (1 - this.thr) ** (1 + 2 * Math.min(1, 1000 / Math.max(rpm, 1))); // small pedal gives good torque at low rpm
      Te = rpm < 6700 ? open * g.T * Math.max(0, 1 - .55 * ((rpm - g.peak) / 4200) ** 2) : 0;
      if (rpm < 900) Te += Math.min(48, (900 - rpm) * .16);
    }
    Te -= this.we > 0 ? 5 + rpm * .0024 : 0;
    // transmission
    const G = this.ratio(), wd = this.v / CAR.R * G; let Tc = 0, Fd = 0;
    if (this.type == 'manual') {
      const c = smooth((.72 - this.clu) / .5), cap = 190 * c * c;
      if (G) { Tc = clamp(9 * (this.we - wd), -cap, cap); Fd = Tc * G / CAR.R * .92; }
    } else if (G) {
      const we = Math.max(this.we, 1), sr = wd / we, Tp = .0015 * we * we * clamp((1 - sr) * 4, -1, 1);
      Tc = Tp; Fd = Tp * (sr < .85 ? 1 + .9 * (1 - Math.max(sr, 0) / .85) : 1) * G / CAR.R * .9;
      this.sinceShift += dt;
      if (this.gear == 'D' && this.sinceShift > .8) {
        const k = this.v * 3.6, up = [0, 13 + 28 * this.thr, 27 + 42 * this.thr, 44 + 52 * this.thr, 999], n = this.ag;
        if (k > up[n]) { this.ag++; this.sinceShift = 0; } else if (n > 1 && k < up[n - 1] - 7) { this.ag--; this.sinceShift = 0; }
      }
    }
    this.we = Math.max(0, this.we + (Te - Tc) / .12 * dt);
    if (this.ign != 2 && !this.crank && this.neutral) this.we = Math.max(0, this.we - 120 * dt);
    if (this.crank) this.we = 22 + 6 * Math.sin(this.crank * 40);
    if (this.ign == 2 && this.rpm < 420) { this.ign = 1; this.we = 0; this.stalled = true; ev = 'stall'; }
    // body
    const mu = this.wet ? .6 : .85, yF = this.axleY(-CAR.L), yR = this.axleY(0);
    this.pitch = Math.atan2(yF - yR, CAR.L); this.y = yR;
    const grav = -m * 9.81 * Math.sin(this.pitch), aero = -.38 * this.v * Math.abs(this.v);
    const v0 = this.v;
    this.v += (clamp(Fd, -m * 9.81 * .5 * mu, m * 9.81 * .5 * mu) + grav + aero) / m * dt;
    let fr = .13 + this.brk ** 1.3 * 8.6 * (mu / .85) + (this.hand ? 3.6 : 0) + (this.gear == 'P' ? 30 : 0);
    fr = Math.min(fr, this.gear == 'P' ? 30 : 9.81 * mu) * dt;
    this.v = Math.abs(this.v) <= fr ? 0 : this.v - Math.sign(this.v) * fr;
    this.a += ((this.v - v0) / dt - this.a) * Math.min(1, dt * 8);
    let del = this.steer * CAR.maxSteer; // steer: -1 left .. +1 right
    const lim = Math.atan(CAR.L * 6.5 * mu / Math.max(this.v * this.v, .1)); del = clamp(del, -lim, lim);
    this.h -= this.v * Math.tan(del) / CAR.L * dt;
    this.x -= Math.sin(this.h) * this.v * dt; this.z -= Math.cos(this.h) * this.v * dt;
    this.dist += Math.abs(this.v) * dt;
    return ev;
  }
  axleY(lz) { const [x, z] = toWorld(this, 0, lz); return groundY(x, z); }
}

/* ---------- Road paths ---------- */
// points [x, z, cornerRadius]; returns samples every ~1 m with s
function makePath(pts, loop) {
  const out = [], add = (x, z) => { const l = out[out.length - 1]; if (!l || Math.hypot(l[0] - x, l[1] - z) > .01) out.push([x, z]); };
  const n = pts.length;
  const line = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L)); for (let i = 0; i <= k; i++) add(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k); };
  let prev = null, first = null;
  const corner = i => {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], r = p[2] || 0;
    if (!r || (!loop && (i == 0 || i == n - 1))) return [p, p, null];
    const u = [a[0] - p[0], a[1] - p[1]], w = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lw = Math.hypot(...w);
    const co = clamp((u[0] * w[0] + u[1] * w[1]) / lu / lw, -1, 1), th = Math.acos(co), t = Math.min(r / Math.tan(th / 2), lu * .49, lw * .49);
    return [[p[0] + u[0] / lu * t, p[1] + u[1] / lu * t], [p[0] + w[0] / lw * t, p[1] + w[1] / lw * t], p];
  };
  for (let i = 0; i < n; i++) {
    const [A, B, P] = corner(i);
    if (prev) line(prev, A); else first = A;
    if (P) for (let k = 0; k <= 12; k++) { const t = k / 12, q = 1 - t; add(q * q * A[0] + 2 * q * t * P[0] + t * t * B[0], q * q * A[1] + 2 * q * t * P[1] + t * t * B[1]); }
    prev = B;
  }
  if (loop) line(prev, first);
  let s = 0; out.forEach((p, i) => { if (i) s += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]); p[2] = s; });
  return { p: out, len: s, loop };
}
function pathAt(P, s) {
  if (P.loop) s = ((s % P.len) + P.len) % P.len; else s = clamp(s, 0, P.len);
  let a = 0, b = P.p.length - 1; while (b - a > 1) { const m = a + b >> 1; P.p[m][2] <= s ? a = m : b = m; }
  const A = P.p[a], B = P.p[b], t = (s - A[2]) / (B[2] - A[2] || 1);
  return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, Math.atan2(-(B[0] - A[0]), -(B[1] - A[1]))];
}
function locate(P, x, z, near = null, win = 25) { // nearest point: { s, d } with d > 0 to the right
  let best = { e: 1e9, s: 0, d: 0 };
  for (let i = 1; i < P.p.length; i++) {
    const a = P.p[i - 1], b = P.p[i]; if (near !== null && Math.abs(a[2] - near) > win) continue;
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L / L, 0, 1);
    const ex = x - a[0] - t * dx, ez = z - a[1] - t * dz, e = Math.hypot(ex, ez);
    if (e < best.e) best = { e, s: a[2] + t * L, d: (ez * dx - ex * dz) / L };
  }
  return best;
}
const RB = { x: -200, z: -370, r: 11, inner: 7, outer: 15 };
const ring = (a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [RB.x + RB.r * Math.sin(a), RB.z - RB.r * Math.cos(a)]; });
const K = 1.75;
const ROUTE = makePath([[-K, 0], [-K, -150 + K, 6], [-200 - K, -150 + K, 9], [-200 - K, -350], ...ring(232, 395, 14), [-179, -370 - K], [200 + K, -370 - K, 9], [200 + K, -150 + K, 9], [K, -150 + K, 6], [K, -6]]);
const LOOP_SAME = makePath([[-200 - K, -150 + K, 9], [-200 - K, -350], ...ring(232, 395, 14), [-179, -370 - K], [200 + K, -370 - K, 9], [200 + K, -150 + K, 9]], true);
const LOOP_OPP = makePath([[-200 + K, -150 - K, 6], [200 - K, -150 - K, 6], [200 - K, -370 + K, 6], [-181, -370 + K], ...ring(128, 150, 3), [-200 + K, -350]], true);
// outer ring road, one lane each way
const RING_R = makePath([[-320 - K, -150 - K, 12], [320 + K, -150 - K, 12], [320 + K, 180 + K, 12], [-320 - K, 180 + K, 12]], true);
const RING_L = makePath([[-320 + K, -150 + K, 8], [-320 + K, 180 - K, 8], [320 - K, 180 - K, 8], [320 - K, -150 + K, 8]], true);
// every road centre line: [x0, z0, x1, z1, speed limit, name]
const ROADS = [[0, 6, 0, -150, 30, 'Jalan Institut'], [-320, -150, 320, -150, 50, 'Jalan Utama'], [-200, -150, -200, -200, 50, 'Jalan Sekolah'], [-200, -200, -200, -300, 30, 'Jalan Sekolah'], [-200, -300, -200, -466, 50, 'Jalan Sekolah'], [-320, -370, 200, -370, 60, 'Jalan Melati'], [200, -370, 200, -150, 50, 'Jalan Taman Melati'], [320, -150, 320, 180, 70, 'Jalan Pantai'], [-320, 180, 320, 180, 70, 'Jalan Lingkaran Selatan'], [-320, -150, -320, 180, 70, 'Jalan Sawah'], [-200, -150, -200, 180, 50, 'Jalan Sungai'], [-320, -370, -320, -150, 50, 'Jalan Kampung']];
const PLACES = [{ id: 'inst', n: ['Institut memandu', 'Driving institute'], x: 0, z: 20, go: [-K, -8, 0] }, { id: 'kedai', n: ['Deretan kedai', 'Shop row'], x: -110, z: -152, go: [-70, -150 + K, Math.PI / 2] }, { id: 'sek', n: ['Sekolah', 'School'], x: -202, z: -250, go: [-200 - K, -205, 0] }, { id: 'bul', n: ['Bulatan', 'Roundabout'], x: -200, z: -352, go: [-200 - K, -325, 0] }, { id: 'taman', n: ['Taman Melati', 'Taman Melati'], x: 200, z: -260, go: [200 + K, -340, Math.PI] }, { id: 'pantai', n: ['Pantai', 'Beach'], x: 322, z: 20, go: [320 + K, -60, Math.PI] }, { id: 'jam', n: ['Jambatan', 'Bridge'], x: 230, z: 180, go: [305, 180 + K, Math.PI / 2] }, { id: 'pasar', n: ['Pasar malam', 'Night market'], x: -90, z: 182, go: [-30, 180 + K, Math.PI / 2] }, { id: 'sawah', n: ['Sawah padi', 'Paddy fields'], x: -322, z: 40, go: [-320 - K, 130, 0] }, { id: 'kampung', n: ['Kampung', 'Village'], x: -320, z: -260, go: [-320 - K, -175, 0] }, { id: 'minyak', n: ['Stesen minyak', 'Petrol station'], x: -262, z: -146, go: [-215, -150 + K, Math.PI / 2] }];
function nearRoad(x, z) { let b = null; for (const r of ROADS) { const dx = r[2] - r[0], dz = r[3] - r[1], L = Math.hypot(dx, dz), t = clamp(((x - r[0]) * dx + (z - r[1]) * dz) / L / L, 0, 1), px = r[0] + dx * t, pz = r[1] + dz * t, d = Math.hypot(x - px, z - pz); if (!b || d < b.d) b = { d, r, x: px, z: pz, h: Math.atan2(-dx, -dz) }; } return b; }
const sAt = (P, x, z) => locate(P, x, z).s;
if (typeof module != 'undefined') module.exports = { HUMPS, RING_R, RING_L, ROADS, PLACES, nearRoad, CAR, Car, LITAR, HILL, PARK, TIGA, ROUTE, LOOP_SAME, LOOP_OPP, sAt, pathAt, locate, hitsKerb, hitsPole, corners, tyres, toWorld, clamp, groundY };
