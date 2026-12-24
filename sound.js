// sound.js: every sound of the car, made in code (no recordings).
// The engine is a three-cylinder: each firing is a pressure pulse sent through an exhaust pipe and a body that ring.
// That is worked out once for several engine speeds, with and without gas, and the game blends between them.
const ENG = [850, 1300, 1950, 2900, 4100, 5700];

/* One seamless loop. All loops hold whole engine cycles, so they stay in step with each other when blended. */
function engineLoop(rpm, load, sr) {
  const cyc = 120 / rpm, C = Math.max(8, Math.round(1.1 / cyc)), n = Math.round(cyc * C * sr), out = new Float32Array(n), ex = new Float32Array(n); let seed = rpm * 7 + (load ? 3 : 1);
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, per = n / C / 3, hot = [1, .86, 1.09];
  const fire = Array.from({ length: C * 3 }, (_, k) => [(k + [0, .012, -.009][k % 3]) * per, hot[k % 3] * (1 + (rnd() - .5) * (load ? .1 : .16))]);
  const rise = sr * .0007, fall = Math.min(per * .3, sr * (load ? .0042 : .003)), nz = new Float32Array(n).map(() => rnd() * 2 - 1);
  for (const [at, amp] of fire) for (let i = 0; i < per * 1.6; i++) { // blow-down pulse with rough gas noise riding on it
    const j = ((Math.floor(at) + i) % n + n) % n, e = i < rise ? i / rise : Math.exp(-(i - rise) / fall); ex[j] += amp * e * (1 + nz[j] * (load ? .55 : .3));
  }
  let mean = 0; for (const v of ex) mean += v / n; for (let i = 0; i < n; i++) ex[i] -= mean;
  // exhaust pipe: a delayed, softened, upside-down echo. Twice round the loop, so that the end meets the start.
  const D = Math.round(sr * .0068), D2 = Math.round(sr * .0023), pipe = new Float32Array(n), fb = load ? .5 : .62; let lp = 0;
  for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const a = pipe[(i - D + n) % n], b = pipe[(i - D2 + n) % n]; lp += (a - lp) * .42; pipe[i] = ex[i] - lp * fb + b * .16; }
  // what the body and the intake do to it
  const band = (src, f, q, g) => { const w = 2 * Math.PI * f / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const x = src[i], y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; if (r) out[i] += y * g; } };
  band(pipe, 78, 1.1, 1.5); band(pipe, 165, 1.4, 1.5); band(pipe, 310, 1.8, 1.25); band(pipe, 540, 2, load ? 1.15 : .6); band(pipe, 980, 1.8, load ? .85 : .3); band(pipe, 1900, 1.4, load ? .5 : .16);
  if (load) { const suck = nz.map((v, i) => v * (.35 + .65 * Math.max(0, Math.sin(i / per * 2 * Math.PI)))); band(suck, 620, 1.1, .16); band(suck, 1500, 1, .07); }
  const tick = new Float32Array(n); for (let k = 0; k < C * 12; k++) { const at = Math.floor(k * n / C / 12), a = .5 + rnd() * .5; for (let i = 0; i < sr * .0016; i++) tick[(at + i) % n] += nz[(at * 3 + i) % n] * a * Math.exp(-i / (sr * .0005)); }
  band(tick, 3200, 1.6, load ? .1 : .2); // valve gear
  let s = 0; for (const v of out) s += v * v; const k = .2 / Math.sqrt(s / n); for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] * k * 1.5) / 1.5;
  return { d: out, rate: cyc * C * sr / n };
}

