/* 서큐버스 바이러스 소개 사이트 — 동작. 글과 그림 목록은 data.js에 있습니다. */
(() => {
'use strict';
const D = window.SV, C = D.cast;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IMG = 'assets/img/';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const pad = n => String(Math.floor(n)).padStart(2, '0');
const hms = s => { s = Math.max(0, Math.round(s)); return pad(s / 3600) + ':' + pad(s % 3600 / 60) + ':' + pad(s % 60); };
const man = n => n >= 10000 ? (n / 10000).toFixed(1) + '만' : n.toLocaleString('ko-KR');
const wait = ms => new Promise(r => setTimeout(r, ms));
const av = c => IMG + 'av/' + c + '.webp';
const cd = (s, cls = '') => `<b class="cd ${cls}" data-cd="${s}" data-cd0="${s}">${hms(s)}</b>`;
const redact = s => s.replace(/■+/g, m => `<i class="rd" style="width:${(m.length * .95).toFixed(2)}em"></i>`);
const winHTML = o => `<p class="wt">◤ MISSION ─ ${C[o.c].name} · ${o.stage}단계 ◢</p><p class="wb">${redact(o.text)}</p>${o.cond ? `<p class="wc">조건 · ${o.cond}</p>` : ''}<p class="wl">기한 ${cd(o.left)}</p>`;
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/></svg>';

/* 남은 시간: 화면의 모든 [data-cd]를 1초마다 줄입니다 */
setInterval(() => { $$('[data-cd]').forEach(e => { let v = +e.dataset.cd - 1; if (v < 0) v = +e.dataset.cd0 || 3600; e.dataset.cd = v; e.textContent = hms(v); }); }, 1000);

const toast = (() => { const t = $('#toast'); let h; return m => { t.textContent = m; t.classList.add('on'); clearTimeout(h); h = setTimeout(() => t.classList.remove('on'), 2600); }; })();

/* ---------- 소리(합성음) ---------- */
const Snd = {
  on: true, ctx: null,
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  tone(f, t = 0, d = .12, type = 'sine', v = .05) {
    if (!this.on || !this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(g).connect(c.destination); o.start(s); o.stop(s + d + .03);
  },
  alert() { for (let i = 0; i < 3; i++) { this.tone(960, i * .5, .22, 'square', .03); this.tone(770, i * .5 + .25, .22, 'square', .03); } },
  noti() { this.tone(1320, 0, .09); this.tone(1760, .09, .16); },
  pop() { this.tone(180, 0, .1, 'sawtooth', .04); this.tone(920, .05, .1, 'square', .025); },
  like() { this.tone(1200, 0, .06, 'triangle'); this.tone(1800, .05, .09, 'triangle', .04); },
  unlock() { this.tone(150, 0, .5, 'sine', .12); this.tone(70, .06, .8, 'sine', .12); this.tone(2100, 0, .05, 'square', .02); },
  shut() { this.tone(900, 0, .03, 'square'); this.tone(300, .035, .07, 'square', .04); },
  tick() { this.tone(680, 0, .04, 'sine', .03); },
  beat() { this.tone(72, 0, .17, 'sine', .22); this.tone(56, .2, .22, 'sine', .18); }
};

/* ---------- 노래(테마곡) ---------- */
const BGM = (() => {
  const box = $('#bgm'), tg = $('#bgm-tg'), bar = $('#bgm-bar'), fill = $('i', bar), tm = $('#bgm-tm');
  const a = new Audio(); a.preload = 'none'; a.loop = true; a.src = 'assets/bgm/just-a-mission.mp3'; a.volume = 0;
  const VOL = .5; let on = false, tried = false, fid = 0;
  const fade = (to, ms, done) => { cancelAnimationFrame(fid); const from = a.volume, t0 = performance.now(); const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); a.volume = from + (to - from) * k; if (k < 1) fid = requestAnimationFrame(f); else if (done) done(); }; fid = requestAnimationFrame(f); };
  const ui = () => { box.classList.toggle('play', on); document.body.classList.toggle('bgm-on', on); tg.setAttribute('aria-pressed', on); tg.setAttribute('aria-label', on ? '노래 멈추기' : '노래 재생'); };
  const play = () => { tried = true; on = true; a.muted = !Snd.on; ui(); const p = a.play(); fade(VOL, 1600); if (p && p.catch) p.catch(() => { on = false; tried = false; ui(); }); };
  const pause = () => { on = false; ui(); fade(0, 300, () => { if (!on) a.pause(); }); };
  tg.addEventListener('click', () => { tried = true; if (on) pause(); else { play(); toast('♪ Just a Mission · 서큐버스 바이러스 테마곡'); } });
  a.addEventListener('timeupdate', () => { const d = a.duration || 0, t = a.currentTime; fill.style.width = (d ? t / d * 100 : 0) + '%'; tm.textContent = Math.floor(t / 60) + ':' + pad(Math.floor(t % 60)); });
  bar.addEventListener('click', e => { if (!isFinite(a.duration)) return; const r = bar.getBoundingClientRect(); a.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * a.duration; });
  if ('mediaSession' in navigator && window.MediaMetadata) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: 'Just a Mission', artist: '서큐버스 바이러스', artwork: [{ src: 'assets/bgm/cover.webp', sizes: '320x320', type: 'image/webp' }] }); } catch (e) { } }
  return { auto() { if (!tried) play(); }, mute(m) { a.muted = m; } };
})();

