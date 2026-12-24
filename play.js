// play.js: rewards and goals. Stars, the way to the full test, places to find, checkpoints and drift points.
const LEVELS = () => ['learn', ...LES];
const starsOf = r => !r || !r.pass ? 0 : r.a >= r.b ? 3 : r.a / r.b >= .9 ? 2 : 1;
const doneOf = id => id == 'learn' ? !!DB.learned : !!DB.best[S.type + '.' + id]?.pass;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>';
const starRow = (n, big) => `<span class="stars${big ? ' big' : ''}" role="img" aria-label="${n}/3">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}" style="--i:${i}">${STAR}</i>`).join('')}</span>`;

const RW = {
  ding(f = 880, v = .09, d = 0) { if (!S_OFF()) Snd.ring([f, f * 2, f * 3.01], .32, v, d); },
  step() { this.ding(990, .06); this.ding(1320, .06, .08); },
  good() { this.ding(784); this.ding(988, .09, .09); this.ding(1175, .1, .18); },
  // stars land one by one, each a little higher than the last
  win(n) { [659, 784, 1047].slice(0, n).forEach((f, i) => { this.ding(f, .13, .3 + i * .28); setTimeout(() => buzz(18), 300 + i * 280); }); if (n == 3) { this.ding(1319, .1, 1.15); this.ding(1568, .1, 1.25); } this.confetti(n * 14); },
  confetti(n) { if (calm) return; const h = el('<div class="conf" aria-hidden="true"></div>'), C = ['#ffc800', '#1f6fd1', '#f3f6f9', '#35c46f', '#e5322d']; for (let i = 0; i < n; i++) { const b = document.createElement('b'); b.style.cssText = `left:${Math.random() * 100}%;background:${C[i % 5]};animation-delay:${(.3 + Math.random() * .9).toFixed(2)}s;--x:${(Math.random() * 160 - 80) | 0}px;--r:${(Math.random() * 900 - 450) | 0}deg`; h.append(b); } document.body.append(h); setTimeout(() => h.remove(), 4200); },
  flash() { const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); },

  /* ---- one run of Free drive or Street drive ---- */
  reset() { Object.assign(this, { score: 0, pts: 0, dt: 0, gap: 0, hitT: -9, goal: null, cp: 0, msgT: 0, km: 0 }); $('#combo').textContent = ''; $('#goal').hidden = true; $('#rush').style.opacity = 0; $('#kb').classList.remove('gone'); for (const a of AI) a.nm = 0; },
  msg(s, k = '') { const c = $('#combo'); setT(c, s); c.className = 'hud ' + k; this.msgT = 1.3; },
  add(n, s) { this.score += n; lastRead = ''; if (s) this.msg(`${s} +${n}`, 'win'); },
  crash(J) { this.hitT = clock; if (G.race && J > 3 && this.pts > 20) { this.pts = this.dt = 0; this.msg(t(['Drift hilang', 'Drift lost']), 'bad'); } },
  mult() { return Math.min(5, 1 + Math.floor(this.dt / 1.4)); },
  drift(dt) {
    const sp = Math.hypot(car.v, car.vs || 0), b = Math.abs(RC.beta), on = b > .2 && sp > 7 && car.v > 0;
    if (on) { this.pts += sp * Math.min(1, b) * dt * 9; this.dt += dt; this.gap = 0; if (this.pts > 25) { const m = this.mult(); this.msg(`Drift ${Math.round(this.pts)}${m > 1 ? ' ×' + m : ''}`); if (m > (this.m || 1)) this.ding(700 + m * 130, .06); this.m = m; } }
    else if (this.pts && (this.gap += dt) > .7) { const n = Math.round(this.pts) * this.mult(); this.pts = this.dt = 0; this.m = 1; if (n > 50) { const best = n > (DB.bd || 0); if (best) { DB.bd = n; save(); } this.add(n, best && n > 200 ? t(['Drift terbaik!', 'Best drift!']) : 'Drift'); RC.nos = Math.min(1, RC.nos + n / 3000); this.good(); } }
    // close passes: near another car at speed, and no touch until it is behind
    for (const a of AI) if (!a.off) { const d = Math.hypot(a.x - car.x, a.z - car.z); if (d < 3.4 && sp > 11 && !a.nm) a.nm = clock; else if (a.nm && d > 8) { if (a.nm > 0 && this.hitT < a.nm - .5) { LIFE.honk(a, 1); this.add(250, t(['Nyaris!', 'Close one!'])); RC.nos = Math.min(1, RC.nos + .15); this.step(); } a.nm = 0; } }
    $('#rush').style.opacity = calm ? 0 : Math.min(.55, RC.on * .4 + Math.max(0, sp - 28) * .009).toFixed(2);
  },
  pick(skip) { // where to go next: a place not found yet, or a checkpoint on the road
    const L = PLACES.map(p => { const q = G.race ? { x: p.go[0], z: p.go[1] } : p; return { id: p.id, n: p.n, x: q.x, z: q.z, d: Math.hypot(q.x - car.x, q.z - car.z) }; }).filter(p => p.id != skip && (G.race ? p.d > 110 : !DB.seenAt.includes(p.id))).sort((a, b) => a.d + (a.d < 70 ? 1e4 : 0) - b.d - (b.d < 70 ? 1e4 : 0)); // not one right behind the car
    this.goal = G.race ? L[Math.random() * Math.min(4, L.length) | 0] : L[0]; const g = this.goal, m = mark; $('#goal').hidden = !g; if (!g) { m.visible = false; return; }
    setT($('#goal b'), G.race ? 'Checkpoint' : t(g.n)); m.visible = !!G.race; if (G.race) m.position.set(g.x, groundY(g.x, g.z), g.z);
  },
  free(dt) {
    if ((this.km += Math.abs(car.v) * dt) > 90) $('#kb').classList.add('gone'); if (this.msgT > 0 && (this.msgT -= dt) <= 0) $('#combo').textContent = ''; if (G.race) this.drift(dt);
    if (G.id != 'free' && !G.race || G.noGoal) return; if (!this.goal && !this.none) { this.pick(); this.none = !this.goal; } const g = this.goal; if (!g) return;
    if (!G.race && DB.seenAt.includes(g.id)) return this.pick(); const d = Math.hypot(g.x - car.x, g.z - car.z), L = toLocal(car, g.x, g.z);
    if (G.race) { const a = mark.userData.a, k = clamp(d / 18, 1.6, 5); mark.visible = true; a.position.y = 5 + Math.sin(clock * 4) * .3; a.rotation.y = clock * 1.5; a.scale.setScalar(k); if (d < 7) { this.cp++; this.add(500, 'Checkpoint'); RC.nos = 1; this.good(); buzz(40); return this.pick(g.id); } }
    setT($('#goal span'), d > 995 ? (d / 1000).toFixed(1) + ' km' : Math.round(d / 10) * 10 + ' m'); $('#goal svg').style.transform = `rotate(${(Math.atan2(L[0], -L[1]) * 57.3).toFixed(0)}deg)`;
  }
};
