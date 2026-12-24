// life.js: people around town, and drivers who honk. People are drawn as a few shared shapes, so a crowd stays cheap.
// Nobody can be hit: people run out of the way, and the car can never overlap a person.
const LIFE = (() => {
  const T = THREE, V = [], pick = a => a[Math.random() * a.length | 0], R0 = (a, b) => a + Math.random() * (b - a);
  const SH = ['#c7386a', '#e8e8ee', '#1f6fd1', '#f0b400', '#2d9a57', '#7b3fa0', '#d8572a', '#20303f', '#7fb7c9', '#c9c2b0'], TR = ['#26324a', '#1d1f23', '#5a4d3c', '#3c4a5c'], SK = ['#a4734f', '#8a5a3c', '#c2926b', '#6f4630'], TU = ['#e9dfd0', '#c86b86', '#2f5d8a', '#3f7f6a', '#1f2126', '#b9a3d0'];
  // [ax, az, bx, bz, how many, children?]
  const WALK = [[-174, -159.4, -88, -159.4, 6], [-174, -158, -88, -158, 5], [58, -159.2, 144, -158.2, 6], [-104, -379.3, -4, -378.4, 5], [-205.7, -288, -205.7, -212, 8, 1], [205.9, -330, 205.9, -190, 6], [5.6, -122, 5.6, -20, 4], [-138, 189, -66, 189, 9], [-130, 194, -40, 194, 5], [340, -36, 340, 38, 7], [-324.7, -300, -324.7, -190, 4]];
  const STAND = [[-120, 189.4], [-111, 189.2], [-93, 189.4], [-84, 189.3], [-75, 189.4], [-102, 189.3], [339, -21], [339, 6], [-139, -158.3], [-137.8, -157.9], [-100, -158.2], [90, -158.4], [91, -158], [-205.4, -246]];
  const add = (a, still, kid) => { const w = Math.random() < .5, t = w && Math.random() < .75; V.push({ x: 0, z: 0, a, still, k: Math.random(), dir: Math.random() < .5 ? 1 : -1, off: R0(-.5, .5), v: R0(.95, 1.5), h: 0, ph: Math.random() * 6, rest: 0, fx: 0, fz: 0, run: 0, s: kid ? R0(.68, .82) : R0(.93, 1.05), c: [pick(SH), pick(TR), pick(SK), t ? pick(TU) : pick(['#15120f', '#2a1c12', '#1b1b1e'])], tud: t, skirt: t && Math.random() < .7 }); };
  for (const q of WALK) for (let i = 0; i < q[4]; i++) add(q, 0, q[5]); for (const q of STAND) add([q[0], q[1], q[0], q[1]], 1);
  for (const p of V) { p.x = p.a[0] + (p.a[2] - p.a[0]) * p.k; p.z = p.a[1] + (p.a[3] - p.a[1]) * p.k; p.h = p.still ? (p.z > 180 ? Math.PI : p.x > 330 ? Math.PI / 2 : R0(0, 6)) : 0; }
  const N = V.length, M = o => new T.MeshStandardMaterial({ roughness: .85, ...o }), cap = (r, l, y) => new T.CapsuleGeometry(r, l, 4, 9).translate(0, y, 0), G = {
    body: [cap(.16, .44, 1.14).scale(1, 1, .74), 0], armL: [cap(.045, .44, -.25), 0], armR: [cap(.045, .44, -.25), 0], head: [new T.SphereGeometry(.113, 14, 11).scale(.92, 1.12, 1).translate(0, 1.64, 0), 2], neck: [cap(.048, .1, 1.5), 2],
    legL: [cap(.074, .6, -.39), 1], legR: [cap(.074, .6, -.39), 1], hair: [new T.SphereGeometry(.124, 14, 9, 0, 7, 0, 1.75).rotateX(.42).translate(0, 1.665, .012), 3],
    tud: [new T.LatheGeometry([[.235, 1.3], [.2, 1.42], [.125, 1.53], [.137, 1.66], [.1, 1.76], [0, 1.795]].map(q => new T.Vector2(...q)), 16, .62, Math.PI * 2 - 1.24).rotateY(Math.PI), 3], skirt: [new T.CylinderGeometry(.165, .235, .84, 14, 1, true).translate(0, .56, 0), 0] };
  const I0 = {}; for (const k in G) { const m = I0[k] = new T.InstancedMesh(G[k][0], M(k == 'tud' || k == 'skirt' ? { side: T.DoubleSide } : {}), N); m.frustumCulled = false; m.castShadow = k == 'body' || k == 'legL' || k == 'legR' || k == 'skirt'; m.count = 0; m.setColorAt(0, new T.Color('#fff')); W.scene.add(m); }
  const root = new T.Object3D(), part = new T.Object3D(), col = new T.Color(), mm = new T.Matrix4(); root.rotation.order = 'YXZ';
  function put(k, n, x, y, rx, rz, c) { part.position.set(x, y, 0); part.rotation.set(rx, 0, rz); part.updateMatrix(); mm.multiplyMatrices(root.matrix, part.matrix); const m = I0[k]; m.setMatrixAt(n[k] = (n[k] || 0), mm); m.setColorAt(n[k]++, col.set(c)); }
  function step(p, dt) {
    const d = Math.hypot(p.x - car.x, p.z - car.z), sp = Math.hypot(car.v, car.vs || 0); let run = 0;
    if (d < 5 + sp * 1.1 && G0()) { const [lx, lz] = toLocal(car, p.x, p.z), f = car.v >= 0 ? -lz - 3.2 : lz - .5; // in front of the car, or behind it when reversing
      if (sp > 2.5 && f > -3.5 && f < sp * 1.1 + 2 && Math.abs(lx) < 2.6) { const s = lx < 0 ? -1 : 1; p.fx = Math.cos(car.h) * s; p.fz = -Math.sin(car.h) * s; p.run = 1.1; }
      if (Math.abs(lx) < 1.25 && lz < .95 && lz > -3.65) { const s = lx < 0 ? -1 : 1, o = 1.25 * s - lx; p.x += Math.cos(car.h) * o; p.z -= Math.sin(car.h) * o; } }
    if (p.run > 0) { p.run -= dt; run = 1; p.x += p.fx * 5.2 * dt; p.z += p.fz * 5.2 * dt; p.h = Math.atan2(-p.fx, -p.fz); p.ph += dt * 15; return 1; }
    if (p.rest > 0) { p.rest -= dt; return 0; } const [ax, az, bx, bz] = p.a, L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L, nz = (bx - ax) / L; if (!p.still) { p.k += p.dir * p.v * dt / L; if (p.k > 1 || p.k < 0) { p.k = clamp(p.k, 0, 1); p.dir *= -1; p.rest = R0(1, 5); } else if (Math.random() < dt * .02) p.rest = R0(1, 4); }
    const tx = ax + (bx - ax) * p.k + nx * p.off * p.dir, tz = az + (bz - az) * p.k + nz * p.off * p.dir, dx = tx - p.x, dz = tz - p.z, e = Math.hypot(dx, dz); if (e < .02) return 0; const m = Math.min(e, (e > .5 ? 1.9 : p.v * 1.3) * dt); p.x += dx / e * m; p.z += dz / e * m; const want = Math.atan2(-dx, -dz); if (!p.still || e > .3) p.h += Math.atan2(Math.sin(want - p.h), Math.cos(want - p.h)) * Math.min(1, dt * 7); p.ph += m * 5.2; return .55;
  }
  const G0 = () => !['menu', 'result', 'rpk'].includes(G_mode()), G_mode = () => G$.mode; let G$ = { mode: 'menu' };
  return { V, I0,
    upd(dt, g) { G$ = g; const n = {}; for (const p of V) { if (Math.abs(p.x - car.x) > 135 || Math.abs(p.z - car.z) > 135) continue; const w = step(p, dt), a = Math.sin(p.ph) * w; root.position.set(p.x, groundY(p.x, p.z) + (w ? Math.abs(Math.cos(p.ph)) * .025 * w : 0), p.z); root.rotation.set(w == 1 ? -.16 : 0, p.h, 0); root.scale.setScalar(p.s); root.updateMatrix();
        put('body', n, 0, 0, 0, 0, p.c[0]); put('head', n, 0, 0, 0, 0, p.c[2]); put('neck', n, 0, 0, 0, 0, p.c[2]); put(p.tud ? 'tud' : 'hair', n, 0, 0, 0, 0, p.c[3]); if (p.skirt) put('skirt', n, 0, 0, a * .08, 0, p.c[0]);
        const up = w == 1 ? 2.3 : 0; put('armL', n, -.2, 1.4, up - a * .9, -.1, p.c[0]); put('armR', n, .2, 1.4, up + a * .9, .1, p.c[0]); const l = p.skirt ? .45 : 1; put('legL', n, -.085, .84, a * l, 0, p.c[1]); put('legR', n, .085, .84, -a * l, 0, p.c[1]); }
      for (const k in I0) { const m = I0[k]; m.count = n[k] || 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } } },
    // a driver uses the horn. kind: 0 short tap, 1 long and angry
    honk(a, kind = 0) { if (a.hk > clock) return; a.hk = clock + (kind ? 4 : R0(2.6, 5)); a.fl = clock + .8; const [x, z] = toLocal(car, a.x, a.z), d = Math.hypot(x, z), v = clamp(1.1 - d / 45, 0, 1) * .22; if (v < .01 || S_OFF()) return; const f = a.col == 'moto' ? 520 : a.col == 'lorry' ? 250 : 380 + (a.m.id % 5) * 18; Snd.toot(f, kind ? .75 : .16, v, clamp(x / 6, -.9, .9)); if (!kind) Snd.toot(f, .22, v, clamp(x / 6, -.9, .9), .25); }
  };
})();
