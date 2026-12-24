// race.js: "Street drive". An arcade way of driving, separate from the lessons: strong engine, quick steering,
// drifts with the handbrake, nitro and a chase camera. The numbers are our own; the lessons keep the real car physics.
const TOPS = [0, 13, 22, 32, 43, 60];
const RC = { D: 0, w: 0, ca: 0, sh: 0, g: 1, sq: 0, hiss: 0, nos: 1, on: 0, beta: 0,
  reset() { Object.assign(this, { D: 0, w: 0, ca: car.h, sh: 0, g: 1, sq: 0, hiss: 0, on: 0, beta: 0 }); car.vs = 0; } };
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));

function raceDrive(dt) {
  const c = car, gas = Math.min(1, Math.max(I.up, I.tg * 3)), brk = Math.min(1, Math.max(I.dn, I.tb * 2)), hb = I.hb ? 1 : 0; c.hand = false; c.ign = 2; c.clu = 0; c.gear = c.type == 'auto' ? 'D' : 1; c.vs = c.vs || 0;
  c.thr += clamp(gas - c.thr, -8 * dt, 7 * dt); c.brk += clamp(brk - c.brk, -9 * dt, 9 * dt);
  // steering: quick, and the front wheels turn less the faster you go
  const want = I.sw !== null ? clamp(I.sw * 1.8, -1, 1) : I.r - I.l, back = Math.abs(want) < Math.abs(c.steer) || want * c.steer < 0; c.steer += clamp(want - c.steer, -(back ? 6.5 : 3.6) * dt, (back ? 6.5 : 3.6) * dt);
  let f = c.v, s = c.vs; const v = Math.abs(f), v0 = f, sp = Math.hypot(f, s);
  // engine, five quick automatic gears, nitro
  RC.sh -= dt; const on = (I.clu || I.tc) && RC.nos > .02 && gas > .1 && f > 3 ? 1 : 0; RC.on += (on - RC.on) * Math.min(1, dt * 7); RC.nos = clamp(RC.nos + (on ? -.3 : .055 + RC.D * .16) * dt, 0, 1);
  const rpm = () => Math.max(950, v / TOPS[RC.g] * 6700); if (RC.sh < -.25 && f > 0) { if (rpm() > 6350 && RC.g < 5 && c.thr > .2) shiftTo(RC.g + 1); else if (RC.g > 1 && v / TOPS[RC.g - 1] * 6700 < 4900) shiftTo(RC.g - 1); }
  const max = 50 + RC.on * 12; let a = 0;
  if (f > -.4) { a = c.thr * (RC.sh > 0 ? .25 : 1) * (9.2 + RC.on * 7) * (1 - DM.eng * .3) * Math.max(0, 1 - (v / max) ** 1.7); if (c.brk > .05 && f > .3) a -= c.brk * 14; else if (c.brk > .05 && c.thr < .1) a = -5.5 * c.brk; }
  else a = c.thr > .05 ? 15 * c.thr : c.brk > .05 ? -5.5 * c.brk * Math.max(0, 1 - v / 12) : 0;
  const roll = (.9 + .0016 * v * v + hb * 4.5) * (c.thr > .1 && f > 0 && !hb ? .25 : 1); f += a * dt; if (!(c.brk > .05 && v < .5)) f = Math.abs(f) < roll * dt && !a ? 0 : f - Math.sign(f) * Math.min(Math.abs(f), roll * dt);
  // turning. A drift starts with the handbrake and lasts while the car is sideways and on the gas
  const beta = RC.beta = sp > 2 ? Math.atan2(s, Math.max(v, .1)) * (f < 0 ? -1 : 1) : 0, slide = Math.abs(beta) > .15 && c.thr > .25 && f > 6; const goal = hb && sp > 6 ? 1 : slide ? .82 : 0; RC.D += clamp(goal - RC.D, -1.7 * dt, 5 * dt);
  const del = c.steer * .62 / (1 + (v / 13) ** 1.42), grip = 17 / Math.max(v, 3); let w = clamp(f * Math.tan(del) / CAR.L, -grip, grip) * (1 + RC.D * .35) + c.steer * RC.D * 1.15 * Math.min(1, sp / 9); w += beta * (2.4 - RC.D * 1.05) * Math.min(1, sp / 8); if (Math.abs(beta) > 1) w += beta * 2;
  RC.w += (w - RC.w) * Math.min(1, dt * 9); let X = -Math.sin(c.h) * f + Math.cos(c.h) * s, Z = -Math.cos(c.h) * f - Math.sin(c.h) * s; c.h -= RC.w * dt;
  f = -Math.sin(c.h) * X - Math.cos(c.h) * Z; s = Math.cos(c.h) * X - Math.sin(c.h) * Z; const k = Math.exp(-dt * (9 - RC.D * 7.5) * (c.wet ? .7 : 1)), lost = Math.abs(s) * (1 - k); s *= k; if (f > 5) { f = Math.min(Math.max(f, sp), f + lost * .6); f -= Math.min(1, Math.abs(beta)) * (6 + v * .22) * dt; }
  c.v = f; c.vs = s; X = -Math.sin(c.h) * f + Math.cos(c.h) * s; Z = -Math.cos(c.h) * f - Math.sin(c.h) * s; c.x += X * dt; c.z += Z * dt; c.dist += sp * dt; c.a += ((f - v0) / dt - c.a) * Math.min(1, dt * 8);
  const yF = c.axleY(-CAR.L), yR = c.axleY(0); c.pitch = Math.atan2(yF - yR, CAR.L); c.y = yR;
  // revs for the ears and the dial, tyre slip for squeal, smoke and marks
  const spin = gas > .8 && f > .2 && f < 7 ? 1 - f / 7 : 0, tr = f < -.3 ? 1500 + v * 330 : Math.max(rpm(), spin * 5600, 950 + c.thr * (v < 1 ? 4200 : 0)); c.we += (tr / RPM - c.we) * Math.min(1, dt * 13);
  RC.sq = clamp(Math.max(Math.abs(s) / 5, spin * .7, c.brk > .8 && f > 9 ? .5 : 0), 0, 1); if (RC.sq > .3) { const n = Math.random() < RC.sq * dt * 60; for (const lx of [-.7, .7]) { const p = toWorld(c, lx, 0); if (n) puff(p[0], p[1], RC.sq); skid(lx, p[0], p[1], c.h); } } else skidCut();
  if (on && (RC.hiss -= dt) < 0) { RC.hiss = .07; Snd.hit(3000, .14, .2, 'bandpass', 0, .6); Snd.hit(240, .12, .22); } if (!on && RC.was) Snd.hit(3600, .22, .3, 'bandpass', 0, .7); RC.was = on;
}
function shiftTo(g) { const up = g > RC.g; RC.g = g; RC.sh = up ? .13 : .05; Snd.gear(1, false); FEEL.kick(up ? .7 : .3); buzz(12); if (up && car.thr > .7) Snd.hit(170, .1, .5, 'lowpass', .03); }

