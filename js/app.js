/* ENERGCAP Soluções Elétricas · interações do site (motor herdado do site R Gambetta) */
(() => {
  const WA = '5545998610914';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const waLink = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

  /* ---------- links de WhatsApp com mensagem pronta ---------- */
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $('#yr').textContent = new Date().getFullYear();

  const tk = $('#ticker'); tk.innerHTML += tk.innerHTML; // loop contínuo

  /* ---------- cabeçalho, menu, link ativo ---------- */
  const hdr = $('#hdr');
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
  const secs = $$('#nav a').map(a => $(a.getAttribute('href')));
  const navIo = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('#nav a').forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => s && navIo.observe(s));

  /* ---------- revelação ao rolar ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });

  /* ---------- tilt e brilho nos cards de serviço ---------- */
  if (!reduce && matchMedia('(hover:hover)').matches) $$('[data-tilt]').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      c.style.transform = `perspective(900px) rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 8}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });

  /* ---------- vídeos: lista em data/reels.json (o robô do Instagram atualiza) ---------- */
  const DEST = window.RG_DESTAQUES || [];
  const vModal = $('#vModal'), vFrame = $('#vFrame');
  let lastFocus = null, byCode = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtD = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // prévia: vídeo sem som em loop (só toca quando aparece na tela); sem vídeo ainda, a capa se mexe
  const media = (code, cover) => byCode[code] && byCode[code].v
    ? `<video class="pv" muted autoplay loop playsinline preload="auto" poster="${cover}" src="assets/v/p/${code}.mp4" aria-hidden="true"></video>`
    : `<img class="kb" src="${cover}" alt="" loading="lazy">`;
  const pvIO = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target; v._vis = e.isIntersecting;
    if (e.isIntersecting && vModal.hidden) { v.muted = true; v.play().catch(() => {}); }
    else if (!e.isIntersecting) v.pause();
  }), { rootMargin: '200px' });
  const watchPv = root => $$('video.pv', root).forEach(v => { v.muted = true; pvIO.observe(v); });
  const resumePv = () => $$('video.pv').forEach(v => { if (v._vis) v.play().catch(() => {}); });

  // player em tela cheia, dentro do site
  function openVideo(code, title, photo) {
    const r = byCode[code] || {};
    lastFocus = document.activeElement;
    vFrame.classList.toggle('photo', !!photo);
    vFrame.innerHTML = photo
      ? `<img src="assets/reels-l/${code}.jpg" alt="${esc(title || 'Obra da ENERGCAP')}">`
      : r.v
      ? `<video src="assets/v/f/${code}.mp4" poster="assets/reels/${code}.jpg" controls autoplay playsinline></video>`
      : `<iframe src="https://www.instagram.com/reel/${code}/embed/" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${esc(title || 'Vídeo')}"></iframe>`;
    $('#vTitle').textContent = title || '';
    $('#vWa').href = waLink(`Olá! Vi no site "${title}" e quero um serviço parecido.`); $('#vWa').target = '_blank';
    vModal.hidden = false; document.body.style.overflow = 'hidden';
    $$('video.pv').forEach(v => v.pause());
    if (vModal.requestFullscreen && matchMedia('(pointer:coarse)').matches === false) vModal.requestFullscreen().catch(() => {});
    const v = $('video', vFrame); if (v) v.play().catch(() => {});
    $('#vClose').focus();
  }
  function closeVideo() {
    if (vModal.hidden) return;
    vModal.hidden = true; vFrame.innerHTML = ''; document.body.style.overflow = '';
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    lastFocus && lastFocus.focus();
    resumePv();
  }
  $('#vClose').addEventListener('click', closeVideo);
  vModal.addEventListener('click', e => { if (e.target === vModal || e.target.classList.contains('vm-box')) closeVideo(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeVideo(); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !vModal.hidden) closeVideo(); });

  function initVideos(REELS) {
    byCode = Object.fromEntries(REELS.map(r => [r.code, r]));

    /* ---------- destaques: carrossel 3D ---------- */
    const ring = $('#ring'), stage = $('#stage');
    if (ring && DEST.length) {
      ring.innerHTML = DEST.map((d, i) => `<div class="item${d.t === 'p' ? ' photo' : ''}" data-i="${i}" role="button" tabindex="-1" aria-label="${esc(d.title)}">${d.t === 'p' ? `<img class="kb" src="assets/reels-l/${d.code}.jpg" alt="" loading="lazy">` : media(d.code, `assets/reels-l/${d.code}.jpg`)}<span class="pl" aria-hidden="true"></span></div>`).join('');
      watchPv(ring);
      const items = $$('.item', ring), N = items.length;
      let cur = 0, timer = null;
      function layout() {
        const w = stage.clientWidth, R = Math.min(560, w * .46), step = (Math.PI * 2) / N;
        items.forEach((el, i) => {
          let k = ((i - cur) % N + N) % N; if (k > N / 2) k -= N;
          const a = k * step, x = Math.sin(a) * R, z = (Math.cos(a) - 1) * R * .9;
          const s = k === 0 ? 1.12 : 1, op = Math.abs(k) > 3 ? 0 : 1 - Math.abs(k) * .2;
          el.style.transform = `translate3d(${x}px,${k === 0 ? 10 : 30}px,${z}px) scale(${s})`;
          el.style.opacity = op; el.style.zIndex = 100 - Math.abs(k);
          el.style.filter = k === 0 ? 'none' : `saturate(.6) brightness(${1 - Math.abs(k) * .08})`;
          el.classList.toggle('front', k === 0); el.tabIndex = k === 0 ? 0 : -1;
        });
        const d = DEST[cur];
        $('#stTitle').textContent = d.title; $('#stApp').textContent = d.app;
        $('#stSpec').innerHTML = `<li>${esc(d.spec)}</li><li>${d.t === 'p' ? 'Foto' : 'Vídeo'}</li>`;
      }
      const go = (n) => { cur = (cur + n + N) % N; layout(); };
      const auto = () => { clearInterval(timer); timer = setInterval(() => { if (vModal.hidden) go(1); }, 4200); };
      $('#stPrev').addEventListener('click', () => { go(-1); auto(); });
      $('#stNext').addEventListener('click', () => { go(1); auto(); });
      items.forEach(el => el.addEventListener('click', () => {
        const i = +el.dataset.i; if (i === cur) openVideo(DEST[i].code, DEST[i].title + ' · ' + DEST[i].app, DEST[i].t === 'p'); else { cur = i; layout(); auto(); }
      }));
      items.forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter' && el.classList.contains('front')) el.click(); }));
      let sx = null, moved = false;
      stage.addEventListener('pointerdown', e => { sx = e.clientX; moved = false; });
      addEventListener('pointerup', e => {
        if (sx === null) return; const dx = e.clientX - sx; sx = null;
        if (Math.abs(dx) > 40) { moved = true; go(dx < 0 ? 1 : -1); auto(); }
      });
      stage.addEventListener('click', e => { if (moved) { e.stopPropagation(); moved = false; } }, true);
      addEventListener('resize', layout); layout(); auto();
    }

    /* ---------- vídeos: esteira contínua ---------- */
    const belt = $('#belt');
    if (belt && REELS.length) {
      const card = (r, i) => `<button class="vcard" data-code="${esc(r.code)}" aria-label="Assistir: ${esc(r.title)}">
        <span class="vc-media">${media(r.code, `assets/reels/${r.code}.jpg`)}${r.dur ? `<span class="du">${fmtD(r.dur)}</span>` : ''}<span class="pl" aria-hidden="true"></span></span>
        <span class="vc-info"><span class="vc-top"><b>${esc(r.cat)}</b><i>${String(i + 1).padStart(2, '0')}</i></span><p>${esc(r.title)}</p></span></button>`;
      belt.innerHTML = REELS.map(card).join('') + REELS.map(card).join(''); // duas voltas para loop infinito
      $$('.vcard', belt).slice(REELS.length).forEach(b => { b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1; });
      watchPv(belt);
      $('#vCount').textContent = REELS.length;
      let pos = 0, speed = 42, paused = false, hover = false, half = 0, target = null, bDrag = false;
      $$('.vcard', belt).forEach(b => b.addEventListener('click', () => { if (bDrag) return; const r = byCode[b.dataset.code]; openVideo(r.code, r.title); }));
      const beltBar = $('.belt i');
      const measure = () => { half = belt.scrollWidth / 2; };
      measure(); addEventListener('resize', measure); addEventListener('load', measure);
      const stepW = () => ($('.vcard', belt).offsetWidth + 18) * 2;
      $('#bNext').addEventListener('click', () => { target = pos + stepW(); });
      $('#bPrev').addEventListener('click', () => { target = pos - stepW(); });
      $('#bPause').addEventListener('click', () => {
        paused = !paused;
        $('#bIco').innerHTML = paused ? '<path d="M8 5l11 7-11 7z" fill="currentColor"/>' : '<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>';
        $('#bPause').setAttribute('aria-label', paused ? 'Retomar esteira' : 'Pausar esteira');
      });
      const view = $('#beltView');
      let dx0 = null, p0 = 0;
      view.addEventListener('pointerdown', e => { dx0 = e.clientX; p0 = pos; bDrag = false; });
      addEventListener('pointermove', e => { if (dx0 === null) return; const d = e.clientX - dx0; if (Math.abs(d) > 6) bDrag = true; pos = p0 - d; target = null; });
      addEventListener('pointerup', () => { dx0 = null; setTimeout(() => bDrag = false, 50); });
      let t0 = performance.now();
      (function tick(t) {
        const dt = Math.min(.05, (t - t0) / 1000); t0 = t;
        if (target !== null) { pos += (target - pos) * .12; if (Math.abs(target - pos) < .5) target = null; }
        else if (!paused && !hover && dx0 === null && vModal.hidden) pos += speed * dt;
        if (half) { if (pos >= half) { pos -= half; if (target !== null) target -= half; } if (pos < 0) { pos += half; if (target !== null) target += half; } }
        belt.style.transform = `translate3d(${-pos}px,0,0)`;
        if (beltBar) beltBar.style.setProperty('--bp', -pos + 'px');
        requestAnimationFrame(tick);
      })(t0);
    }

    /* ---------- instagram: destaques e grade do celular ---------- */
    const hl = $('#hl');
    if (hl) {
      const HL = [['DFL2AUzh3o5', 'Indústria', 1], ['CmaRgaVDxyp', 'Iluminação'], ['DekypJsuzXl', 'Trabalhos'], ['C8mtJvUOVZv', 'Portaria', 1], ['Cgd0ATNO1yL', 'QDC', 1], ['CeR5gKjOCko', 'Energia Solar', 1]];
      hl.innerHTML = HL.map(([c, n, ph]) => `<a href="#" data-code="${c}" data-ph="${ph ? 1 : ''}" data-n="${n}"><span><img src="assets/reels/${c}.jpg" alt="" loading="lazy"></span>${n}</a>`).join('');
      $$('a', hl).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const r = byCode[a.dataset.code]; if (r && !a.dataset.ph) openVideo(r.code, r.title); else openVideo(a.dataset.code, a.dataset.n, true); }));
      $('#pGrid').innerHTML = REELS.slice(0, 9).map(r => `<img src="assets/reels/${esc(r.code)}.jpg" alt="" loading="lazy">`).join('');
    }
    watchPv($('#instagram'));
  }
  fetch('data/reels.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject())
    .catch(() => window.RG_REELS || []).then(initVideos);

  /* ---------- copiar telefone ---------- */
  $$('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy || ''); } catch (e) {}
    const html = b.innerHTML; b.classList.add('ok'); b.textContent = 'Copiado';
    setTimeout(() => { b.classList.remove('ok'); b.innerHTML = html; }, 1800);
  }));

  /* ---------- formulário de orçamento → WhatsApp ---------- */
  const qf = $('#qForm');
  if (qf) {
    const build = () => {
      const f = Object.fromEntries(new FormData(qf).entries());
      const L = [];
      if (/urgente/i.test(f.urg)) L.push('⚡ URGENTE: ESTOU SEM ENERGIA');
      L.push('Olá, ENERGCAP! Quero um orçamento.', '');
      L.push(`👤 ${f.nome}${f.empresa ? ' · ' + f.empresa : ''}`, `📍 ${f.cidade}`, `📱 ${f.fone}`, '');
      L.push(`🔌 Serviço: ${f.servico}`);
      if (f.imovel) L.push(`🏠 Imóvel: ${f.imovel}`);
      if (f.area) L.push(`📐 Tamanho: ${f.area}`);
      L.push(`⏱ Prazo: ${f.urg}`);
      if (f.desc) L.push('', `📝 ${f.desc}`);
      L.push('', '(vou mandar fotos do local / do quadro)');
      return L.join('\n');
    };
    const check = () => {
      let ok = true;
      $$('[required]', qf).forEach(i => { const bad = !i.value.trim(); i.closest('.fld').classList.toggle('bad', bad); if (bad) ok = false; });
      $('#qErr').textContent = ok ? '' : 'Preencha os campos marcados com * para montar o pedido.';
      if (!ok) $('.fld.bad input, .fld.bad select', qf).focus();
      return ok;
    };
    qf.addEventListener('submit', e => { e.preventDefault(); if (check()) window.open(waLink(build()), '_blank', 'noopener'); });
    $('#qCopy').addEventListener('click', async () => {
      if (!check()) return;
      try { await navigator.clipboard.writeText(build()); $('#qCopy').lastChild.textContent = 'Mensagem copiada'; } catch (e) {}
    });
    $$('input,select', qf).forEach(i => i.addEventListener('input', () => i.closest('.fld').classList.remove('bad')));
  }

  /* ---------- carregamento tardio do mapa ---------- */
  const lazy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; lazy.unobserve(e.target);
    const f = $('iframe', e.target); f.src = f.dataset.src;
  }), { rootMargin: '400px' });
  $$('.map').forEach(m => lazy.observe(m));

  /* ---------- vídeo de fundo (opcional: coloque assets/hero.mp4) ---------- */
  const hv = $('#heroVideo');
  if (!reduce && innerWidth > 700) {
    hv.addEventListener('error', () => hv.remove());
    hv.addEventListener('loadeddata', () => hv.play().catch(() => {}));
    hv.setAttribute('src', hv.dataset.src);
  } else hv.remove();

  /* ---------- parallax ---------- */
  const par = $$('[data-speed]');
  let sy = 0;
  addEventListener('scroll', () => {
    sy = scrollY;
    hdr.classList.toggle('scrolled', sy > 30);
    if (!reduce) par.forEach(el => el.style.transform = `translate3d(0,${sy * el.dataset.speed}px,0)`);
  }, { passive: true });

  /* ---------- dica do botão flutuante ---------- */
  const fab = $('.fab'); setTimeout(() => fab.classList.add('tip'), 6000); setTimeout(() => fab.classList.remove('tip'), 12000);

  /* contadores */
  $$('[data-count]').forEach(el => {
    const n = +el.dataset.count, pre = el.dataset.prefix || ''; let t0;
    const ob = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; ob.disconnect();
      const step = (ts) => { t0 ??= ts; const k = Math.min(1, (ts - t0) / 1400); el.textContent = pre + Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }); ob.observe(el);
  });
  /* ---------- calculadora de BTU ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
  let sun = 600;
  const cArea = $('#cArea'), cPes = $('#cPes'), cEle = $('#cEle'), cTipo = $('#cTipo'), cOut = $('#cOut'), cSvg = $('#cSvg'), cWa = $('#cWa');
  const SIZES = [9000, 12000, 18000, 24000, 30000, 36000, 48000, 60000];
  const nf = n => n.toLocaleString('pt-BR');
  $$('.seg button').forEach(b => b.addEventListener('click', () => {
    sun = +b.dataset.sun;
    $$('.seg button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    calc();
  }));
  function calc() {
    const A = Math.min(300, Math.max(4, parseFloat(String(cArea.value).replace(',', '.')) || 4));
    const P = Math.max(1, parseInt(cPes.value) || 1), E = Math.max(0, parseInt(cEle.value) || 0);
    const btu = Math.round(A * sun + (P - 1) * 600 + E * 600);
    const rec = SIZES.find(s => s >= btu) || null;
    const units = rec ? 1 : Math.ceil(btu / 36000);
    const label = rec ? `${nf(rec)} BTUs` : `${units} × 36.000 BTUs`;
    const kw = (btu * 0.000293).toFixed(1).replace('.', ',');
    cOut.innerHTML = [['Carga térmica', nf(btu) + ' BTU/h'], ['Indicado', label], ['Potência térmica', kw + ' kW']]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    // ilustração: aparelho com o número e fluxo de ar
    cSvg.innerHTML = '';
    cSvg.append(mk('rect', { x: -92, y: -58, width: 184, height: 70, rx: 16, fill: 'url(#gSt)', stroke: '#23262b', 'stroke-width': 1.2 }));
    cSvg.append(mk('rect', { x: -80, y: -8, width: 160, height: 8, rx: 3, fill: '#16181c' }));
    cSvg.append(mk('circle', { cx: 74, cy: -42, r: 3.5, fill: '#FFB81C', class: 'led' }));
    const t = mk('text', { x: 0, y: -26, 'text-anchor': 'middle', fill: '#16181c', 'font-family': 'Barlow Condensed, Arial Narrow', 'font-weight': 800, 'font-size': 22 });
    t.textContent = rec ? nf(rec) + ' BTU' : units + ' × 36K'; cSvg.append(t);
    const flow = mk('g', { class: 'flow' });
    const n = Math.min(9, 3 + Math.round(btu / 9000));
    for (let i = 0; i < n; i++) {
      const x0 = -70 + i * (140 / (n - 1 || 1));
      flow.append(mk('path', { d: `M${x0} 18 q 7 16 0 30 t 0 30`, fill: 'none', stroke: '#7FD8FF', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: .8, style: `animation-delay:${(i * .17).toFixed(2)}s` }));
    }
    cSvg.append(flow);
    const tx = mk('text', { x: 0, y: 104, 'text-anchor': 'middle', fill: '#9aa1aa', 'font-family': 'JetBrains Mono', 'font-size': 7 });
    tx.textContent = `${nf(A)} m² · ${P} pessoa(s) · ${E} aparelho(s) · ${sun === 800 ? 'sol da tarde' : 'sol da manhã'}`; cSvg.append(tx);
    cWa.href = waLink(`Olá, ENERGCAP! Quero instalar ar-condicionado.\n🏠 Ambiente: ${cTipo.value}, ${nf(A)} m², ${P} pessoa(s), ${E} aparelho(s), ${sun === 800 ? 'sol da tarde' : 'sol da manhã'}.\n❄️ A calculadora do site indicou ${label} (${nf(btu)} BTU/h).\nPodem confirmar e passar o orçamento?`);
    cWa.target = '_blank';
  }
  [cArea, cPes, cEle, cTipo].forEach(i => i.addEventListener('input', calc)); calc();

  /* ---------- foto do topo com parallax lento ---------- */
  const hp = $('.hero-photo'); if (hp) requestAnimationFrame(() => hp.classList.add('on'));

  /* ---------- arcos elétricos no topo ---------- */
  const ac = $('#arcs');
  if (ac && !reduce) {
    const x = ac.getContext('2d'); let W, H, bolts = [], dots = [];
    const rs = () => { W = ac.width = ac.offsetWidth; H = ac.height = ac.offsetHeight; }; rs(); addEventListener('resize', rs);
    const zig = (x0, y0, x1, y1, d) => { // linha em zigue-zague (descarga)
      const pts = [[x0, y0]], n = 10;
      for (let i = 1; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t + (Math.random() - .5) * d, y0 + (y1 - y0) * t + (Math.random() - .5) * d]); }
      pts.push([x1, y1]); return pts;
    };
    for (let i = 0; i < 26; i++) dots.push({ p: Math.random(), s: .002 + Math.random() * .004, row: Math.random() });
    let last = 0;
    (function loop(ts) {
      if (scrollY < innerHeight * 1.2) {
        x.clearRect(0, 0, W, H);
        // correntes correndo nas trilhas (pontos de luz)
        dots.forEach(d => {
          d.p += d.s; if (d.p > 1) { d.p = 0; d.row = Math.random(); }
          const px = W * (.45 + d.p * .55), py = H * (.15 + d.row * .75);
          const g = x.createRadialGradient(px, py, 0, px, py, 10); g.addColorStop(0, 'rgba(255,224,122,.9)'); g.addColorStop(1, 'rgba(255,184,28,0)');
          x.fillStyle = g; x.beginPath(); x.arc(px, py, 10, 0, 7); x.fill();
        });
        // descarga elétrica de tempos em tempos
        if (ts - last > 900 + Math.random() * 1600) {
          last = ts;
          const x0 = W * (.55 + Math.random() * .4), y0 = H * (.1 + Math.random() * .3);
          bolts.push({ pts: zig(x0, y0, x0 + (Math.random() - .5) * 220, y0 + 120 + Math.random() * 200, 46), l: 1 });
        }
        bolts = bolts.filter(b => (b.l -= .06) > 0);
        bolts.forEach(b => {
          x.save(); x.shadowColor = '#FFD84A'; x.shadowBlur = 18;
          x.strokeStyle = `rgba(255,236,170,${b.l})`; x.lineWidth = 2.2 * b.l + .4;
          x.beginPath(); b.pts.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); x.stroke(); x.restore();
        });
      }
      requestAnimationFrame(loop);
    })(0);
  }

  /* ---------- simulação do quadro de distribuição (rola a página e os circuitos ligam) ---------- */
  const qc = $('#qdc'), qsec = $('#processo');
  if (qc) {
    const x = qc.getContext('2d'); let W, H, dpr;
    const rs = () => { dpr = Math.min(2, devicePixelRatio || 1); W = qc.offsetWidth; H = qc.offsetHeight; qc.width = W * dpr; qc.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
    rs(); addEventListener('resize', rs);
    const NAMES = ['GERAL', 'ILUM. SALA', 'TOMADAS', 'COZINHA', 'AR 12K', 'AR 24K', 'CHUVEIRO', 'EXTERNA'];
    const AMPS = [0, 1.2, 3.5, 6, 5.4, 10.8, 25, 1.6];
    let prog = 0, shown = -1, t = 0;
    const steps = $$('#steps li'), hud = { v: $('#hudV'), c: $('#hudC'), a: $('#hudA'), p: $('#hudPct') };
    const progress = () => { const r = qsec.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
    const rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h); };
    function draw() {
      t += .016; x.clearRect(0, 0, W, H);
      const mob = W < 700;
      const on = Math.floor(Math.min(1, Math.max(0, (prog - .05) / .8)) * 8.999); // quantos disjuntores ligados (0..8)
      // QUADRO
      const pw = mob ? W * .42 : Math.min(300, W * .26), ph = H * .86, px = mob ? W * .04 : W * .12, py = H * .07;
      const gq = x.createLinearGradient(px, 0, px + pw, 0); gq.addColorStop(0, '#2b2f36'); gq.addColorStop(.5, '#4a5059'); gq.addColorStop(1, '#23262b');
      x.fillStyle = gq; rr(px, py, pw, ph, 10); x.fill();
      x.fillStyle = '#111316'; rr(px + 10, py + 22, pw - 20, ph - 34, 6); x.fill();
      x.fillStyle = '#FFB81C'; x.font = `700 ${mob ? 9 : 11}px JetBrains Mono, monospace`; x.fillText('QDC · ENERGCAP', px + 12, py + 15);
      const cols = 2, rows = 4, bw = (pw - 40) / cols, bh = (ph - 60) / rows;
      const brk = [];
      for (let i = 0; i < 8; i++) {
        const c = i % cols, r = Math.floor(i / cols), bx = px + 16 + c * (bw + 8), by = py + 32 + r * (bh + 4);
        const lit = i < on;
        x.fillStyle = '#e8eaed'; rr(bx, by, bw - 8, bh - 8, 4); x.fill();
        // alavanca
        const lx = bx + (bw - 8) / 2 - 7, ly = by + (lit ? 8 : bh - 30);
        x.fillStyle = lit ? '#1FAE57' : '#c0392b'; rr(lx, ly, 14, 14, 3); x.fill();
        x.fillStyle = '#2a2e36'; x.font = `700 ${mob ? 7 : 9}px JetBrains Mono, monospace`; x.textAlign = 'center';
        x.fillText(NAMES[i], bx + (bw - 8) / 2, by + bh - 12); x.textAlign = 'left';
        brk.push([bx + bw - 8, by + bh / 2 - 4, lit]);
      }
      // CASA
      const hx = mob ? W * .52 : W * .52, hw = mob ? W * .44 : Math.min(460, W * .38), hy = H * .32, hh = H * .58;
      // fios com corrente
      brk.forEach(([bx, by, lit], i) => {
        const tx = hx + hw * ((i % 4) + .5) / 4, ty = hy + (i < 4 ? hh * .3 : hh * .75);
        x.strokeStyle = lit ? 'rgba(255,184,28,.9)' : 'rgba(255,255,255,.12)'; x.lineWidth = lit ? 2 : 1.2;
        x.beginPath(); x.moveTo(bx, by); const mx = (bx + tx) / 2 + (i - 4) * 6; x.lineTo(mx, by); x.lineTo(mx, ty); x.lineTo(tx, ty); x.stroke();
        if (lit) { // pulso correndo no fio
          const k = (t * 1.4 + i * .13) % 1; const L1 = Math.abs(mx - bx), L2 = Math.abs(ty - by), L3 = Math.abs(tx - mx), tot = L1 + L2 + L3; let d = k * tot, ppx, ppy;
          if (d < L1) { ppx = bx + Math.sign(mx - bx) * d; ppy = by; } else if ((d -= L1) < L2) { ppx = mx; ppy = by + Math.sign(ty - by) * d; } else { d -= L2; ppx = mx + Math.sign(tx - mx) * d; ppy = ty; }
          const g = x.createRadialGradient(ppx, ppy, 0, ppx, ppy, 8); g.addColorStop(0, '#FFF3C4'); g.addColorStop(1, 'rgba(255,184,28,0)');
          x.fillStyle = g; x.beginPath(); x.arc(ppx, ppy, 8, 0, 7); x.fill();
        }
      });
      // silhueta da casa
      x.fillStyle = '#16181c'; x.strokeStyle = 'rgba(255,184,28,.35)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(hx - 10, hy); x.lineTo(hx + hw / 2, hy - hh * .32); x.lineTo(hx + hw + 10, hy); x.lineTo(hx + hw, hy); x.lineTo(hx + hw, hy + hh); x.lineTo(hx, hy + hh); x.lineTo(hx, hy); x.closePath(); x.fill(); x.stroke();
      // janelas = circuitos
      for (let i = 0; i < 8; i++) {
        const c = i % 4, r = i < 4 ? 0 : 1, ww = hw / 4 - 16, wh = hh * .3;
        const wx = hx + c * hw / 4 + 8, wy = hy + (r ? hh * .6 : hh * .15);
        const lit = i < on;
        if (lit) {
          x.save(); x.shadowColor = i === 4 || i === 5 ? '#7FD8FF' : '#FFC94D'; x.shadowBlur = 24;
          x.fillStyle = i === 4 || i === 5 ? '#bfeaff' : '#FFE07A'; x.fillRect(wx, wy, ww, wh); x.restore();
          if (i === 4 || i === 5) { // ar ligado: ondas de ar frio
            x.strokeStyle = 'rgba(40,110,160,.8)'; x.lineWidth = 1.5;
            for (let k = 0; k < 3; k++) { const yy = wy + wh * .3 + k * 8; x.beginPath(); for (let s = 0; s <= ww; s += 4) x.lineTo(wx + s, yy + Math.sin(s * .2 + t * 6 + k) * 2); x.stroke(); }
          }
        } else { x.fillStyle = '#23262b'; x.fillRect(wx, wy, ww, wh); }
        x.strokeStyle = '#0b0b0d'; x.lineWidth = 2; x.strokeRect(wx, wy, ww, wh);
      }
      // HUD e etapas
      const amps = AMPS.slice(0, on).reduce((a, b) => a + b, 0);
      hud.v.textContent = on ? 220 : 0; hud.c.textContent = on; hud.a.textContent = amps.toFixed(1).replace('.', ',');
      hud.p.textContent = Math.round(prog * 100);
      const si = Math.min(3, Math.floor(prog * 4.2)); if (si !== shown) { shown = si; steps.forEach((s, i) => s.classList.toggle('on', i <= si)); }
    }
    (function frame() {
      prog += (progress() - prog) * .12;
      const v = qsec.getBoundingClientRect(); if (v.top < innerHeight && v.bottom > 0) draw();
      requestAnimationFrame(frame);
    })();
  }

})();