/* ---------- 떠다니는 입자 · 하트 ---------- */
const FX = (() => {
  const cv = $('#fx'), x = cv.getContext('2d'); let W, H, inf = 0, mx = -999, my = -999; const ps = [], hs = [];
  const spr = document.createElement('canvas'); spr.width = spr.height = 64;
  { const g = spr.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,110,145,.95)'); gr.addColorStop(.35, 'rgba(255,45,85,.42)'); gr.addColorStop(1, 'rgba(255,45,85,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const size = () => { const dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const N = RM ? 10 : (innerWidth < 700 ? 22 : 48);
  for (let i = 0; i < N; i++) ps.push({ x: Math.random() * W, y: Math.random() * H, r: 3 + Math.random() * 15, vx: (Math.random() - .5) * .25, vy: -.08 - Math.random() * .35, p: Math.random() * 6.28, a: .12 + Math.random() * .38 });
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  const heart = (h, a) => { x.save(); x.translate(h.x, h.y); x.rotate(h.rot); const s = h.s * (.6 + .4 * a); x.scale(s, s); x.globalAlpha = a; x.fillStyle = h.c; x.beginPath(); x.moveTo(0, 1); x.bezierCurveTo(-1.6, -.1, -.8, -1.2, 0, -.4); x.bezierCurveTo(.8, -1.2, 1.6, -.1, 0, 1); x.fill(); x.restore(); };
  const loop = () => {
    requestAnimationFrame(loop); if (document.hidden) return; x.clearRect(0, 0, W, H);
    const n = Math.round(ps.length * (.45 + inf * .55)); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const p = ps[i]; p.p += .012; p.x += p.vx + Math.sin(p.p) * .25; p.y += p.vy * (1 + inf);
      const dx = p.x - mx, dy = p.y - my, d = dx * dx + dy * dy; if (d < 14400) { const f = (1 - d / 14400) * .08; p.x += dx * f; p.y += dy * f; }
      if (p.y < -30) { p.y = H + 30; p.x = Math.random() * W; } if (p.x < -30) p.x = W + 30; if (p.x > W + 30) p.x = -30;
      x.globalAlpha = p.a * (.6 + .4 * Math.sin(p.p * 2)) * (.5 + inf * .6); x.drawImage(spr, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    x.globalCompositeOperation = 'source-over';
    for (let i = hs.length - 1; i >= 0; i--) { const h = hs[i]; h.t++; h.vy += .13; h.x += h.vx; h.y += h.vy; h.vx *= .985; h.rot += h.vr; const a = 1 - h.t / h.life; if (a <= 0) { hs.splice(i, 1); continue; } heart(h, a); }
    x.globalAlpha = 1;
  };
  requestAnimationFrame(loop);
  return {
    burst(cx, cy, n = 14) { const cols = ['#ff2d55', '#ff4f9a', '#ff9bb8', '#ffffff']; if (RM) n = 4; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 5.5; hs.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3.5, s: 5 + Math.random() * 9, rot: (Math.random() - .5) * .8, vr: (Math.random() - .5) * .1, t: 0, life: 50 + Math.random() * 40, c: cols[i % 4] }); } },
    set inf(v) { inf = v; }
  };
})();