const Snd = {
  at: null, // only used by tests, which render without a loudspeaker
  now() { return this.at ?? this.x.currentTime; },
  start() { if (this.x) { this.x.resume?.(); return; } try { this.build(new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { this.x = null; } },
  build(x) {
    this.x = x; const sr = x.sampleRate, G = (v, to) => { const g = x.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, F = (type, f, q, to) => { const b = x.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };
    const lim = x.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 5; lim.attack.value = .004; lim.release.value = .16; this.out = G(.85, x.destination); lim.connect(this.out); this.m = G(1, lim); this.room = G(1, this.m); this.run = G(0, this.room); this.fx = G(.8, this.m); this.live = 0; this.talkT = 0; this.bangT = 0;
    const len = sr * 3, nb = this.nb = x.createBuffer(1, len, sr), d = nb.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // engine: loops -> cabin filter -> gentle overdrive under load
    const drv = x.createWaveShaper(), cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const v = i / 511.5 - 1; cu[i] = Math.tanh(v * 2.6) / Math.tanh(2.6); } drv.curve = cu;
    this.eg = G(0, this.run); this.cab = F('lowpass', 900, .5, this.eg); this.low = F('lowshelf', 130, 1, this.cab); this.low.gain.value = 5; drv.connect(this.low); this.pre = G(.5, drv);
    const t0 = this.now() + .06, R0 = Math.min(sr, 32000); this.L = []; for (const load of [0, 1]) for (const rpm of ENG) { const e = engineLoop(rpm, load, R0), b = x.createBuffer(1, e.d.length, R0); b.copyToChannel(e.d, 0); const s = x.createBufferSource(), g = G(0, this.pre); s.buffer = b; s.loop = true; s.connect(g); s.start(t0); this.L.push({ s, g, rpm, load, k: 1 / e.rate }); }
    // steady noises
    const loop = (type, fr, q, to = this.run) => { const s = x.createBufferSource(); s.buffer = nb; s.loop = true; const g = G(0, to), f = F(type, fr, q, g); s.connect(f); s.start(0, Math.random() * 2); return { f, g, s }; };
    this.road = loop('lowpass', 210, .6); this.hiss = loop('bandpass', 900, .5); this.wind = loop('bandpass', 500, .6); this.rain = loop('highpass', 1600, .3); this.pat = loop('bandpass', 420, .8); this.rub = loop('bandpass', 1300, 1.5); this.wip = loop('bandpass', 700, 1.2);
    this.sq = G(0, this.run); { const f = F('bandpass', 1150, 2.2, this.sq); this.sqo = [870, 1130, 1395].map(fr => { const o = x.createOscillator(), g = G(.1, f); o.type = 'triangle'; o.frequency.value = fr; o.connect(g); o.start(); return [o, fr]; }); const s = x.createBufferSource(), g = G(1.3, f); s.buffer = nb; s.loop = true; s.connect(g); s.start(); }
    this.wh = G(0, this.run); this.who = [1, 2.02].map((k, i) => { const o = x.createOscillator(), g = G([.6, .22][i], this.wh); o.type = 'triangle'; o.connect(g); o.start(); return [o, k]; }); // gear whine
    // one other car: an engine loop and tyre noise that pass from side to side
    this.pan = x.createStereoPanner ? x.createStereoPanner() : G(1); this.og = G(0, this.pan); this.pan.connect(this.run); { const o = this.L.find(l => l.load && l.rpm == 1950), s = x.createBufferSource(), f = F('lowpass', 260, .4, this.og), g = G(.45, f); s.buffer = o.s.buffer; s.loop = true; s.connect(g); s.start(); this.os = s; const q = x.createBufferSource(), h = F('bandpass', 750, .5, G(1.1, this.og)); q.buffer = nb; q.loop = true; q.connect(h); q.start(); }
    // horn: two notes, a little rough
    this.h = G(0, this.m); { const f = F('bandpass', 1500, .55, this.h); for (const [fr, v] of [[408, .4], [511, .36], [410.5, .2]]) { const o = x.createOscillator(), g = G(v, f); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(g); o.start(); } }
    this.p = { clu: 0, brk: 0, rpm: 0, sq: 0 };
  },
  upd(c, wx, o = {}) {
    if (!this.x) return; const n = this.now(), S = (p, v, k = .04) => p.setTargetAtTime(v, n, k), p = this.p, rpm = Math.max(c.rpm, 1), kmh = c.kmh; S(this.run.gain, 1, .05); { const talk = o.duck || n < this.talkT; S(this.room.gain, (talk ? .38 : 1) * (n < this.bangT ? .45 : 1), talk || n < this.bangT ? .05 : .25); S(this.fx.gain, talk ? .4 : .8, .08); }
    // blend the two nearest speeds, and "gas" against "no gas"
    p.ld = (p.ld ?? 0) + (Math.min(1, c.thr * 1.5) - (p.ld ?? 0)) * .22; const ld = p.ld; let i = 0; while (i < ENG.length - 2 && rpm > ENG[i + 1]) i++; const f = Math.max(0, Math.min(1, Math.log(rpm / ENG[i]) / Math.log(ENG[i + 1] / ENG[i])));
    for (const l of this.L) { const q = ENG.indexOf(l.rpm), a = q == i ? Math.cos(f * 1.5708) : q == i + 1 ? Math.sin(f * 1.5708) : 0; S(l.g.gain, a * Math.sqrt(l.load ? ld : 1 - ld), .025); S(l.s.playbackRate, Math.max(rpm, 80) / l.rpm * l.k, .018); } // one floor for all, or they drift apart while the engine is off
    const on = c.we > 8 && !c.crank, bite = c.type == 'manual' && c.clu > .3 && c.clu < .66 && !c.neutral && kmh < 9 ? 1 : 0;
    S(this.pre.gain, .42 + ld * .75 + bite * .12, .05); S(this.cab.frequency, (o.out ? 2600 : 520) + rpm * .16 + ld * (900 + rpm * .28), .05); S(this.eg.gain, on && !S_OFF() ? (.17 + ld * .1 + Math.min(.12, rpm / 40000)) : 0, on ? .04 : .09);
    // road, wind, rain
    const v = Math.min(1.4, kmh / 80); S(this.road.g.gain, v * .5); S(this.road.f.frequency, 130 + kmh * 2.2); S(this.hiss.g.gain, (wx == 'rain' ? .34 : .13) * v); S(this.wind.g.gain, Math.max(0, kmh - 28) ** 1.4 / 1500); S(this.wind.f.frequency, 380 + kmh * 5);
    S(this.rain.g.gain, wx == 'rain' ? .045 : 0); S(this.pat.g.gain, wx == 'rain' ? .09 + Math.random() * .07 : 0, .03); S(this.wip.g.gain, o.wipe ? .05 * Math.abs(Math.sin(o.wipe * Math.PI * 2)) : 0, .03);
    // straight-cut reverse whines, forward gears only a little
    const wf = c.gear == 'R' ? 95 * kmh : 34 * kmh; S(this.wh.gain, c.neutral || kmh < .6 ? 0 : (c.gear == 'R' ? .032 : .004) * Math.min(1, kmh / 5) * (.6 + ld), .05); for (const [w, k] of this.who) S(w.frequency, 60 + wf * k, .03);
    // brakes and tyres
    S(this.rub.g.gain, c.brk > .08 && kmh > 1 ? .035 * c.brk * Math.min(1, kmh / 12) : 0); const lock = Math.max(0, -c.a * Math.sign(c.v || 1) - 7.2) / 1.6, slip = Math.max(0, (o.lat || 0) - 4.6) / 2.2, q = wx == 'rain' ? .25 : 1; p.sq = kmh > 7 ? Math.min(1, Math.max(lock, slip)) * q : 0; S(this.sq.gain, p.sq * .12, .07); for (const [w, fr] of this.sqo) S(w.frequency, fr * (.93 + p.sq * .1 + Math.random() * .03), .04);
    // the nearest other car
    if (o.car) { const [dist, side, vr] = o.car; S(this.og.gain, .34 * Math.min(1, .25 + kmh / 40 + Math.abs(vr) / 10) / (1 + (dist / 5) ** 2), .08); if (this.pan.pan) S(this.pan.pan, side * .8, .06); S(this.os.playbackRate, Math.max(.5, 1.05 + vr * .012), .1); } else S(this.og.gain, 0);
    // things that happen by themselves: clutch and brake pedals, rev limiter
    if (p.clu < .5 && c.clu >= .5) this.hit(210, .09, .28); if (p.clu > .85 && c.clu <= .85) this.hit(330, .05, .12); if (p.brk < .15 && c.brk >= .15) this.hit(160, .08, .2); if (p.brk > .3 && c.brk < .05 && !p.up) { p.up = 1; this.hit(420, .05, .1); } if (c.brk > .3) p.up = 0; p.clu = c.clu; p.brk = c.brk;
    if (p.v > .25 && c.v == 0 && c.brk > .3) this.creak(); p.v = Math.abs(c.v);
  },
  talk(sec) { if (this.x) this.talkT = Math.max(this.talkT, this.now() + sec); },
  // only so many small sounds at once; the loud ones always get through
  busy(vol) { return this.at === null && this.live > (vol > .45 ? 34 : 16); }, held(node) { this.live++; node.onended = () => { this.live--; }; },
  mute() { if (this.x) { this.run.gain.setTargetAtTime(0, this.now(), .04); this.h.gain.setTargetAtTime(0, this.now(), .02); } },
  horn(on) { this.x && this.h.gain.setTargetAtTime(on ? .75 : 0, this.now(), on ? .008 : .02); },
  hit(fr = 180, len = .12, vol = .5, type = 'lowpass', dt = 0, q = 1) { if (!this.x || this.busy(vol)) return; const x = this.x, n = this.now() + dt, s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); s.buffer = this.nb; f.type = type; f.frequency.value = fr; f.Q.value = q; g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(vol, n + .002); g.gain.exponentialRampToValueAtTime(.0008, n + len); s.connect(f); f.connect(g); g.connect(this.fx); this.held(s); s.start(n, Math.random() * 2); s.stop(n + len + .02); },
  // metal: a few tones that ring and die
  ring(list, len, vol, dt = 0) { if (!this.x || this.busy(vol * 4)) return; const x = this.x, n = this.now() + dt; list.forEach((f, i) => { const o = x.createOscillator(), g = x.createGain(), l = len / (1 + i * .5); o.frequency.value = f; g.gain.setValueAtTime(vol / (1 + i * .6), n); g.gain.exponentialRampToValueAtTime(.0005, n + l); o.connect(g); g.connect(this.fx); this.held(o); o.start(n); o.stop(n + l + .02); }); },
  // another driver's horn: two notes, from the left or the right
  toot(f, len, vol, pan = 0, dt = 0) { if (!this.x) return; const x = this.x, n = this.now() + dt, g = x.createGain(), l = x.createBiquadFilter(), p = x.createStereoPanner?.(); l.type = 'lowpass'; l.frequency.value = 2100; g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(vol, n + .015); g.gain.setValueAtTime(vol, n + len); g.gain.linearRampToValueAtTime(.0001, n + len + .05); for (const k of [1, 1.26]) { const o = x.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * k; o.connect(l); this.held(o); o.start(n); o.stop(n + len + .07); } l.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(this.fx); } else g.connect(this.fx); },
  // gear stick: leaves one gate, slides, then locks home with a click and a deeper thud in the box
  gear(g, auto) { const r = .94 + Math.random() * .12; if (auto) { this.hit(1500, .035, .4, 'bandpass'); this.ring([620 * r, 1480 * r], .05, .07); this.hit(120, .12, .6, 'lowpass', .09); return; } this.hit(900, .04, .32, 'bandpass'); if (g === 0) { this.ring([410 * r, 930 * r], .05, .05); return; } this.hit(1700, .07, .1, 'bandpass', .02); this.hit(2100, .03, .5, 'bandpass', .075); this.ring([520 * r, 1240 * r, 2350 * r], .075, .11, .075); this.hit(135, .13, .85, 'lowpass', .08); },
  grind() { if (!this.x) return; for (let i = 0; i < 17; i++) { this.hit(1250 + Math.random() * 900, .035, .55, 'bandpass', i * .026, 3); this.ring([760 + Math.random() * 240, 1730], .03, .06, i * .026); } },
  brakeLever(up) { if (up) { for (let i = 0; i < 6; i++) { this.hit(2300 + i * 90, .022, .42, 'bandpass', i * .045, 2); this.ring([1150 + i * 40, 2700], .025, .05, i * .045); } this.hit(240, .09, .3, 'lowpass', .27); } else { this.hit(1900, .025, .45, 'bandpass', 0, 2); this.hit(180, .13, .65, 'lowpass', .07); this.ring([330, 780], .08, .08, .07); } },
  // starter motor: whines, and drags on every compression
  crank() { if (!this.x) return; const x = this.x, n = this.now(), T = .84, g = x.createGain(), f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; f.connect(g); g.connect(this.m); g.gain.setValueAtTime(0, n); for (let t = 0; t < T; t += .012) g.gain.linearRampToValueAtTime((.16 + .1 * Math.sin(t * 62)) * (t < T - .04 ? 1 : 0), n + t); g.gain.setValueAtTime(0, n + T); for (const [fr, v] of [[310, .5], [622, .3], [1240, .16]]) { const o = x.createOscillator(), a = x.createGain(); o.type = 'sawtooth'; a.gain.value = v; for (let t = 0; t <= T; t += .03) o.frequency.linearRampToValueAtTime(fr * (Math.min(1, .55 + t * 3) + .07 * Math.sin(t * 62)), n + t + .001); o.connect(a); a.connect(f); o.start(n); o.stop(n + T); } this.hit(700, .06, .5, 'bandpass'); for (let i = 0; i < 8; i++) this.hit(150, .08, .45, 'lowpass', .05 + i * .1); },
  caught() { this.hit(110, .3, .7); this.hit(420, .18, .3); },
  stall() { for (let i = 0; i < 4; i++) { this.hit(95, .13, 1 - i * .2, 'lowpass', i * .085); this.ring([58, 116], .1, .25 - i * .05, i * .085); } this.hit(600, .12, .25, 'bandpass', .3); },
  // metal folding: a deep thud, a crunch that rattles on, and ringing sheet metal
  crash(J, wood) { if (!this.x) return; const now = this.now(), k = Math.min(1, J / 12); if (now < (this.crT || 0) && k < this.crK + .25) return; this.crT = now + .14 + k * .3; this.crK = k; this.bangT = now + .15 + k * .45; const n = 3 + Math.round(k * 8); this.hit(70, .35 + k * .3, .7 + k * .5); this.hit(150, .2, .8); this.hit(wood ? 420 : 900, .16 + k * .2, .4 + k * .4, 'bandpass', 0, .6); for (let i = 0; i < n; i++) { const t = Math.random() ** 1.6 * (.1 + k * .5); this.hit(350 + Math.random() * 2400, .03 + Math.random() * .07, (.25 + k * .4) * (1 - t), 'bandpass', t, 1.4); if (i % 2) this.ring([180 + Math.random() * 500, 700 + Math.random() * 1500], .08 + k * .2, .05 + k * .05, t); } },
  glass(k) { if (k < .5) { this.hit(4200, .05, .5, 'highpass'); this.ring([3100, 5200], .05, .05); for (let i = 0; i < 4; i++) this.hit(5000 + Math.random() * 2500, .025, .22, 'bandpass', .02 + i * .03, 3); return; } this.hit(3600, .32, .75, 'highpass'); if (this.now() < (this.glT || 0)) return; this.glT = this.now() + .3; for (let i = 0; i < 16; i++) { const t = .06 + Math.random() ** 1.5 * .9; this.ring([2600 + Math.random() * 5200], .05 + Math.random() * .1, .055 * (1 - t * .7), t); if (i % 3 == 0) this.hit(5200 + Math.random() * 2600, .03, .2, 'bandpass', t, 3); } },
  scrape(k) { this.hit(1500 + Math.random() * 1700, .09, .1 + k * .28, 'bandpass', 0, 1.2); this.ring([1200 + Math.random() * 1600], .05, .02 + k * .02); },
  panel() { this.hit(260, .16, .6); this.hit(1300, .1, .5, 'bandpass'); this.ring([240, 610, 1370], .3, .1); },
  bag() { this.hit(300, .09, 1); this.hit(1800, .4, .4, 'bandpass', .02, .4); },
  hump(k) { this.hit(85, .16, .5 + k * .5); this.hit(75, .18, .4 + k * .5, 'lowpass', .13); if (k > .6) this.hit(800, .08, .3, 'bandpass'); },
  // a tyre meeting a kerb: rubber slap, then the suspension
  kerb(k) { this.hit(105, .1, .35 + k * .5); this.hit(330, .05, .12 + k * .2, 'bandpass'); this.hit(62, .16, .2 + k * .5, 'lowpass', .035); if (k > .8) this.hit(900, .06, .22, 'bandpass', .03); },
  creak() { this.hit(260, .1, .14); },
  belt(on) { this.hit(700, .16, .12, 'bandpass'); if (on) { this.hit(2600, .03, .5, 'bandpass', .15, 2); this.ring([1900, 3300], .04, .09, .15); } else { this.hit(1800, .03, .4, 'bandpass', 0, 2); this.hit(1100, .22, .12, 'bandpass', .05); } },
  click() { this.hit(2300, .018, .28, 'bandpass', 0, 2); },
  tick(hi) { this.hit(hi ? 2500 : 1750, .022, .4, 'bandpass', 0, 3); this.ring([hi ? 1850 : 1250], .02, .05); }
};
const S_OFF = () => typeof S != 'undefined' && S.snd === false;
