// 旗艦頁：開場、兩段釘住的捲動場景、漆面亮度拖拉、浮動按鈕、桌機游標。
// 捲動只改 transform / opacity / clip-path；開「減少動態」時 html 不會有 .pin，整頁照一般排版。
(() => {
  const html = document.documentElement, PIN = html.classList.contains('pin');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // 手機（觸控）用輕量版：換格改成淡入淡出，不逐格重畫圓形遮罩和大陰影
  const LITE = matchMedia('(pointer:coarse)').matches;
  if (LITE) html.classList.add('lite');
  // 瀏覽器支援捲動動畫時，跟著捲動走的位移交給瀏覽器自己算（手機上不會比捲動慢半拍）
  const SDT = window.CSS && CSS.supports('animation-timeline: view()');
  if (SDT) html.classList.add('sdt');
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // ── 開場：真的等首屏照片和字型載好（最多 1.5 秒），再用圓形遮罩收進拋光盤 ──
  if (html.classList.contains('intro')) {
    try { sessionStorage.setItem('qy-flag', '1') } catch (e) {}
    const o = document.querySelector('.intro-o'), bar = o.querySelector('.bar i'), pc = o.querySelector('.pc');
    const jobs = [...document.querySelectorAll('.pad img, .intro-o img')].map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve());
    if (document.fonts) jobs.push(document.fonts.ready);
    let done = 0;
    const tick = () => { done++; const k = done / jobs.length; bar.style.transform = `scaleX(${k})`; pc.textContent = String(Math.round(k * 100)).padStart(3, '0') };
    jobs.forEach(j => j.then(tick));
    const t0 = performance.now();
    Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 1500))]).then(() => {
      bar.style.transform = 'scaleX(1)'; pc.textContent = '100';
      setTimeout(() => {
        o.classList.add('out'); html.classList.remove('intro');
        setTimeout(() => o.remove(), 1100);
      }, Math.max(250, 700 - (performance.now() - t0)));
    });
  }

  // ── 場景一：老車翻新，五格在同一個畫面裡用圓形遮罩（像拋光盤）一格一格換 ──
  const steps = document.querySelector('[data-pin=steps]');
  const S = steps && {
    frame: steps.querySelector('.frame'),
    slides: [...steps.querySelectorAll('.slide')],
    count: steps.querySelector('.count b'),
    rail: [...steps.querySelectorAll('.rail li')],
    bar: steps.querySelector('.st-bar i'), cur: -1
  };
  function runSteps(r) {
    const vh = innerHeight, n = S.slides.length;
    // 進場：畫框從圓角小框打開成整框
    const enter = ease(clamp(1 - r.top / vh));
    const ins = (1 - enter) * 12;
    if (!LITE) S.frame.style.clipPath = `inset(${ins}% ${ins}% round ${6 + (1 - enter) * 300}px)`;
    const p = clamp(-r.top / (r.height - vh));
    const t = p * (n - 1) * 1.08; // 最後一格多停一下
    S.slides.forEach((s, i) => {
      const img = s.querySelector('.ph>img'), cap = s.querySelector('figcaption');
      const a = i === 0 ? 1 : ease(clamp((t - (i - 1) - .45) / .55));
      if (i) { if (LITE) { if (!SDT) s.style.opacity = a.toFixed(3); s.style.clipPath = 'none' } else s.style.clipPath = a >= 1 ? 'none' : `circle(${a * 75}% at 50% 50%)` }
      const local = clamp(t - i + 1, 0, 2) / 2; // 這格從出現到被蓋掉
      if (img && !LITE) img.style.transform = `scale(${1.14 - local * .12})`;
      const vis = clamp(1 - Math.abs(Math.min(t, n - 1) - i) * 1.6);
      cap.style.setProperty('--op', vis.toFixed(3));
      cap.style.setProperty('--ty', ((1 - vis) * 24).toFixed(1) + 'px');
    });
    const k = clamp(Math.round(t), 0, n - 1);
    if (k !== S.cur) {
      S.cur = k; S.count.textContent = String(k + 1).padStart(2, '0');
      S.rail.forEach((li, i) => li.classList.toggle('on', i === k));
    }
    S.bar.style.transform = `scaleX(${p})`;
  }

  // ── 場景二：故事時間軸，直的捲動變成橫的移動 ──
  const road = document.querySelector('[data-pin=road]');
  const R = road && { track: road.querySelector('.track'), meter: road.querySelector('.road-meter b'), card: road.querySelector('.card img'), dist: 0, tx: 0 };
  function sizeRoad() {
    R.dist = Math.max(0, R.track.scrollWidth - innerWidth);
    road.style.setProperty('--rh', (R.dist + innerHeight * 1.15) + 'px');
    R.track.style.setProperty('--tw', R.track.scrollWidth + 'px');
    if (SDT) (R.kf || (R.kf = document.head.appendChild(document.createElement('style')))).textContent = `@keyframes road-x{from{transform:translate3d(0,0,0)}to{transform:translate3d(${-R.dist}px,0,0)}}`;
  }
  function runRoad(r, cr) {
    const vh = innerHeight;
    const p = clamp(-r.top / Math.max(1, r.height - vh)), tx = -R.dist * p;
    if (!SDT) { R.track.style.transform = `translate3d(${tx}px,0,0)`; R.meter.style.transform = `scaleX(${p})` }
    // 卡片位置用改之前量的值推算，不在寫入 transform 後再量（避免每格強迫重排）
    if (cr) { const c = (cr.left + (SDT ? 0 : tx - R.tx) + cr.width / 2) / innerWidth - .5; R.card.style.setProperty('--ry', (c * -36).toFixed(1) + 'deg') }
    R.tx = tx;
  }

  if (PIN) {
    if (road) { sizeRoad(); addEventListener('resize', sizeRoad); document.fonts && document.fonts.ready.then(sizeRoad); addEventListener('load', sizeRoad) }
    let tk = 0;
    // 先把要量的位置一次量完再寫樣式；離畫面很遠的場景不算
    const near = r => r.bottom > -innerHeight && r.top < innerHeight * 2;
    const frame = () => {
      tk = 0;
      const sr = steps && steps.getBoundingClientRect(), rr = road && road.getBoundingClientRect(), cr = R && R.card && R.card.getBoundingClientRect();
      if (sr && near(sr)) runSteps(sr);
      if (rr && near(rr)) runRoad(rr, cr);
    };
    addEventListener('scroll', () => { if (!tk) tk = requestAnimationFrame(frame) }, { passive: true });
    addEventListener('resize', () => { if (!tk) tk = requestAnimationFrame(frame) });
    frame();
  }

  // ── 互動：漆面亮度 ──
  document.querySelectorAll('[data-paint]').forEach(pt => {
    const inp = pt.querySelector('input');
    const set = v => { v = clamp(v, 0, 100); pt.style.setProperty('--x', v + '%'); inp.value = v };
    let user = false, anim = 0;
    inp.addEventListener('input', () => { user = true; cancelAnimationFrame(anim); set(+inp.value) });
    const fromX = e => { const r = pt.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100 };
    let drag = false;
    pt.addEventListener('pointerdown', e => { drag = true; user = true; cancelAnimationFrame(anim); pt.setPointerCapture(e.pointerId); set(fromX(e)) });
    pt.addEventListener('pointermove', e => { if (drag) set(fromX(e)) });
    const up = () => { drag = false };
    pt.addEventListener('pointerup', up); pt.addEventListener('pointercancel', up);
    // 手機手指滑過去也算（不用先按住圓鈕）
    pt.addEventListener('touchmove', e => { if (!drag && e.touches[0]) { const r = pt.getBoundingClientRect(); user = true; set((e.touches[0].clientX - r.left) / r.width * 100) } }, { passive: true });
    // 第一次進畫面：自己示範拋一次
    if (PIN) new IntersectionObserver((es, io) => es.forEach(en => {
      if (!en.isIntersecting || user) return; io.disconnect();
      const t0 = performance.now(), D = 2200, from = 88, to = 34;
      const f = t => { if (user) return; const k = clamp((t - t0) / D); set(from + (to - from) * ease(k)); if (k < 1) anim = requestAnimationFrame(f) };
      set(from); anim = requestAnimationFrame(f);
    }), { threshold: .6 }).observe(pt);
  });

  // ── 浮動「問報價」：離開首屏後出現，到估價區就收起來 ──
  const fab = document.querySelector('.fab'), hero = document.querySelector('.hero'), quote = document.querySelector('#quote');
  if (fab && 'IntersectionObserver' in window) {
    const st = { hero: true, quote: false };
    const upd = () => fab.classList.toggle('on', !st.hero && !st.quote);
    new IntersectionObserver(es => es.forEach(e => { st[e.target === hero ? 'hero' : 'quote'] = e.isIntersecting; upd() })).observe(hero);
    const near = new Set(), io2 = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? near.add(e.target) : near.delete(e.target)); st.quote = near.size > 0; upd() }, { rootMargin: '0px 0px -30% 0px' });
    io2.observe(quote); io2.observe(document.querySelector('footer'));
  } else if (fab) fab.classList.add('on');

  // ── 桌機游標：跟著滑鼠，碰到按鈕和照片會放大 ──
  const cur = document.querySelector('.cur');
  if (cur && PIN && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let x = -100, y = -100, cx = -100, cy = -100, run = 0;
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; run = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0 };
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!run) run = requestAnimationFrame(loop) }, { passive: true });
    document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a,button,label,.paint,.pola,.card')));
  }
})();