/* ---------- 입장: 잠금화면 ---------- */
function gate(start) {
  const g = $('#gate');
  const fin = () => { document.body.classList.remove('pre'); document.body.classList.add('in'); start(); };
  if ((location.hash && location.hash.length > 1) || /[?&]skip\b/.test(location.search)) { g.remove(); fin(); addEventListener('click', e => { if (!e.target.closest('#bgm')) BGM.auto(); }, { once: true, capture: true }); return; }
  const fl = $('#g-fl'); for (let i = 0, n = RM ? 0 : (innerWidth < 700 ? 12 : 22); i < n; i++) { const h = document.createElement('i'), z = Math.round(8 + Math.random() * 20); h.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;width:${z}px;height:${z}px;animation-duration:${(8 + Math.random() * 9).toFixed(1)}s;animation-delay:${(-Math.random() * 17).toFixed(1)}s;--o:${(.14 + Math.random() * .42).toFixed(2)};--sw:${Math.round((Math.random() - .5) * 110)}px`; fl.append(h); }
  const now = new Date(), d = new Date(2027, now.getMonth(), now.getDate());
  const tick = () => { const n = new Date(); $('#lk-time').textContent = pad(n.getHours()) + ':' + pad(n.getMinutes()); }; tick(); const ti = setInterval(tick, 10000);
  $('#lk-date').textContent = `2027년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`;
  const list = $('#lk-noti'), timers = []; let woke = false, gone = false;
  const wake = () => {
    if (woke) return; woke = true; Snd.init(); Snd.beat(); BGM.auto(); g.classList.add('hit');
    const hr = $('.wk-h', g).getBoundingClientRect(); FX.burst(hr.left + hr.width / 2, hr.top + hr.height / 2, 30);
    timers.push(setTimeout(() => { g.classList.remove('off'); g.classList.add('on'); }, RM ? 0 : 420));
    D.lock.forEach((n, i) => timers.push(setTimeout(() => {
      list.append(el('li', n.alert ? 'alert' : '', `<span class="ni">${n.alert ? '!' : `<img src="${av(n.av)}" alt="">`}</span><div><p class="nh"><b>${n.app}</b><em>${n.time}</em></p>${n.who ? `<p class="nw">${n.who}</p>` : ''}<p class="nt">${n.text}</p></div>`));
      if (n.alert) { Snd.alert(); g.classList.add('buzz'); setTimeout(() => g.classList.remove('buzz'), 1600); } else Snd.noti();
    }, 1150 + i * 1150)));
  };
  const open = () => {
    if (gone) return; gone = true; timers.forEach(clearTimeout); clearInterval(ti); Snd.init(); Snd.unlock(); BGM.auto(); g.classList.remove('off'); g.classList.add('on', 'open');
    setTimeout(() => { g.classList.add('bye'); fin(); }, RM ? 150 : 1150); setTimeout(() => g.remove(), RM ? 600 : 2100);
  };
  $('#wake').addEventListener('click', wake);
  $('#skip').addEventListener('click', e => { e.stopPropagation(); open(); });
  const sl = $('#slide'), kn = $('#knob'); let drag = null;
  const max = () => sl.clientWidth - kn.offsetWidth - 8;
  const setx = v => { sl.style.setProperty('--x', v + 'px'); sl.style.setProperty('--p', max() ? v / max() : 0); };
  sl.addEventListener('pointerdown', e => { if (gone) return; drag = { x0: e.clientX, v: 0, moved: false }; try { sl.setPointerCapture(e.pointerId); } catch (_) { } sl.classList.add('drag'); });
  sl.addEventListener('pointermove', e => { if (!drag) return; const v = Math.max(0, Math.min(max(), e.clientX - drag.x0)); if (v > 5) drag.moved = true; drag.v = v; setx(v); });
  const up = () => { if (!drag) return; const ok = !drag.moved || drag.v > max() * .7; drag = null; sl.classList.remove('drag'); if (ok) { setx(max()); setTimeout(open, RM ? 0 : 280); } else setx(0); };
  sl.addEventListener('pointerup', up); sl.addEventListener('pointercancel', up);
  addEventListener('keydown', function k(e) {
    if (!document.body.contains(g) || gone) { removeEventListener('keydown', k); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!woke) wake(); else { setx(max()); setTimeout(open, 280); } }
    else if (e.key === 'Escape') open();
  });
}

/* ---------- 탐색(메인) ---------- */
function hero() {
  // 그림 벽
  let seed = 20270312; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const list = D.wall.slice(); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  const R = 6, rows = Array.from({ length: R }, () => []); list.forEach((n, i) => rows[i % R].push(n));
  $('#wall').innerHTML = rows.map((r, i) => {
    const t = r.map((n, k) => { const p = C[n[0]]; return `<div class="tile" style="--c:${p.color}"><img src="${IMG}wall/${n}.webp" alt="" decoding="async"><span class="tw${p.inf ? '' : ' no'}">${p.inf ? `☣ ${p.name} · ${cd(p.left + (i * 7 + k) * 311, 'sm')}` : `${p.name} · 미감염`}</span></div>`; }).join('');
    return `<div class="row${i % 2 ? ' rev' : ''}" style="--t:${66 + i * 11}s">${t + t}</div>`;
  }).join('');
  // 검색창
  const ty = $('#typed'), L = D.search;
  (async () => { for (let i = 0; ; i++) { const s = L[i % L.length]; for (let k = 1; k <= s.length; k++) { ty.textContent = s.slice(0, k); await wait(RM ? 0 : 70 + Math.random() * 60); } await wait(1900); for (let k = s.length; k >= 0; k--) { ty.textContent = s.slice(0, k); await wait(RM ? 0 : 26); } await wait(350); } })();
  // 붉은 창
  const w = $('#hero-win'); let wi = 0;
  const show = () => { w.innerHTML = winHTML(D.heroWins[wi++ % D.heroWins.length]); w.classList.remove('off', 'pop'); void w.offsetWidth; w.classList.add('pop'); };
  w.classList.add('off'); setTimeout(show, RM ? 0 : 1900); setInterval(() => { w.classList.remove('pop'); w.classList.add('off'); setTimeout(show, 420); }, 5600);
  // 실시간 트렌드
  const box = $('#trend');
  box.innerHTML = `<h3>실시간 트렌드<span>LIVE</span></h3><ol>${D.trends.map((t, i) => `<li><i>${i + 1}</i><div><b>${t.tag}</b><span data-n="${t.n}">게시물 ${man(t.n)}</span></div></li>`).join('')}</ol><div class="today"><span>오늘 신규 감염자</span><b id="today-n">${D.today.toLocaleString('ko-KR')}</b><svg class="spark" viewBox="0 0 120 32" preserveAspectRatio="none"><polyline points="0,28 14,25 26,26 38,20 50,22 62,15 74,17 86,9 98,11 110,4 120,2"/></svg></div>`;
  const lis = $$('li', box); let k = 0;
  setInterval(() => { lis.forEach((l, i) => l.classList.toggle('on', i === k)); const s = $('span', lis[k]), n = +s.dataset.n + Math.floor(Math.random() * 900 + 100); s.dataset.n = n; s.textContent = '게시물 ' + man(n); k = (k + 1) % lis.length; }, 1800);
  let n = D.today; const tn = $('#today-n');
  (function inc() { setTimeout(() => { n += 1 + Math.floor(Math.random() * 3); tn.textContent = n.toLocaleString('ko-KR'); tn.classList.remove('bump'); void tn.offsetWidth; tn.classList.add('bump'); inc(); }, 1200 + Math.random() * 2600); })();
}

/* ---------- 타임라인(세계관) ---------- */
function timeline() {
  $('#facts').innerHTML = D.facts.map((f, i) => `<div class="fact rv" data-tilt style="--i:${i}"><span>${f.ic}</span><h3>${f.t}</h3><p>${f.d}</p></div>`).join('');
  const box = $('#feed'), P = D.posts; let q = 0, vis = false;
  const ic = { r: '<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.600A8 8 0 1 1 21 12z"/></svg>', t: '<svg viewBox="0 0 24 24"><path d="M7 7h10l-3-3M17 17H7l3 3M17 7v6M7 17v-6"/></svg>', v: '<svg viewBox="0 0 24 24"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>' };
  const mk = p => el('article', 'post', `${p.av ? `<img class="pav" src="${av(p.av)}" alt="">` : `<span class="pav g" style="--g:${p.g}">${p.ic}</span>`}<div><p class="ptop"><b>${p.who}</b>${p.badge ? '<i class="vb" title="인증됨">✓</i>' : ''}<span>@${p.id} · ${p.time}</span></p><p class="ptxt">${p.text}</p>${p.img ? `<div class="pimg"><img src="${IMG}wide/${p.img}.webp" alt="" loading="lazy"></div>` : ''}<div class="pact"><button type="button" aria-label="답글">${ic.r}<span>${man(p.s[0])}</span></button><button type="button" aria-label="재게시">${ic.t}<span>${man(p.s[1])}</span></button><button type="button" class="lk2" aria-label="좋아요" aria-pressed="false">${HEART}<span data-n="${p.s[2]}">${man(p.s[2])}</span></button><button type="button" aria-label="조회수">${ic.v}<span>${man(p.s[3])}</span></button></div></div>`);
  for (let i = 0; i < 4; i++) box.append(mk(P[q++]));
  const push = () => { const e = mk(P[q++ % P.length]); box.prepend(e); const h = e.offsetHeight; e.style.marginTop = -h + 'px'; e.classList.add('new'); void e.offsetHeight; e.style.transition = 'margin-top .7s cubic-bezier(.2,.9,.2,1)'; e.style.marginTop = '0px'; while (box.children.length > 7) box.lastElementChild.remove(); };
  new IntersectionObserver(es => vis = es[0].isIntersecting, { threshold: .2 }).observe(box);
  setInterval(() => { if (vis && !document.hidden && !box.matches(':hover')) push(); }, 3800);
  box.addEventListener('click', e => {
    const b = e.target.closest('.lk2'); if (!b) return; const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on);
    const s = $('span', b), n = +s.dataset.n + (on ? 1 : -1); s.dataset.n = n; s.textContent = man(n);
    if (on) { const r = b.getBoundingClientRect(); FX.burst(r.left + 9, r.top + 8, 10); Snd.like(); }
  });
  // 우리 동네
  const apt = $('#apt'), U = D.apt.units;
  const cell = (b, f, u) => { const k = `${b}${f}${u}`, s = U[k], lit = ((f * 7 + u * 13 + (b === 'B' ? 3 : 0)) % 5) < 2; return s ? `<button type="button" class="u sp ${s.cls}" data-k="${k}" aria-label="${s.t}"><b>${s.tag}</b></button>` : `<i class="u${lit ? ' lit' : ''}" style="--d:${(f * 3 + u * 5) % 7}"></i>`; };
  const bld = (b, F, N) => { let h = ''; for (let f = F; f >= 1; f--) { h += '<div class="fl">'; for (let u = 1; u <= N; u++) h += cell(b, f, u); h += '</div>'; } return h; };
  apt.innerHTML = `<h3>우리 동네<span>복도식 아파트</span></h3><div class="apt"><div class="bd a"><em>101동</em>${bld('A', 4, 5)}</div><div class="bd b"><em>102동</em>${bld('B', 4, 2)}</div></div><div class="aptip" id="aptip"></div><p class="apt-d">${D.apt.desc}</p>`;
  const tip = $('#aptip'); let cur = '';
  const sel = k => { if (k === cur) return; cur = k; const s = U[k]; $$('.u.sp', apt).forEach(b => b.classList.toggle('on', b.dataset.k === k)); tip.innerHTML = `<div class="avs">${s.who ? s.who.map(c => `<img src="${av(c)}" alt="">`).join('') : '<span>나</span>'}</div><div><b>${s.t}</b><p>${s.d}</p></div>`; tip.classList.remove('sw'); void tip.offsetWidth; tip.classList.add('sw'); };
  apt.addEventListener('click', e => { const b = e.target.closest('.u.sp'); if (b) { sel(b.dataset.k); Snd.tick(); } });
  apt.addEventListener('pointerover', e => { const b = e.target.closest('.u.sp'); if (b) sel(b.dataset.k); });
  sel('A33');
}

/* ---------- 스토리(등장인물) ---------- */
function story() {
  const order = ['A', 'B', 'C', 'D', 'E'], S = D.stories, m = $('#sv'), DUR = 6000;
  $('#rings').innerHTML = order.map(c => { const p = C[c]; return `<button type="button" class="ring-b${p.inf ? ' inf' : ''}" data-c="${c}" aria-label="${p.name} 스토리 보기"><span class="ring"><img src="${av(c)}" alt=""></span><b>${p.name}</b><em>${p.inf ? '☣ ' + cd(p.left, 'sm') : '미감염'}</em></button>`; }).join('');
  $('#pcards').innerHTML = order.map((c, i) => { const p = C[c]; return `<button type="button" class="pc rv ${p.inf ? 'w' : 'm'}" data-c="${c}" data-tilt style="--c:${p.color};--i:${i % 3}"><img src="${IMG}card/${c}.webp" alt="${p.name}" loading="lazy"><span class="pc-sh"></span><span class="pc-in"><em>${p.inf ? '감염자' : '미감염'} · ${p.age}세</em><b>${p.name}</b><i>${p.role}</i><span>${p.line}</span></span><span class="pc-go">스토리 보기</span></button>`; }).join('');
  const bars = $('#sv-bars'), stg = $('#sv-stage'), imgs = $$('img', stg), like = $('#sv-like');
  let ci = 0, si = 0, t0 = 0, pass = 0, paused = false, open = false, flip = 0;
  const show = () => {
    const c = order[ci], p = C[c], sl = S[c][si]; m.style.setProperty('--c', p.color);
    bars.innerHTML = S[c].map((_, i) => `<i class="${i < si ? 'done' : ''}"><b></b></i>`).join('');
    $('#sv-av').src = av(c); $('#sv-name').textContent = p.name; $('#sv-role').textContent = p.role; $('#sv-time').textContent = sl.time || '';
    flip ^= 1; const a = imgs[flip], b = imgs[flip ^ 1]; a.classList.remove('show'); a.src = IMG + 'tall/' + sl.img + '.webp'; void a.offsetWidth; a.classList.add('show'); b.classList.remove('show');
    $('#sv-st').innerHTML = (sl.tag ? `<span class="st-tag">${sl.tag}</span>` : '') + (sl.q ? `<span class="st-q">${sl.q}</span>` : '') + (sl.cd ? `<span class="st-cd">☣ 남은 시간 ${cd(p.left)}</span>` : '') + (sl.big ? `<span class="st-name" style="--c:${p.color}">${p.name}<small>${p.age}세 · ${p.role}</small></span>` : '');
    const tx = $('#sv-text'); tx.textContent = sl.text; tx.classList.remove('in'); void tx.offsetWidth; tx.classList.add('in');
    like.classList.remove('on'); like.setAttribute('aria-pressed', false); pass = 0; t0 = performance.now();
  };
  const seen = c => { const r = $(`.ring-b[data-c="${c}"]`); if (r) r.classList.add('seen'); };
  const close = () => { open = false; m.classList.remove('on', 'paused'); document.documentElement.classList.remove('noscroll'); setTimeout(() => { if (!open) m.hidden = true; }, 320); };
  const next = () => { if (si < S[order[ci]].length - 1) { si++; show(); } else { seen(order[ci]); if (ci < order.length - 1) { ci++; si = 0; show(); } else close(); } };
  const prev = () => { if (si > 0) si--; else if (ci > 0) { ci--; si = S[order[ci]].length - 1; } show(); };
  const step = t => { if (!open) return; requestAnimationFrame(step); if (paused) { t0 = t - pass; return; } pass = t - t0; const cur = bars.children[si]; if (cur) cur.firstChild.style.transform = `scaleX(${Math.min(1, pass / DUR)})`; if (pass >= DUR) next(); };
  const openAt = c => { ci = order.indexOf(c); si = 0; paused = false; m.hidden = false; document.documentElement.classList.add('noscroll'); requestAnimationFrame(() => m.classList.add('on')); show(); if (!open) { open = true; requestAnimationFrame(step); } Snd.pop(); };
  const pick = e => { const b = e.target.closest('[data-c]'); if (b) openAt(b.dataset.c); };
  $('#rings').addEventListener('click', pick); $('#pcards').addEventListener('click', pick);
  let hold = 0, held = false;
  stg.addEventListener('pointerdown', () => { held = false; hold = setTimeout(() => { held = true; paused = true; m.classList.add('paused'); }, 220); });
  stg.addEventListener('pointerup', e => { clearTimeout(hold); if (held) { held = false; paused = false; m.classList.remove('paused'); return; } const r = stg.getBoundingClientRect(); (e.clientX - r.left < r.width * .33 ? prev : next)(); });
  stg.addEventListener('pointerleave', () => { clearTimeout(hold); if (held) { held = false; paused = false; m.classList.remove('paused'); } });
  $('#sv-prev').addEventListener('click', prev); $('#sv-next').addEventListener('click', next); $('#sv-x').addEventListener('click', close);
  m.addEventListener('click', e => { if (e.target === m) close(); });
  like.addEventListener('click', () => { const on = like.classList.toggle('on'); like.setAttribute('aria-pressed', on); if (on) { const r = like.getBoundingClientRect(); FX.burst(r.left + 21, r.top + 21, 18); Snd.like(); } });
  addEventListener('keydown', e => { if (!open) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); else if (e.key === ' ') { e.preventDefault(); paused = !paused; m.classList.toggle('paused', paused); } });
}

/* ---------- 카메라(미션) ---------- */
function camera() {
  const M = D.missions, who = $('#who'), fil = $('#filters'), vf = $('#vf'), img = $('#vf-img'), w = $('#vwin'), msg = $('#vf-msg'), pips = $('#pips'), sh = $('#shutter'), foc = $('#focus');
  let c = 'A', st = 1, mi = 0, pp = 0, busy = true, tk = 0;
  who.innerHTML = ['A', 'B', 'C'].map(k => `<button type="button" data-c="${k}" style="--c:${C[k].color}"><img src="${av(k)}" alt="">${C[k].name}</button>`).join('');
  fil.innerHTML = `<div class="fil-track">${M.stages.map((s, i) => `<button type="button" data-s="${i + 1}" aria-label="${i + 1}단계 ${s.name}"><b>${i + 1}</b><span>${s.name}</span></button>`).join('')}</div>`;
  const trk = $('.fil-track', fil);
  const paint = () => {
    $$('button', who).forEach(b => b.classList.toggle('on', b.dataset.c === c));
    $$('button', trk).forEach(b => b.classList.toggle('on', +b.dataset.s === st));
    const on = $('button.on', trk); trk.style.transform = `translateX(${fil.clientWidth / 2 - on.offsetLeft - on.offsetWidth / 2}px)`;
    pips.innerHTML = [0, 1, 2].map(i => `<i class="${i < pp ? 'on' : ''}"></i>`).join(''); vf.style.setProperty('--s', st);
  };
  const pop = () => {
    const my = ++tk, S = M.stages[st - 1], o = S.list[mi % S.list.length], key = c + '_' + M.img[c][st - 1], src = IMG + 'wide/' + key + '.webp', fx = M.fx[key];
    if (img.getAttribute('src') !== src) { img.classList.add('sw'); setTimeout(() => { if (my !== tk) return; img.src = src; vf.style.setProperty('--fx', fx); vf.dataset.side = fx > .5 ? 'l' : 'r'; img.classList.remove('sw'); }, img.getAttribute('src') ? 220 : 0); }
    foc.classList.remove('lock'); if (!w.classList.contains('off')) { w.classList.remove('pop'); w.classList.add('off'); }
    setTimeout(() => { if (my === tk) foc.classList.add('lock'); }, 320);
    setTimeout(() => { if (my !== tk) return; w.innerHTML = winHTML({ c, stage: st, text: o.t, cond: o.c, left: S.left }); w.classList.remove('off'); void w.offsetWidth; w.classList.add('pop'); Snd.pop(); busy = false; }, RM ? 60 : 950);
  };
  const done = () => {
    if (busy) return; busy = true; const my = tk; Snd.shut();
    const f = $('#vf-flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    w.classList.remove('pop'); w.classList.add('off'); foc.classList.remove('lock'); pp++; mi++; const up = pp >= 3 && st < 5; paint();
    msg.innerHTML = up ? `<b>${st + 1}단계로 넘어갑니다</b>${M.stages[st].name}` : '<b>완수</b>창이 꺼지고 잠복 상태가 됩니다.'; msg.classList.remove('go'); void msg.offsetWidth; msg.classList.add('go');
    const r = sh.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 16);
    setTimeout(() => { if (my !== tk) return; if (pp >= 3) { pp = 0; if (st < 5) { st++; mi = 0; } } paint(); pop(); }, RM ? 400 : 1900);
  };
  who.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.c === c) return; c = b.dataset.c; mi = 0; Snd.tick(); paint(); pop(); });
  trk.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || +b.dataset.s === st) return; st = +b.dataset.s; pp = 0; mi = 0; Snd.tick(); paint(); pop(); });
  sh.addEventListener('click', done); addEventListener('resize', paint);
  let rec = 0; setInterval(() => { rec++; $('#rec-t').textContent = pad(rec / 60) + ':' + pad(rec % 60); }, 1000);
  $('#rules').innerHTML = D.rules.map((r, i) => `<li class="rv" style="--i:${i}"><b>${r.t}</b><p>${r.d}</p></li>`).join('');
  paint(); const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); paint(); pop(); } }, { threshold: .3 }); io.observe(vf);
}

/* ---------- 메시지(이웃 사이) ---------- */
function dm() {
  const L = D.dm, list = $('#dm-list'), head = $('#dm-head'), body = $('#dm-body'), foot = $('#dm-foot'), badge = $('#dm-badge'), log = L.map(() => null); let cur = -1, tk = 0;
  list.innerHTML = L.map((d, i) => { const p = C[d.c]; return `<button type="button" data-i="${i}" style="--c:${p.color}"><span class="dav${p.inf ? ' inf' : ''}"><img src="${av(d.c)}" alt=""></span><span class="dtx"><b>${d.name}</b><i>${d.prev}</i></span><span class="dmeta"><em>${d.time}</em>${d.unread ? `<u>${d.unread}</u>` : ''}</span></button>`; }).join('');
  const count = () => { const n = $$('u', list).reduce((a, u) => a + (+u.textContent), 0); badge.textContent = n || ''; }; count();
  const down = () => { body.scrollTop = body.scrollHeight; };
  const bub = (me, html, cls = '') => { body.append(el('div', 'bb ' + (me ? 'me' : 'you') + (cls ? ' ' + cls : ''), html)); down(); };
  const sys = t => { body.append(el('p', 'bsys', t)); down(); };
  const END = '<span class="dfi">이어지는 대화는 작품 안에서 하실 수 있습니다.</span>', IDLE = '<span class="dfi">메시지 입력…</span>';
  const open = async i => {
    if (i === cur) return; cur = i; const my = ++tk, d = L[i], p = C[d.c];
    $$('button', list).forEach(b => { const on = +b.dataset.i === i; b.classList.toggle('on', on); if (on) { const u = $('u', b); if (u) u.remove(); } }); count();
    head.innerHTML = `<span class="dav${p.inf ? ' inf' : ''}"><img src="${av(d.c)}" alt=""></span><div><b>${d.name}</b><span>${p.inf ? `☣ 붉은 창 · ${cd(p.left)} 남음` : '미감염'}</span></div>`;
    body.style.setProperty('--c', p.color); body.innerHTML = ''; foot.onclick = null; foot.innerHTML = IDLE; sys(d.day);
    if (log[i]) { log[i].forEach(m => bub(m.me, m.html, m.cls)); foot.innerHTML = END; return; }
    const rec = [];
    const say = async t => {
      const ty = el('div', 'bb you typing', '<i></i><i></i><i></i>'); body.append(ty); down();
      await wait(RM ? 120 : Math.min(1900, 520 + t.length * 36)); if (my !== tk) return false; ty.remove();
      const pic = t.startsWith('img:'), html = pic ? `<img src="${IMG}wide/${t.slice(4)}.webp" alt="">` : t;
      bub(false, html, pic ? 'pic' : ''); rec.push({ me: false, html, cls: pic ? 'pic' : '' }); Snd.tick(); await wait(RM ? 40 : 380); return my === tk;
    };
    for (const s of d.script) {
      if (my !== tk) return;
      if (typeof s === 'string') { if (!await say(s)) return; continue; }
      foot.innerHTML = s.pick.map((o, k) => `<button type="button" class="qr" data-k="${k}">${o.t}</button>`).join('');
      const k = await new Promise(r => { foot.onclick = e => { const b = e.target.closest('.qr'); if (b) r(+b.dataset.k); }; });
      if (my !== tk) return; foot.onclick = null; foot.innerHTML = IDLE;
      const o = s.pick[k]; bub(true, o.t); rec.push({ me: true, html: o.t, cls: '' }); Snd.like(); await wait(450);
      for (const t of o.r) if (!await say(t)) return;
    }
    if (my !== tk) return; log[i] = rec; foot.innerHTML = END;
  };
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(+b.dataset.i); });
  $('#dm-side').innerHTML = `<div class="ds rv"><h3>미션을 꺼내는 방식</h3><ul>${D.ways.map(w => `<li><img src="${av(w.c)}" alt=""><p><b>${C[w.c].name}</b>${w.d}</p></li>`).join('')}</ul></div><div class="ds rv" style="--i:1"><h3>두 남자의 눈치</h3><div class="nch" id="nch"><span class="on">모름</span><i>→</i><span>의심</span><i>→</i><span>앎</span></div><p>${D.notice}</p></div>`;
  const ns = $$('#nch span'); let ni = 0; setInterval(() => { ni = (ni + 1) % 3; ns.forEach((s, i) => s.classList.toggle('on', i === ni)); }, 1700);
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); open(0); } }, { threshold: .35 }); io.observe(body);
}

/* ---------- 숏폼(일상과 마음) ---------- */
function shorts() {
  const S = D.shorts, reel = $('#reel'), trk = $('#reel-track'), H = D.hearts, liked = new Set(); let idx = 0, vis = false, hover = false;
  trk.innerHTML = S.map((s, i) => { const p = C[s.c]; return `<div class="clip" data-i="${i}" style="--fx:${s.fx};--c:${p.color}"><img src="${IMG}wide/${s.img}.webp" alt="${s.cap}" loading="lazy" draggable="false"><div class="clip-sh"></div><div class="clip-cap"><p class="cw"><img src="${av(s.c)}" alt=""><b>${p.name}</b><span>${s.when}</span></p><p class="ct">${s.cap}</p><p class="cm"><span>♪ ${s.snd}</span></p></div><div class="clip-act"><button type="button" class="ca-like" aria-label="좋아요" aria-pressed="false">${HEART}<span data-n="${s.n}">${man(s.n)}</span></button><span class="ca"><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.600A8 8 0 1 1 21 12z"/></svg>${s.cmt}</span><span class="ca"><svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>공유</span><span class="disc"><img src="${av(s.c)}" alt=""></span></div><span class="clip-heart" aria-hidden="true">♥</span></div>`; }).join('');
  const clips = $$('.clip', trk);
  const go = i => { idx = (i + S.length) % S.length; trk.style.transform = `translateY(${-idx * 100}%)`; $('#reel-n').textContent = `${idx + 1} / ${S.length}`; clips.forEach((c, k) => c.classList.toggle('on', k === idx)); };
  $('#gauge').innerHTML = `<h3>마음</h3><div class="hs">${H.map(h => `<span><i>♥</i><b>${h}</b></span>`).join('')}</div><p>${D.heartDesc}</p><p class="gl">영상에 좋아요를 누르면 한 칸씩 찹니다. 지금은 <b id="gl-n"></b> 단계입니다.</p>`;
  $('#likes').innerHTML = `<h3>마음이 가는 곳</h3><ul>${D.likes.map(l => `<li><img src="${av(l.c)}" alt=""><p><b>${C[l.c].name}</b>${l.d}</p></li>`).join('')}</ul>`;
  const hs = $$('.hs span');
  const gauge = () => { const lv = Math.min(5, 1 + liked.size); hs.forEach((h, i) => { h.classList.toggle('on', i < lv); h.classList.toggle('now', i === lv - 1); }); $('#gl-n').textContent = H[lv - 1]; };
  const like = (clip, x, y) => {
    const i = +clip.dataset.i, b = $('.ca-like', clip), s = $('span', b), on = !liked.has(i); on ? liked.add(i) : liked.delete(i);
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); const n = +s.dataset.n + (on ? 1 : -1); s.dataset.n = n; s.textContent = man(n);
    if (on) { const r = b.getBoundingClientRect(); FX.burst(x == null ? r.left + r.width / 2 : x, y == null ? r.top + 14 : y, 18); Snd.like(); const h = $('.clip-heart', clip); h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); }
    gauge();
  };
  trk.addEventListener('click', e => { const b = e.target.closest('.ca-like'); if (b) like(b.closest('.clip')); });
  trk.addEventListener('dblclick', e => { const c = e.target.closest('.clip'); if (c && !e.target.closest('.ca-like') && !liked.has(+c.dataset.i)) like(c, e.clientX, e.clientY); });
  $('#reel-up').addEventListener('click', () => go(idx - 1)); $('#reel-dn').addEventListener('click', () => go(idx + 1));
  let sx = null; reel.addEventListener('pointerdown', e => { sx = e.clientX; }); reel.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1)); });
  reel.addEventListener('pointerenter', () => hover = true); reel.addEventListener('pointerleave', () => hover = false);
  new IntersectionObserver(es => vis = es[0].isIntersecting, { threshold: .4 }).observe(reel);
  setInterval(() => { if (vis && !hover && !document.hidden && !RM) go(idx + 1); }, 6500);
  go(0); gauge();
}