// no progress for three seconds with a pedal down: back to the nearest road
function raceStuck(dt) { const c = car, q = RC.st || (RC.st = { x: c.x, z: c.z, t: 0 }); if (Math.hypot(c.x - q.x, c.z - q.z) > 5 || (!I.up && !I.tg && !I.dn && !I.tb)) { q.x = c.x; q.z = c.z; q.t = 0; } else if ((q.t += dt) > 3) { RC.st = null; const n = nearRoad(c.x, c.z); jump(n.x, n.z, n.h); } }

/* tyre smoke and tyre marks */
const FX = (() => { const s = W.scene, T = THREE, M = 110, t = W.tex(W.cv(128, 128, g => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 34, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, q = 26 - r * .3, d = g.createRadialGradient(x, y, 1, x, y, q); d.addColorStop(0, 'rgba(255,255,255,.22)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); } }));
  const q = new T.InstancedBufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); const aP = new T.InstancedBufferAttribute(new Float32Array(M * 4), 4), aC = new T.InstancedBufferAttribute(new Float32Array(M * 4), 4); q.setAttribute('aP', aP); q.setAttribute('aC', aC); q.instanceCount = 0;
  const cloud = new T.Mesh(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: t } }, vertexShader: 'attribute vec4 aP, aC; varying vec2 u; varying vec4 c; void main() { u = position.xy * .5 + .5; c = aC; float a = aP.x * 7. + aP.w; vec2 p = mat2( cos( a ), sin( a ), - sin( a ), cos( a ) ) * position.xy; vec4 v = viewMatrix * vec4( aP.xyz, 1. ); v.xy += p * aP.w; gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform sampler2D m; varying vec2 u; varying vec4 c; void main() { gl_FragColor = vec4( c.rgb, c.a * texture2D( m, u ).a ); }' })); cloud.frustumCulled = false; cloud.renderOrder = 4; cloud.visible = false; s.add(cloud); const P = Array.from({ length: M }, () => ({ on: false }));
  const N = 700, a = new Float32Array(N * 18), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#101113', transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 })); m.frustumCulled = false; m.visible = false; s.add(m); return { P, i: 0, N, a, g, k: 0, last: {}, aP, aC, q, cloud, marks: m }; })();