/* ---------- 시작 상황 ---------- */
function start() {
  const S = D.starts, box = $('#starts'), iw = $('#iw');
  box.innerHTML = S.map((s, i) => `<button type="button" class="stc rv" data-i="${i}" data-tilt style="--i:${i}"><em>${pad(i + 1)}</em><b>${s.t}</b><p>${s.d}</p></button>`).join('');
  const paint = l => redact(l).replace(/♥/g, '<i class="h">♥</i>').replace(/(━+|[├└│─])/g, '<i class="dm2">$1</i>').replace(/(ᴍɪꜱꜱɪᴏɴ|ᴅʀᴇꜱꜱ|ᴍɪɴᴅ|ɴᴏᴛɪᴄᴇ|ꜱᴛᴀɢᴇ)/g, '<span class="lb">$1</span>');
  const sel = i => { $$('.stc', box).forEach((b, k) => { b.classList.toggle('sel', k === i); b.setAttribute('aria-pressed', k === i); }); iw.innerHTML = S[i].win.map((l, k) => `<span class="ln" style="--k:${k}">${l ? paint(l) : '&nbsp;'}</span>`).join(''); };
  box.addEventListener('click', e => { const b = e.target.closest('.stc'); if (b) { sel(+b.dataset.i); Snd.tick(); } }); sel(0);
}

/* ---------- 공통 ---------- */
function common() {
  $('#art-n').textContent = D.art;
  $$('[data-crack]').forEach(a => { a.href = D.crack; if (D.crack === '#') a.addEventListener('click', e => { e.preventDefault(); toast('작품 공개 전입니다. 공개되면 이 버튼으로 연결됩니다.'); }); else { a.target = '_blank'; a.rel = 'noopener'; } });
  // 스크롤: 침식 표시
  const root = document.documentElement, num = $('#infect-n b'); let tick = false;
  const onS = () => { tick = false; const p = Math.max(0, Math.min(1, scrollY / ((root.scrollHeight - innerHeight) || 1))); root.style.setProperty('--inf', p.toFixed(3)); num.textContent = Math.round(p * 100); FX.inf = p; };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onS); } }, { passive: true }); onS();
  // 탭 표시
  const nav = $$('[data-nav]'); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) nav.forEach(a => a.classList.toggle('on', a.dataset.nav === e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-sec]').forEach(s => io.observe(s));
  // 등장 효과
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); rv.unobserve(e.target); setTimeout(() => e.target.style.transitionDelay = '0s', 1400); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(e => rv.observe(e));
  // 기울기
  if (!matchMedia('(hover:none)').matches && !RM) {
    let last = null;
    document.addEventListener('pointermove', e => {
      const t = e.target.closest ? e.target.closest('[data-tilt]') : null;
      if (last && last !== t) { last.classList.remove('tlt'); last.style.setProperty('--rx', '0deg'); last.style.setProperty('--ry', '0deg'); }
      last = t; if (!t) return; const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.classList.add('tlt'); t.style.setProperty('--rx', ((.5 - py) * 9).toFixed(2) + 'deg'); t.style.setProperty('--ry', ((px - .5) * 11).toFixed(2) + 'deg'); t.style.setProperty('--mx', (px * 100).toFixed(1) + '%'); t.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    }, { passive: true });
    const gl = $('#glow'); let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function f() { gx += (tx - gx) * .12; gy += (ty - gy) * .12; gl.style.transform = `translate3d(${gx}px,${gy}px,0)`; requestAnimationFrame(f); })();
  }
  // 소리 버튼
  const sb = $('#snd'); sb.addEventListener('click', () => { Snd.on = !Snd.on; Snd.init(); sb.setAttribute('aria-pressed', Snd.on); sb.setAttribute('aria-label', Snd.on ? '소리 끄기' : '소리 켜기'); BGM.mute(!Snd.on); if (Snd.on) Snd.noti(); });
  addEventListener('pointerdown', () => Snd.init(), { once: true });
}

hero(); timeline(); story(); camera(); dm(); shorts(); start(); common();
gate(() => {});
})();