const SMOKE = [.8, .82, .84], DUST = [.62, .43, .28], DRY = [.6, .55, .4], SPRAY = [.72, .77, .8];
function puff(x, z, q, y = .25, c = SMOKE, life = 1.1, big = 1) { const p = FX.P[FX.i++ % FX.P.length]; Object.assign(p, { t: 0, q, on: true, x: x + Math.random() * .3 - .15, y, z: z + Math.random() * .3 - .15, vx: Math.random() - .5, vz: Math.random() - .5, vy: .9, c, life, big }); return p; }
function puffs(dt) { let n = 0; for (const p of FX.P) if (p.on) { p.t += dt; const k = p.t / p.life; if (k > 1) { p.on = false; continue; } p.x += p.vx * dt; p.z += p.vz * dt; p.y += dt * p.vy * (1 - k * .5); const s = (.35 + k * 1.45) * p.big; FX.aP.setXYZW(n, p.x, Math.max(p.y, s * .45), p.z, s); FX.aC.setXYZW(n++, p.c[0], p.c[1], p.c[2], .85 * p.q * (1 - k) * Math.min(1, k * 9)); } FX.cloud.visible = n > 0; FX.q.instanceCount = n; if (n) FX.aP.needsUpdate = FX.aC.needsUpdate = true; }
// dust from soil and dry grass, spray from a wet road
let dustT = 0; function dust(dt) { const c = car, v = Math.hypot(c.v, c.vs || 0); if (v < 2.6 || (dustT -= dt) > 0) return; dustT = .034; for (const s of [-.7, .7]) { const [x, z] = toWorld(c, s, .1), u = LOOK.under(x, z); if (Math.random() > .35 + v * .04) continue; const back = Math.min(3, v * .12);
  if (c.wet) { if (v > 7) { const p = puff(x, z, Math.min(.32, v * .014), .2, SPRAY, .5, .8); p.vx += Math.sin(c.h) * back; p.vz += Math.cos(c.h) * back; } } else if (u.soil > .28 || u.grass > .5) { const p = puff(x, z, Math.min(.62, .1 + v * .035) * (u.soil > .28 ? 1 : .5), .2, u.soil > .28 ? DUST : DRY, .9 + Math.min(1.3, v * .06), 1 + Math.min(1.1, v * .05)); p.vx += Math.sin(c.h) * back; p.vz += Math.cos(c.h) * back; } } }
function skid(id, x, z, h) { const cx = Math.cos(h) * .085, cz = -Math.sin(h) * .085, y = car.y + .025, L = FX.last[id]; if (L && Math.hypot(L.x - x, L.z - z) < .28) return; if (L && Math.hypot(L.x - x, L.z - z) < 4) { const o = (FX.k++ % FX.N) * 18, q = [L.a, L.b, L.c, L.d, x - cx, z - cz, x + cx, z + cz], T = [0, 2, 4, 4, 2, 6]; T.forEach((j, i) => { FX.a[o + i * 3] = q[j]; FX.a[o + i * 3 + 1] = y; FX.a[o + i * 3 + 2] = q[j + 1]; }); FX.g.attributes.position.needsUpdate = true; FX.marks.visible = true; } FX.last[id] = { x, z, a: x - cx, b: z - cz, c: x + cx, d: z + cz }; }
function skidCut() { FX.last = {}; }
function raceClear() { FX.P.forEach(p => p.on = false); FX.marks.visible = false; FX.a.fill(0); FX.g.attributes.position.needsUpdate = true; skidCut(); body.rotation.set(0, 0, 0); DM.repair(); }

/* chase camera: swings behind the way the car is moving, pulls back and widens with speed */
function raceCam(dt) {
  const c = car, v = Math.abs(c.v), to = c.h - RC.beta * .7 * (c.v > 0 ? 1 : 0); RC.ca = snap ? c.h : RC.ca + angle(to - RC.ca) * (1 - Math.exp(-dt * 6.5)); const a = RC.ca + U.yaw, d = 5.4 + v * .022 + RC.on * .7 + 1.4, jx = calm ? 0 : (Math.sin(clock * 61) + Math.sin(clock * 47)) * (Math.max(0, v - 18) * .00035 + RC.on * .006 + FEEL.j * .02), fx = c.x - Math.sin(c.h) * 1.3, fz = c.z - Math.cos(c.h) * 1.3;
  cam.position.set(fx + Math.sin(a) * d, c.y + 1.75 + jx + Math.max(0, U.pit) * 3, fz + Math.cos(a) * d); cam.lookAt(fx - Math.sin(a) * 5, c.y + 1.02 + jx * .5, fz - Math.cos(a) * 5); if (!calm) cam.rotateZ(clamp(RC.w * Math.min(1, v / 14), -1.4, 1.4) * -.022);
  const goal = (cam.userData.base || 61) - 3 + Math.min(20, v * .42) + RC.on * 9; cam.userData.f = snap ? goal : (cam.userData.f || goal) + (goal - (cam.userData.f || goal)) * Math.min(1, dt * 4); if (Math.abs(cam.fov - cam.userData.f) > .02) { cam.fov = Math.min(100, cam.userData.f); cam.updateProjectionMatrix(); }
  body.rotation.set(clamp(c.a, -12, 12) * .0035, 0, clamp(RC.w * v * .0055, -.075, .075));
}
