/* ==========================================================================
   Tampilan undangan "Monokrom 3D": menyusun halaman, ilustrasi bergerak, galeri,
   lalu (bagian kedua file) efek 3D. Isi undangan diatur di js/config.js,
   fungsi dasar (RSVP, musik, sampul, dll.) ada di js/core.js
   ========================================================================== */
(function () {
  'use strict';

  const U = window.UndanganCore;
  if (!U) return;
  const { C, $, $$, h, icon, setPhoto } = U;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /* Placeholder krem selama foto belum ada */
  Object.assign(U.placeholderStyle, { from: '#E7E2D4', to: '#CFC9B9', ink: '#2B2A27' });

  let uid = 0;
  function svg(tag, attrs, ...children) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    children.forEach(c => { if (c) el.append(c); });
    return el;
  }
  const doodle = (id, cls) => svg('svg', { class: cls, 'aria-hidden': 'true' }, svg('use', { href: '#' + id }));
  /* Wadah ilustrasi bergerak (isi SVG ditulis sebagai teks, bukan data tamu) */
  const sceneBox = (cls, markup) => { const el = h('div', { class: cls, 'aria-hidden': 'true' }); el.innerHTML = markup; return el; };
  const shortDate = () => (U.mainEvent ? U.dotDate(U.mainEvent.start, '.') : '');

  /* ------------------------------------------------------------------ */
  /* Teks melingkar, teks melengkung, bingkai oval, polaroid              */
  /* ------------------------------------------------------------------ */

  /* Teks melingkar penuh — ukuran huruf menyesuaikan panjang nama */
  function ringSvg(text) {
    const r = 128;
    const id = 'ring-path-' + (++uid);
    const circ = 2 * Math.PI * r;
    const size = Math.min(12.5, (circ * 0.92) / (text.length * 0.8));
    const tp = svg('textPath', { href: '#' + id, textLength: (circ * 0.995).toFixed(1), lengthAdjust: 'spacing' });
    /* Nama mempelai di dalam teks dicetak tebal (tspan.is-name) */
    const name = U.names.toUpperCase();
    text.split(name).forEach((part, i) => {
      if (i) { const b = svg('tspan', { class: 'is-name' }); b.textContent = name; tp.append(b); }
      if (part) tp.append(document.createTextNode(part));
    });
    return svg('svg', { class: 'ring__svg', viewBox: '0 0 300 300', 'aria-hidden': 'true' },
      svg('path', { id: id, d: 'M150,150 m-' + r + ',0 a' + r + ',' + r + ' 0 1,1 ' + 2 * r + ',0 a' + r + ',' + r + ' 0 1,1 -' + 2 * r + ',0', fill: 'none' }),
      svg('text', { class: 'ring__text', style: 'font-size:' + size.toFixed(2) + 'px' }, tp)
    );
  }

  /* Satu atau dua baris teks melengkung */
  function arcSvg(line1, line2) {
    const id1 = 'arc-path-' + (++uid);
    const id2 = 'arc-path-' + (++uid);
    const tp1 = svg('textPath', { href: '#' + id1, startOffset: '50%' });
    tp1.textContent = line1;
    if (!line2) {
      return svg('svg', { viewBox: '0 0 320 80', 'aria-hidden': 'true' },
        svg('path', { id: id1, d: 'M10,74 Q160,4 310,74', fill: 'none' }),
        svg('text', { 'text-anchor': 'middle' }, tp1));
    }
    const tp2 = svg('textPath', { href: '#' + id2, startOffset: '50%' });
    tp2.textContent = line2;
    return svg('svg', { viewBox: '0 0 320 104', 'aria-hidden': 'true' },
      svg('path', { id: id1, d: 'M14,64 Q160,-4 306,64', fill: 'none' }),
      svg('path', { id: id2, d: 'M44,98 Q160,42 276,98', fill: 'none' }),
      svg('text', { 'text-anchor': 'middle' }, tp1),
      svg('text', { 'text-anchor': 'middle', class: 'arc__small' }, tp2));
  }

  /* Bingkai oval bergerigi bergaya cermin antik — garisnya "tergambar" saat muncul */
  function ovalFrame() {
    const cx = 100, cy = 130, rx = 92, ry = 122, n = 34;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI * 2;
      pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
    }
    let d = 'M' + pts[0][0].toFixed(2) + ' ' + pts[0][1].toFixed(2);
    for (let i = 1; i <= n; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const r = (Math.hypot(x1 - x0, y1 - y0) * 0.62).toFixed(2);
      d += ' A' + r + ' ' + r + ' 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2);
    }
    const dots = svg('g', { fill: 'currentColor', class: 'draw-late' });
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n) * Math.PI * 2;
      dots.append(svg('circle', { cx: (cx + (rx - 6) * Math.cos(t)).toFixed(2), cy: (cy + (ry - 6) * Math.sin(t)).toFixed(2), r: '1.1' }));
    }
    return svg('svg', { viewBox: '0 0 200 260', class: 'draw', 'aria-hidden': 'true' },
      svg('path', { d: d + 'Z', pathLength: '1', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.4' }),
      svg('ellipse', { cx: cx, cy: cy, rx: rx - 11, ry: ry - 11, pathLength: '1', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6' }),
      dots,
      svg('path', { class: 'draw-late', d: 'M100 -13l4 5-4 5-4-5z M100 263l4 5-4 5-4-5z', fill: 'currentColor' })
    );
  }

  /* Polaroid berselotip: berayun saat masuk layar & "tercetak" perlahan */
  function polaroid(src, label, caption, rot) {
    const img = h('img', { alt: label, loading: 'lazy', decoding: 'async' });
    setPhoto(img, src, label);
    const el = h('figure', { class: 'polaroid', style: '--r:' + rot + 'deg', 'data-swing': true, 'data-develop': true },
      img,
      caption ? h('figcaption', null, caption) : null
    );
    return { el: el, img: img };
  }

  /* Bintang berkelip di posisi tetap (persen dari wadah) */
  const TWINKLES = [[7, 9], [88, 7], [12, 80], [91, 68], [48, 3], [80, 38], [5, 45], [64, 92]];
  function twinkles(container, count) {
    TWINKLES.slice(0, count).forEach(([x, y], i) => {
      container.append(h('span', {
        class: 'twinkle',
        'aria-hidden': 'true',
        style: 'left:' + x + '%;top:' + y + '%;--delay:' + (i * 0.6).toFixed(1) + 's;--size:' + (10 + (i % 3) * 4) + 'px'
      }, ['✦', '✧', '⋆'][i % 3]));
    });
  }

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Nama di beranda: tiap nama digambar ulang sebagai SVG dengan garis   */
  /* lengkung yang menyambung ke huruf, seperti tulisan kuas:            */
  /*  - kiri : garis masuk MENDATAR ke titik terbawah huruf pertama       */
  /*  - kanan: garis keluar MENGIKUTI ARAH goresan terakhir               */
  /* Ketebalan di titik sambung = ketebalan goresan huruf (diukur dari    */
  /* piksel huruf di kanvas), jadi tidak ada "benjolan" atau celah.       */
  /* Model huruf diatur di css/style.css (--names, --names-weight).       */
  /* ------------------------------------------------------------------ */
  const NAME_PX = 100;     /* ukuran acuan; SVG diskalakan lewat em */
  const NAME_BOLD = 2;     /* tebal garis tepi huruf agar lebih tegas */
  const TAIL = 150;        /* panjang garis lengkung (100 = 1em) */
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

  function nameStyle() {
    const cs = getComputedStyle(document.documentElement);
    const family = (cs.getPropertyValue('--names') || '"Dancing Script"').split(',')[0].trim();
    const weight = (cs.getPropertyValue('--names-weight') || '700').trim() || '700';
    return { family: family, weight: weight };
  }

  /* Peta tinta per kolom piksel: daftar potongan [atas, bawah] relatif garis dasar */
  function measureInk(word, font, bold) {
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d');
    ctx.font = font;
    const m = ctx.measureText(word);
    const pad = 16;
    const L = Math.ceil(m.actualBoundingBoxLeft) + pad, R = Math.ceil(m.actualBoundingBoxRight) + pad;
    const A = Math.ceil(m.actualBoundingBoxAscent) + pad, D = Math.ceil(m.actualBoundingBoxDescent) + pad;
    cv.width = L + R;
    cv.height = A + D;
    ctx.font = font;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = ctx.strokeStyle = '#000';
    ctx.lineWidth = bold;
    ctx.lineJoin = 'round';
    ctx.fillText(word, L, A);
    if (bold) ctx.strokeText(word, L, A);
    const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
    const cols = [];
    for (let x = 0; x < cv.width; x++) {
      const runs = [];
      let start = -1;
      for (let y = 0; y <= cv.height; y++) {
        const on = y < cv.height && px[(y * cv.width + x) * 4 + 3] > 140;
        if (on && start < 0) start = y;
        if (!on && start >= 0) { runs.push([start - A, y - 1 - A]); start = -1; }
      }
      cols.push(runs);
    }
    let xl = 0;
    while (xl < cv.width - 1 && !cols[xl].length) xl++;
    let xr = cv.width - 1;
    while (xr > 0 && !cols[xr].length) xr--;
    return {
      at: x => cols[Math.round(x) + L] || [],
      xl: xl - L, xr: xr - L,
      asc: m.actualBoundingBoxAscent, desc: m.actualBoundingBoxDescent,
      boxLeft: -m.actualBoundingBoxLeft, boxRight: m.actualBoundingBoxRight
    };
  }

  /* Pita meruncing di sepanjang kurva Bézier kubik (lebar w0 → w1), seperti goresan kuas.
     topExtra(t): tambahan lebar di sisi atas — dipakai sebagai "lengkung pengisi" di titik
     sambung, supaya garis melebur ke badan huruf (bukan menempel bersudut). */
  function ribbon(p, w0, w1, topExtra) {
    const N = 64, A = [], B = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t;
      const x = u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0];
      const y = u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1];
      const dx = 3 * u * u * (p[1][0] - p[0][0]) + 6 * u * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]);
      const dy = 3 * u * u * (p[1][1] - p[0][1]) + 6 * u * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1]);
      const len = Math.hypot(dx, dy) || 1;
      const w = (w0 + (w1 - w0) * t * t * (3 - 2 * t)) / 2;
      const wt = w + (topExtra ? topExtra(t) : 0);
      A.push(f(x - dy / len * w) + ' ' + f(y + dx / len * w));
      B.push(f(x + dy / len * wt) + ' ' + f(y - dx / len * wt));
    }
    return 'M' + A.join('L') + 'L' + B.reverse().join('L') + 'Z';
  }

  /* Garis kiri: titik terbawah huruf pertama, didekati mendatar dari kiri */
  function leftJoin(e) {
    let best = null;
    for (let x = e.xl; x <= e.xl + NAME_PX * 0.42; x++) {
      const runs = e.at(x);
      if (!runs.length) continue;
      const r = runs[runs.length - 1];
      if (!best || r[1] > best.bot + 0.4) best = { x: x, top: r[0], bot: r[1] };
    }
    const thick = clampN(best.bot - best.top, 3, 10);
    return { x: best.x + 4, y: best.bot - thick / 2, w: thick };
  }

  /* Garis kanan: ujung goresan huruf terakhir + arahnya (garis lurus dari 12 kolom terakhir).
     Tinta yang seluruhnya di atas tinggi huruf kecil (titik "i", hiasan) diabaikan. */
  function rightJoin(e) {
    const low = runs => runs.filter(r => r[1] > -NAME_PX * 0.42);
    let xr = e.xr;
    while (xr > e.xl && !low(e.at(xr)).length) xr--;
    const pts = [];
    let prev = null;
    for (let x = xr - 1; x >= xr - 14; x--) {
      const runs = low(e.at(x));
      if (!runs.length) continue;
      let r = runs[runs.length - 1];
      if (prev !== null) {
        r = runs.reduce((a, b) => (Math.abs((a[0] + a[1]) / 2 - prev) <= Math.abs((b[0] + b[1]) / 2 - prev) ? a : b));
      }
      prev = (r[0] + r[1]) / 2;
      pts.push([x, prev, r[1] - r[0]]);
    }
    /* Ujung goresan (kait kecil) dipotong mulai titik J; garis melanjutkan goresan dari sana
       dengan arah & ketebalan goresan di sekitar J, jadi tidak ada sambungan yang terlihat. */
    const near = pts.slice(Math.min(3, pts.length - 1), Math.min(pts.length, 12));
    const n = near.length;
    const mx = near.reduce((s, p) => s + p[0], 0) / n, my = near.reduce((s, p) => s + p[1], 0) / n;
    let num = 0, den = 0;
    near.forEach(p => { num += (p[0] - mx) * (p[1] - my); den += (p[0] - mx) * (p[0] - mx); });
    const slope = clampN(den ? num / den : 0, -1.6, 0.6);
    const cos = 1 / Math.hypot(1, slope);
    const at = pts[Math.min(pts.length - 1, 6)];
    return { x: at[0], y: at[1], w: clampN(at[2] * cos * 1.15, 3, 11), dx: cos, dy: slope * cos };
  }

  /* SVG nama + garis lengkung (side: 'left' | 'right' | 'both') */
  function swashSVG(word, side, opt) {
    opt = opt || {};
    const st = nameStyle();
    const family = opt.family || st.family, weight = opt.weight || st.weight;
    const bold = opt.bold != null ? opt.bold : NAME_BOLD;
    const e = measureInk(word, weight + ' ' + NAME_PX + 'px ' + family, bold);
    const pt = (x, y) => f(x) + ' ' + f(y);
    const parts = [];
    let reachL = 0, reachR = 0, cutAt = null;
    if (side === 'left' || side === 'both') {
      const J = leftJoin(e);
      const S = [J.x - TAIL, J.y - 3];
      /* lengkung pengisi: sisi atas garis menebal halus di 25% terakhir, menyatu ke badan huruf */
      const fillet = t => J.w * 1.7 * Math.pow(clampN((t - 0.72) / 0.28, 0, 1), 2.4);
      parts.push(['ribbon', ribbon([S, [J.x - TAIL * 0.62, J.y + TAIL * 0.05], [J.x - TAIL * 0.3, J.y], [J.x, J.y]], 2.4, J.w, fillet)]);
      const end = [S[0] - 3.5, S[1] + 8.5];
      parts.push(['hook', 'M' + pt(S[0], S[1]) + 'C' + pt(S[0] - 6, S[1] + 0.5) + ' ' + pt(S[0] - 8.5, S[1] + 7) + ' ' + pt(end[0], end[1]), end]);
      reachL = e.boxLeft - (S[0] - 12);
    }
    if (side === 'right' || side === 'both') {
      const J = rightJoin(e);
      const E = [J.x + TAIL, J.y + TAIL * 0.02];
      /* sisi atas di awal garis sedikit menebal: menutup ujung goresan huruf yang menyembul */
      /* mulai 4 satuan di dalam goresan (sebelum titik potong) agar tertutup rapat */
      const S = [J.x - J.dx * 4, J.y - J.dy * 4];
      parts.push(['ribbon', ribbon([S, [J.x + J.dx * TAIL * 0.22, J.y + J.dy * TAIL * 0.22], [J.x + TAIL * 0.55, J.y + TAIL * 0.08], E], J.w, 2.4)]);
      cutAt = J;
      const end = [E[0] + 3.5, E[1] - 8.5];
      parts.push(['hook', 'M' + pt(E[0], E[1]) + 'C' + pt(E[0] + 6, E[1] - 0.5) + ' ' + pt(E[0] + 8.5, E[1] - 7) + ' ' + pt(end[0], end[1]), end]);
      reachR = (E[0] + 12) - e.boxRight;
    }
    const vb = [e.boxLeft, -e.asc - 6, e.boxRight - e.boxLeft, e.asc + e.desc + 12];
    const el = svg('svg', { class: 'nm', viewBox: vb.map(f).join(' '), 'aria-hidden': 'true',
      style: 'width:' + (vb[2] / NAME_PX).toFixed(3) + 'em;height:' + (vb[3] / NAME_PX).toFixed(3) + 'em' });
    const txt = svg('text', { x: 0, y: 0, 'font-family': family.replace(/["']/g, ''), 'font-weight': weight, 'font-size': NAME_PX,
      fill: 'currentColor', stroke: bold ? 'currentColor' : 'none', 'stroke-width': bold, 'stroke-linejoin': 'round' });
    txt.textContent = word;
    if (cutAt !== null) {
      /* Potong ujung goresan terakhir sepanjang garis tegak lurus arah goresan di titik J
         (hanya di bawah tinggi huruf kecil, jadi titik "i" & bagian atas huruf tetap utuh) */
      const id = 'nm-cut-' + (++uid);
      const x0 = vb[0] - 50, y0 = vb[1] - 50, x1 = vb[0] + vb[2] + TAIL + 100, y1 = vb[1] + vb[3] + 50;
      const top = -NAME_PX * 0.42;
      const onCut = y => cutAt.x - cutAt.dy * ((y - cutAt.y) / cutAt.dx);   /* x pada garis potong di tinggi y */
      el.append(svg('clipPath', { id: id },
        svg('path', { 'clip-rule': 'evenodd', d: 'M' + f(x0) + ' ' + f(y0) + 'H' + f(x1) + 'V' + f(y1) + 'H' + f(x0) + 'Z' +
          'M' + f(onCut(top)) + ' ' + f(top) + 'H' + f(x1) + 'V' + f(y1) + 'H' + f(onCut(y1)) + 'Z' })));
      txt.setAttribute('clip-path', 'url(#' + id + ')');
    }
    el.append(txt);
    parts.forEach(p => {
      if (p[0] === 'ribbon') el.append(svg('path', { d: p[1], fill: 'currentColor' }));
      else el.append(svg('path', { d: p[1], fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
        svg('circle', { cx: f(p[2][0]), cy: f(p[2][1]), r: 2, fill: 'currentColor' }));
    });
    return { el: el, reachLeft: reachL / NAME_PX, reachRight: reachR / NAME_PX };
  }
  window.UndanganSwash = { build: swashSVG };

  /* Ganti isi span nama dengan SVG; beri ruang di sisi garis agar tidak terpotong animasi "ditulis" */
  function swashName(span, side) {
    const word = span.textContent.trim().toLowerCase();
    if (!word) return;
    const out = swashSVG(word, side);
    span.textContent = '';
    span.append(h('span', { class: 'sr-only' }, word), out.el);
    const reach = side === 'left' ? out.reachLeft : out.reachRight;
    const room = 'calc(var(--pad) + ' + reach.toFixed(3) + 'em)';
    if (side === 'left') { span.style.paddingLeft = room; span.style.marginLeft = 'calc(' + room + ' * -1)'; }
    else { span.style.paddingRight = room; span.style.marginRight = 'calc(' + room + ' * -1)'; }
  }

  function swashNames() {
    const box = $('.big-caps');
    if (!box) return;
    const a = $('[data-name1]', box), b = $('[data-name2]', box);
    const st = nameStyle();
    const go = () => { swashName(a, 'left'); swashName(b, 'right'); box.classList.add('has-swash'); };
    if (document.fonts && document.fonts.load) document.fonts.load(st.weight + ' 100px ' + st.family, a.textContent + b.textContent).then(go, go);
    else go();
  }

  function renderBasics() {
    U.bindText();
    swashNames();
    const ringText = (['The Wedding of', U.names, 'Save the Date', shortDate()].filter(Boolean).join(' · ') + ' · ').toUpperCase();
    $('#coverRing').prepend(ringSvg(ringText));
    $('#heroArc').append(arcSvg('two hearts, one story', 'together, always'));
    $('#closingArc').append(arcSvg('you are part of our story'));
    twinkles($('#coverCard'), 8);
    twinkles($('#penutup'), 6);

    const photos = C.photos || {};
    const second = photos.hero2 || (C.gallery || [])[0];
    const a = polaroid(photos.hero, 'Main Photo', '', -4);
    const b = polaroid(second, 'Second Photo', '', 3.5);
    a.el.classList.add('reveal', 'reveal--left');
    b.el.classList.add('reveal', 'reveal--right');
    b.el.style.setProperty('--d', '.12s');
    $('#heroPair').append(a.el, b.el);
  }

  /* ------------------------------------------------------------------ */
  /* Potongan gambar garis yang dipakai beberapa ilustrasi                */
  /* (garis di dalam grup .draw memakai pathLength="1" agar tergambar)    */
  /* ------------------------------------------------------------------ */
  const f = n => String(Math.round(n * 10) / 10);
  const HEART = 'M0 4C-5 .5-6.5-2.5-4-5C-2.4-6.6 0-5.6 0-3.4C0-5.6 2.4-6.6 4-5C6.5-2.5 5 .5 0 4Z';
  const daisy = (x, y, r) => {
    let out = '';
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 - 90) * Math.PI / 180;
      out += '<circle class="fill-bg" pathLength="1" cx="' + f(x + Math.cos(a) * r) + '" cy="' + f(y + Math.sin(a) * r) + '" r="' + f(r * 0.85) + '"/>';
    }
    return out + '<circle class="dot" cx="' + x + '" cy="' + y + '" r="' + f(r * 0.5) + '"/>';
  };
  const stem = (delay, d, bloom) => '<g class="stem" style="animation-delay:-' + delay + 's"><path pathLength="1" d="' + d + '"/>' + bloom + '</g>';
  const flyer = (y, sc, dur, delay, flap) =>
    '<g class="fly" style="animation-duration:' + dur + 's;animation-delay:-' + delay + 's">' +
    '<g transform="translate(0 ' + y + ') scale(' + sc + ')"><path class="flap" style="animation-duration:' + flap + 's" d="M-9 1C-6-4-3-4 0 0C3-4 6-4 9 1"/></g></g>';
  const spark = (x, y, delay) => '<path class="spark" style="animation-delay:-' + delay + 's" d="M' + x + ' ' + (y - 5) + 'l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z"/>';

  /* ------------------------------------------------------------------ */
  /* Ilustrasi taman di bagian pembuka (gambar garis buatan sendiri):    */
  /* gapura bersulur, sepasang burung, burung terbang, lentera, meja     */
  /* dengan lilin & bunga, kupu-kupu. Garisnya tergambar saat muncul,    */
  /* lalu bagian-bagian kecilnya terus bergerak.                          */
  /* ------------------------------------------------------------------ */
  function gardenScene() {
    /* Titik di tepi luar gapura: tiang kiri (naik) → lengkung → tiang kanan (turun) */
    const R = 55, CX = 150, CY = 112, POST = 113, ARC = Math.PI * R;
    const archAt = s => {
      if (s < POST) return { x: 95, y: 225 - s, nx: -1, ny: 0, tx: 0, ty: -1 };
      if (s < POST + ARC) {
        const t = Math.PI - (s - POST) / R;
        return { x: CX + R * Math.cos(t), y: CY - R * Math.sin(t), nx: Math.cos(t), ny: -Math.sin(t), tx: Math.sin(t), ty: Math.cos(t) };
      }
      return { x: 205, y: CY + (s - POST - ARC), nx: 1, ny: 0, tx: 0, ty: 1 };
    };
    const wave = s => 2.6 * Math.sin(s / 9);
    const along = s => { const p = archAt(s), o = wave(s); return [p.x + p.nx * o, p.y + p.ny * o, p]; };

    /* Sulur & daun (sebagian daun terisi tinta) */
    const s0 = 28, s1 = POST * 2 + ARC - 64;
    const vine = [];
    for (let s = s0; s <= s1; s += 3) { const [x, y] = along(s); vine.push(f(x) + ' ' + f(y)); }
    let leaves = '';
    let k = 0;
    for (let s = s0 + 5; s < s1 - 3; s += 9) {
      const [x, y, p] = along(s);
      if (p.y < 70 && Math.abs(p.x - CX) < 30) continue; /* ruang untuk sepasang burung */
      k++;
      const inward = k % 3 === 0;
      const ang = Math.atan2(p.ty, p.tx) * 180 / Math.PI + (inward ? 50 : -55);
      const sc = inward ? 0.7 : 0.8 + (k * 7 % 5) / 10;
      leaves += '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(ang) + ') scale(' + sc + ')">' +
        '<path class="leaf' + (k % 2 ? ' leaf--ink' : '') + '" style="animation-delay:-' + f(k * 0.41 % 3.6) + 's" pathLength="1" d="M0 0C3-4.5 9-5 13 0C9 5 3 4.5 0 0Z"/></g>';
    }

    /* Bunga tulip */
    const tulip = (x, y) => '<path class="fill-bg" pathLength="1" transform="translate(' + x + ' ' + y + ')" d="M-4 0C-5-5-4-9-3-10L-1.5-7 0-11 1.5-7 3-10C4-9 5-5 4 0C2 2-2 2-4 0Z"/>';

    /* Burung bertengger (menghadap kanan, kaki di titik 0,0) */
    const bird =
      '<g class="lean">' +
      '<path class="fill-bg" pathLength="1" d="M-7-8L-19-2-18-9Z"/>' +
      '<path class="fill-bg" pathLength="1" d="M-11-9C-11-16-4-19 2-18C8-17 11-13 11-8C11-3 6 0 0 0C-6 0-11-4-11-9Z"/>' +
      '<path pathLength="1" d="M-7-12C-3-14.5 3-13.5 6-9.5C2-7-4-7.5-7-12Z"/>' +
      '<circle class="fill-bg" pathLength="1" cx="7" cy="-19" r="5.5"/>' +
      '<path pathLength="1" d="M12.3-20.6L16.6-18.7 12.3-16.9"/>' +
      '<path pathLength="1" d="M-2 0V3M3 0V3"/>' +
      '<circle class="dot" cx="8.7" cy="-20" r="1"/>' +
      '</g>';
    /* Kupu-kupu & daun gugur */
    const butterfly = (x, y, sc, cls) =>
      '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><g class="bfly ' + cls + '">' +
      '<path class="wings fill-bg" d="M0 0C-5-8-11-7-10-2C-9 1-4 1.5 0 0ZM0 0C5-8 11-7 10-2C9 1 4 1.5 0 0ZM0 0C-4 2-7 6-4 7.5C-2 8.5-.5 4 0 0ZM0 0C4 2 7 6 4 7.5C2 8.5 .5 4 0 0Z"/>' +
      '<path d="M0-3V4M0-3L-2.5-7.5M0-3L2.5-7.5"/></g></g>';
    const petal = (x, y, dur, delay) =>
      '<g transform="translate(' + x + ' ' + y + ')"><path class="petal" style="animation-duration:' + dur + 's;animation-delay:-' + delay + 's" d="M0 0C2-3 6.5-3 8.5 0C6.5 3 2 3 0 0Z"/></g>';

    return '<svg viewBox="0 0 300 246" aria-hidden="true" focusable="false">' +
      /* langit: bintang & burung terbang */
      '<g class="draw-late">' + spark(40, 62, 0) + spark(262, 74, 1.1) + spark(30, 132, 2) + spark(272, 138, .6) + '</g>' +
      '<g class="draw-late">' + flyer(13, .9, 15, 2, .5) + flyer(23, .7, 19, 9, .42) + flyer(33, .55, 23, 16, .36) + '</g>' +
      '<g class="draw">' +
        /* gapura */
        '<path pathLength="1" d="M95 233V112A55 55 0 0 1 205 112V233"/>' +
        '<path pathLength="1" d="M102 233V112A48 48 0 0 1 198 112V233"/>' +
        '<path pathLength="1" d="M95 145h7M95 180h7M95 214h7M198 145h7M198 180h7M198 214h7M91 233.5v-5h15v5M194 233.5v-5h15v5"/>' +
        '<path pathLength="1" d="M' + vine.join('L') + '"/>' + leaves +
        /* lentera berayun */
        '<g class="lantern">' +
          '<path pathLength="1" d="M150 64V80M146 80h8M144 83h12"/>' +
          '<path class="fill-bg" pathLength="1" d="M145 83C142 90 142 98 145 104H155C158 98 158 90 155 83Z"/>' +
          '<path pathLength="1" d="M148.5 84C147 90 147 97 148.5 103M151.5 84C153 90 153 97 151.5 103M146 104h8M150 104v4"/>' +
          '<path class="flame draw-late" d="M150 100c-2.4-1.7-2.2-4.8 0-7.8 2.2 3 2.4 6.1 0 7.8z"/>' +
        '</g>' +
        /* meja kecil: vas bunga, lilin, dua gelas */
        '<ellipse class="fill-bg" pathLength="1" cx="150" cy="190" rx="33" ry="5.5"/>' +
        '<path pathLength="1" d="M117 190v2.5C117 195.5 132 197.5 150 197.5S183 195.5 183 192.5V190"/>' +
        '<path pathLength="1" d="M150 197.5V233.5M147 203h6M150 223C147 228 141 231 137 231C134 231 133 228 135.5 227.5M150 223C153 228 159 231 163 231C166 231 167 228 164.5 227.5"/>' +
        stem(.4, 'M133 177C131 169 128 164 124 159', daisy(124, 157, 2.2)) +
        stem(1.3, 'M135 177C135.5 168 137 162 140 156', daisy(140, 154, 2.4)) +
        stem(2.1, 'M134 177C133 171 133 167 134 163', '<circle class="fill-bg" pathLength="1" cx="134" cy="161" r="2"/>') +
        '<path class="fill-bg" pathLength="1" d="M130 190C127.5 186 128 181 131 178.5V176H137V178.5C140 181 140.5 186 138 190Z"/>' +
        '<path pathLength="1" d="M159 190h12M162.5 188V173H167.5V188M165 173v-2.5"/>' +
        '<g class="draw-late"><circle class="glow" cx="165" cy="166" r="7.5"/><path class="flame" d="M165 170.5c-2.6-1.8-2.4-5.2 0-8.5 2.4 3.3 2.6 6.7 0 8.5z"/></g>' +
        '<path pathLength="1" d="M175 190h6M178 190v-6M174.5 178c0 4 1.5 6 3.5 6s3.5-2 3.5-6zM119 190h6M122 190v-6M118.5 178c0 4 1.5 6 3.5 6s3.5-2 3.5-6z"/>' +
        /* semak bunga kiri (aster) & kanan (tulip) */
        stem(0, 'M47 234C46 222 43 210 39 200M45.5 220c-5-.5-8.5-3.5-9.5-8 5 .3 8.5 3.3 9.5 8z', daisy(39, 196, 3.2)) +
        stem(1.1, 'M55 234C56 218 59 206 63 192M57 214c4.5-1 7.5-4.5 8-9-4.5 1-7.5 4.5-8 9z', daisy(63, 188, 3.6)) +
        stem(2.2, 'M64 234C67 226 72 219 79 214', daisy(81, 212, 2.8)) +
        stem(.7, 'M224 234C224 222 221 212 218 204', tulip(218, 203)) +
        stem(1.8, 'M236 234C237 220 239 210 241 198M237 222c-4-2-6-6-6-10 4 2 6 6 6 10z', tulip(241, 197)) +
        stem(2.6, 'M248 234C251 226 256 220 262 216', tulip(263, 215)) +
        /* tanah & rumput */
        '<path pathLength="1" d="M14 234.5C60 232 100 236 150 234S240 232 286 235"/>' +
        '<path pathLength="1" d="M28 234c0-5-2-8-4-10M31 234c0-6 1-10 3-12M88 234c0-4-1-7-3-9M91 234c0-5 1-8 3-10M118 234c0-4-1-6-3-8M182 234c0-4 1-6 3-8M210 234c0-5 2-8 4-10M266 234c0-4-1-7-3-9M269 234c0-5 2-8 4-10"/>' +
        /* sepasang burung di puncak gapura */
        '<g transform="translate(131 57.4)">' + bird + '</g>' +
        '<g transform="translate(169 57.4) scale(-1 1)">' + bird + '</g>' +
      '</g>' +
      '<g transform="translate(150 33)"><path class="heart" d="M0 4C-5 .5-6.5-2.5-4-5C-2.4-6.6 0-5.6 0-3.4C0-5.6 2.4-6.6 4-5C6.5-2.5 5 .5 0 4Z"/></g>' +
      '<g class="draw-late">' + butterfly(236, 205, .8, 'bfly--a') + butterfly(52, 186, .65, 'bfly--b') + '</g>' +
      /* daun gugur pelan dari sulur */
      '<g class="draw-late">' + petal(86, 118, 8, 0) + petal(128, 84, 9.5, 3.4) + petal(196, 98, 8.5, 6.1) + '</g>' +
      '</svg>';
  }

  /* ------------------------------------------------------------------ */
  /* Ilustrasi perjalanan menuju lokasi acara (gambar garis buatan sendiri): */
  /* desa di atas bukit, jalan berkelok yang melebar mendekati tamu, cemara,  */
  /* matahari, awan, bunga di tepi jalan. Mobil pengantin berangkat dari desa, */
  /* menyusuri jalan (makin besar saat mendekat), berhenti di depan, lalu      */
  /* pasangan melambai & hati beterbangan. Posisi mobil dihitung di JS.       */
  /* ------------------------------------------------------------------ */
  /* Garis tengah jalan (kurva Bézier kubik), dari desa (jauh) ke depan (dekat) */
  const ROAD = [
    [[162, 119], [156, 128], [138, 134], [136, 146]],
    [[136, 146], [134, 160], [184, 164], [184, 184]],
    [[184, 184], [184, 200], [160, 212], [152, 236]],
    [[152, 236], [148, 248], [146, 258], [144, 272]]
  ];
  const ROAD_STOP_Y = 238; /* mobil berhenti di sini (tepi bawah mobil) */

  function roadPath() {
    const bez = (s, t) => {
      const m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
      return [a * s[0][0] + b * s[1][0] + c * s[2][0] + d * s[3][0], a * s[0][1] + b * s[1][1] + c * s[2][1] + d * s[3][1]];
    };
    const pts = [];
    ROAD.forEach((s, i) => { for (let k = i ? 1 : 0; k <= 50; k++) pts.push(bez(s, k / 50)); });
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1];
    /* Titik & arah jalan pada posisi u (0 = desa, 1 = paling depan), dengan kecepatan rata */
    const at = u => {
      const L = Math.max(0, Math.min(1, u)) * total;
      let i = 1;
      while (i < len.length - 1 && len[i] < L) i++;
      const p0 = pts[i - 1], p1 = pts[i];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, (L - len[i - 1]) / d);
      return { x: p0[0] + dx * k, y: p0[1] + dy * k, tx: dx / d, ty: dy / d };
    };
    const half = u => 1.5 + 30 * Math.pow(u, 1.7); /* setengah lebar jalan (perspektif) */
    let stop = 0;
    for (let u = 0; u <= 1; u += 0.002) if (at(u).y <= ROAD_STOP_Y) stop = u;
    return { at, half, stop };
  }

  function roadScene(road) {
    /* Tepi jalan = garis tengah digeser ke kiri & kanan selebar jalan */
    const left = [], right = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90, p = road.at(u), w = road.half(u);
      left.push(f(p.x - p.ty * w) + ' ' + f(p.y + p.tx * w));
      right.push(f(p.x + p.ty * w) + ' ' + f(p.y - p.tx * w));
    }
    const stopAt = road.at(road.stop);
    const cypress = (x, y, s, delay) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path class="cypress ink" style="animation-delay:-' + delay + 's" pathLength="1" d="M0 0C-3.6-5-4.2-15-1.8-25C-1.2-28.5 1.2-28.5 1.8-25C4.2-15 3.6-5 0 0Z"/></g>';
    const cloud = (x, y, s, dur) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path class="cloud fill-bg" style="animation-duration:' + dur + 's" d="M-26 2C-29-2-23-5-17-3C-13-8-3-8 1-4C7-8 17-7 20-2C26-3 30 1 25 4C11 6-13 6-26 2Z"/></g>';
    let rays = '';
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      rays += 'M' + f(214 + Math.cos(a) * 9.5) + ' ' + f(40 + Math.sin(a) * 9.5) + 'L' + f(214 + Math.cos(a) * 13.5) + ' ' + f(40 + Math.sin(a) * 13.5);
    }
    const pop = (dx, delay) => '<path class="pop" style="--dx:' + dx + 'px;animation-delay:' + delay + 's" d="' + HEART + '"/>';

    /* Mobil kecil tampak depan (titik 0,0 = tengah bawah), pasangan di balik kaca */
    const car =
      '<g class="road-car" style="opacity:0" transform="translate(162 119) scale(.06)">' +
        '<ellipse class="dot" opacity=".16" cx="0" cy="0" rx="25" ry="3.6"/>' +
        '<path class="dot" d="M-21-7h7v8a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2zM14-7h7v8a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2z"/>' +
        '<g class="wave-arm"><path d="M-15.5-23.5C-19.5-25.5-22-28.5-22.5-32"/><circle class="fill-bg" cx="-22.7" cy="-34.4" r="2.3"/></g>' +
        '<path class="fill-bg" d="M-16-21C-15-31-10-35 0-35C10-35 15-31 16-21Z"/>' +
        '<path class="fill-bg" d="M-12.5-22C-12-29-8-32 0-32C8-32 12-29 12.5-22Z"/>' +
        '<path d="M-9.5-22C-9.5-24.5-1-24.5-1-22M1-22C1-24.5 9.5-24.5 9.5-22"/>' +
        '<path class="dot" d="M-8.6-22.5C-9.6-28-7.6-31.3-5-31.3C-2.4-31.3-.6-28-1.6-22.5Z"/>' +
        '<circle class="fill-bg" cx="-5" cy="-27.4" r="2.5"/>' +
        '<circle class="fill-bg" cx="5" cy="-27.4" r="2.6"/>' +
        '<path class="dot" d="M2.3-28C2.4-31 7.6-31 7.7-28C6.4-29.2 3.6-29.2 2.3-28Z"/>' +
        '<path class="fill-bg" d="M-22-6C-23-14-21-19-17-21H17C21-19 23-14 22-6C22-3 20-2 17-2H-17C-20-2-22-3-22-6Z"/>' +
        '<path d="M-14-20.5C-8-17.5 8-17.5 14-20.5M-9-14.5C-5-12.5 5-12.5 9-14.5M-20-5H20M-4-8.5h8M-17-19.5l-3.5-1.5M17-19.5l3.5-1.5"/>' +
        '<circle class="fill-bg" cx="-14" cy="-11.5" r="3.4"/><circle class="fill-bg" cx="14" cy="-11.5" r="3.4"/>' +
        '<circle class="dot" cx="-14" cy="-11.5" r="1.2"/><circle class="dot" cx="14" cy="-11.5" r="1.2"/>' +
        '<path class="dot" transform="translate(0 -17.4) scale(.36)" d="' + HEART + '"/>' +
      '</g>';

    return '<svg viewBox="0 22 320 240" aria-hidden="true" focusable="false">' +
      '<g class="draw-late">' +
        '<path class="rays" d="' + rays + '"/>' +
        cloud(96, 72, 1, 13) + cloud(250, 62, .8, 16) + cloud(282, 98, .62, 11) +
        flyer(40, .7, 17, 3, .45) + flyer(52, .55, 22, 12, .38) +
      '</g>' +
      '<g class="draw">' +
        '<circle class="fill-bg" pathLength="1" cx="214" cy="40" r="6"/>' +
        /* bukit */
        '<path pathLength="1" d="M18 140C44 130 70 126 92 130M220 112C244 104 272 102 304 108"/>' +
        '<path pathLength="1" d="M10 168C46 160 76 146 104 128C124 116 146 110 166 112C190 114 212 126 236 138C258 148 284 154 312 156"/>' +
        /* cemara */
        cypress(42, 166, 1.1, 0) + cypress(53, 163, .85, 1.2) + cypress(88, 138, .8, 2.1) + cypress(98, 133, .65, .5) +
        cypress(108, 127, .55, 1.7) + cypress(127, 113, .6, 2.6) + cypress(212, 125, .7, .9) + cypress(226, 134, 1, 1.9) +
        cypress(240, 140, .8, .3) + cypress(268, 150, 1.2, 1.4) + cypress(281, 152, .95, 2.3) + cypress(296, 154, 1.1, .8) +
        /* desa: menara & rumah-rumah */
        '<path class="fill-bg" pathLength="1" d="M134 110V70H146V110Z"/>' +
        '<path class="fill-bg" pathLength="1" d="M132.5 70L140 52L147.5 70Z"/>' +
        '<path class="ink" pathLength="1" d="M138.5 77h3v6h-3zM138 96a2 2 0 0 1 4 0v5h-4z"/>' +
        '<path class="fill-bg" pathLength="1" d="M114 118V104H132V118ZM132 104L138 101V115L132 118Z"/>' +
        '<path class="fill-bg" pathLength="1" d="M112 104L118 98H134L138 101L132 104Z"/>' +
        '<path class="fill-bg" pathLength="1" d="M146 116V96H172V116ZM172 96L182 91V111L172 116Z"/>' +
        '<path class="fill-bg" pathLength="1" d="M143 96L151 88H180L182 91L172 96Z"/>' +
        '<path class="fill-bg" pathLength="1" d="M180 122V106H198V122ZM198 106L205 102V118L198 122Z"/>' +
        '<path class="fill-bg" pathLength="1" d="M177 106L183 99H202L205 102L198 106Z"/>' +
        '<path class="ink" pathLength="1" d="M119 108h3v4h-3zM125 108h3v4h-3zM151 100h3.5v4.5H151zM163 100h3.5v4.5H163zM185 110h3v4h-3zM192 110h3v4h-3z"/>' +
        '<path pathLength="1" d="M157 116v-6.5h5V116"/>' +
        /* jalan berkelok */
        '<path class="fill-bg" stroke="none" d="M' + left.join('L') + 'L' + right.slice().reverse().join('L') + 'Z"/>' +
        '<path pathLength="1" d="M' + left.join('L') + '"/>' +
        '<path pathLength="1" d="M' + right.join('L') + '"/>' +
      '</g>' +
      car +
      '<g transform="translate(' + f(stopAt.x) + ' ' + (ROAD_STOP_Y - 44) + ')">' + pop(-12, 0) + pop(0, .15) + pop(12, .3) + '</g>' +
      /* bunga di tepi jalan (di depan mobil) */
      '<g class="draw">' +
        stem(0, 'M84 262C84 250 82 240 84 230M84 248c-5 0-8-3-9-7 5 0 8 3 9 7z', daisy(84, 227, 3.2)) +
        stem(1, 'M74 262C73 254 70 246 66 240', daisy(65, 237, 2.8)) +
        stem(1.8, 'M94 262C95 252 98 244 102 238', daisy(103, 235, 2.6)) +
        stem(.3, 'M206 262C206 250 208 240 206 230M206 248c5 0 8-3 9-7-5 0-8 3-9 7z', daisy(206, 227, 3.2)) +
        stem(1.4, 'M218 262C219 254 222 246 227 241', daisy(228, 238, 2.8)) +
        stem(2.2, 'M196 262C195 254 192 248 188 244', daisy(187, 241, 2.5)) +
        '<path pathLength="1" d="M48 262c0-6-2-9-4-11M52 262c0-7 1-11 3-13M232 262c0-5-1-8-3-10M236 262c0-6 2-9 4-11"/>' +
      '</g>' +
      '</svg>';
  }

  /* Gerak mobil: 0–7 dtk menyusuri jalan (melambat sampai berhenti), 7–10 dtk berhenti
     (pasangan melambai, hati beterbangan), lalu memudar dan mulai lagi dari desa.
     Hanya berjalan selama ilustrasi terlihat di layar. */
  function animateRoad(wrap, road) {
    const car = wrap.querySelector('.road-car');
    if (!car) return;
    const wStop = road.half(road.stop);
    const place = (u, squash, lift) => {
      const p = road.at(u);
      const s = road.half(u) / wStop;
      const rot = Math.max(-12, Math.min(12, -Math.asin(p.tx) * 57.3 * 0.35));
      car.setAttribute('transform', 'translate(' + f(p.x) + ' ' + f(p.y - lift * s) + ') rotate(' + f(rot) + ') scale(' +
        (s * (1 + squash)).toFixed(3) + ' ' + (s * (1 - squash)).toFixed(3) + ')');
    };
    if (U.reduceMotion) { place(road.stop, 0, 0); car.style.opacity = 1; return; }
    const DRIVE = 7000, PERIOD = 11000, FADE = 10200;
    let elapsed = 0, last = 0, raf = 0, arrived = false;
    const frame = now => {
      elapsed += last ? Math.min(now - last, 64) : 0;
      last = now;
      const t = elapsed % PERIOD;
      let u = road.stop, squash = 0, lift = 0;
      if (t < DRIVE) {
        u = road.stop * (1 - Math.pow(1 - t / DRIVE, 1.7));
        lift = Math.abs(Math.sin(t / 110)) * 0.9;
      } else if (t - DRIVE < 450) {
        squash = 0.06 * Math.sin(Math.PI * (t - DRIVE) / 450);
      }
      place(u, squash, lift);
      car.style.opacity = t < 400 ? t / 400 : t > FADE ? Math.max(0, 1 - (t - FADE) / 700) : 1;
      if ((t >= DRIVE) !== arrived) { arrived = !arrived; wrap.classList.toggle('is-arrived', arrived); }
      raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }).observe(wrap);
  }

  function roadBox() {
    const road = roadPath();
    const el = sceneBox('scene scene--road reveal reveal--zoom', roadScene(road));
    setTimeout(() => animateRoad(el, road)); /* setelah wadah masuk ke halaman */
    return el;
  }

  /* ------------------------------------------------------------------ */
  /* Ilustrasi penutup (gambar garis buatan sendiri): pasangan pengantin  */
  /* naik motor di malam hari — bulan & bintang, kerudung berkibar,       */
  /* kaleng terseret, asap knalpot berbentuk hati, buket melayang.        */
  /* Motor datang dari kiri saat bagian ini muncul, lalu melaju di tempat. */
  /* ------------------------------------------------------------------ */
  function rideScene() {
    const C_CREAM = '#F1EDE1'; /* garis krem di atas tinta (pipa knalpot, lengan gaun) */
    const puff = delay => '<path class="ride-puff" style="animation-delay:-' + delay + 's" d="' + HEART + '"/>';
    const wheel = (x, y) => '<g transform="translate(' + x + ' ' + y + ')"><g class="ride-wheel">' +
      '<circle class="fill-bg" r="21" stroke-width="4"/><circle r="15.5" stroke-width="1"/>' +
      '<path stroke-width="1" d="M-15.5 0H15.5M0-15.5V15.5M-11 -11L11 11M-11 11L11-11"/><circle class="dot" r="3.5"/></g></g>';
    const can = (x, y, r, delay) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')">' +
      '<path class="ride-can fill-bg" style="animation-delay:-' + delay + 's" d="M-4-3.5h8v7h-8zM-4-1.5h8"/></g>';

    return '<svg viewBox="0 0 320 190" aria-hidden="true" focusable="false">' +
      /* langit malam */
      '<g class="draw">' +
        '<path class="fill-bg" pathLength="1" d="M276 8A24 24 0 1 0 299 45A20 20 0 1 1 276 8Z"/>' +
      '</g>' +
      '<g class="draw-late">' + spark(128, 24, 0) + spark(214, 18, 1.1) + spark(236, 58, .5) + spark(96, 46, 1.7) + spark(168, 40, 2.3) +
        '<circle class="dot" cx="150" cy="58" r="1.2"/><circle class="dot" cx="196" cy="30" r="1.2"/><circle class="dot" cx="306" cy="76" r="1.2"/></g>' +
      /* buket melayang dengan jejak titik-titik */
      '<g class="draw-late"><path class="ride-trail" d="M176 96C150 84 132 100 114 92C104 86 108 76 116 78C122 80 118 90 108 90C96 90 80 74 64 66"/>' +
        '<g transform="translate(54 58)"><g class="ride-bouquet">' +
          '<path fill="#C9D8B6" d="M-9 3C-14-1-14-6-10-8C-7-5-7-1-9 3ZM19 3C24-1 24-6 20-8C17-5 17-1 19 3Z"/>' +
          daisy(0, -1, 3.4) + daisy(10, -2, 3.4) + daisy(5, -9.5, 3.6) +
          '<path class="fill-bg" d="M-3 4.5L5 16L13 4.5Z"/>' +
          '<path fill="#A12C3E" d="M5 9C1 5-3 8 0 11C2 12.5 4 10.5 5 9ZM5 9C9 5 13 8 10 11C8 12.5 6 10.5 5 9Z"/>' +
        '</g></g></g>' +
      /* jalan: garis tanah & garis putus-putus yang bergerak */
      '<g class="draw"><path pathLength="1" d="M8 176C80 175 240 177 312 176"/></g>' +
      '<path class="ride-road" d="M0 184H320"/>' +
      /* pasangan & motor: datang dari kiri, lalu berguncang pelan */
      '<g class="ride-in"><g class="ride-bob">' +
        /* garis kecepatan */
        '<path class="ride-speed" d="M96 104H72M102 118H66M92 132H74"/>' +
        /* kaleng terseret */
        '<path stroke-width="1.2" d="M118 150C100 160 84 166 64 167M118 152C104 166 92 172 80 175M118 151C110 160 104 166 96 166"/>' +
        can(62, 167, -14, 0) + can(78, 175, 10, .15) + can(95, 165, -6, .3) +
        /* asap knalpot berbentuk hati */
        '<g transform="translate(110 156)">' + puff(0) + puff(.5) + puff(1) + '</g>' +
        /* kerudung berkibar (di belakang pengantin wanita) */
        '<path class="ride-veil fill-bg" d="M181 64C160 58 132 60 104 66C94 68 84 66 74 62C82 74 98 80 116 80C138 80 160 76 179 74Z"/>' +
        '<path class="ride-veil" stroke-width="1" d="M150 66C140 70 126 72 112 72M160 72C146 76 132 78 120 78"/>' +
        /* roda belakang & badan motor */
        wheel(140, 154) +
        '<path d="M116 146C118 130 132 122 148 124C160 125 168 132 170 140"/>' +
        '<path stroke-width="5" d="M182 157C164 161 142 162 118 159"/><path stroke="' + C_CREAM + '" stroke-width="2.4" d="M181 157C164 160 142 161 119 158"/>' +
        '<path d="M160 128L140 154M186 132L176 146"/>' +
        '<path class="dot" d="M176 147L186 131H214L223 147Z"/><path stroke="' + C_CREAM + '" stroke-width="1.4" d="M190 137H210M188 142H214"/>' +
        '<path class="dot" d="M146 127C152 121 170 120 183 124V130H148Z"/>' +
        '<path class="fill-bg" d="M181 123C185 113 210 111 222 117L224 127H183Z"/><path stroke-width="1.2" d="M190 117C198 115 208 115 214 117"/>' +
        /* gaun pengantin wanita menjuntai ke belakang */
        '<path class="fill-bg" d="M177 101C183 111 187 121 189 128C176 134 160 136 143 132C129 140 113 146 97 144C111 136 124 128 134 117C146 107 160 103 177 101Z"/>' +
        '<path stroke-width="1" d="M170 112C160 118 150 124 140 128M178 118C166 124 152 130 136 136"/>' +
        /* roda depan, sepatbor, garpu, lampu & sorotnya */
        wheel(244, 154) +
        '<path d="M226 142C228 132 238 127 248 128C258 129 264 136 266 144"/>' +
        '<path stroke-width="3.2" d="M233 106L244 154"/>' +
        '<path d="M224 98C229 95 234 97 236 101L243 96"/>' +
        '<path class="ride-beam" d="M248 108L298 92M249 116L302 122M248 112L304 107"/>' +
        '<circle class="fill-bg" cx="241" cy="112" r="6"/><circle class="dot" cx="241" cy="112" r="2.2"/>' +
        /* pengantin pria (mengemudi) */
        '<path stroke-width="8" d="M194 124L219 128L221 148"/><path stroke-width="4" d="M216 151H229"/>' +
        '<path class="dot" d="M189 125C187 108 193 92 205 86L214 88C217 101 213 113 204 127Z"/>' +
        '<path fill="' + C_CREAM + '" stroke="none" d="M205.5 86.5L211 87.5L208 95Z"/><path class="dot" d="M205 89l-3-2v4zM208 89l3-2v4z"/>' +
        '<path stroke-width="6" d="M208 93C215 100 221 102 228 100"/><circle class="fill-bg" cx="229.5" cy="99.5" r="2.6"/>' +
        '<circle class="fill-bg" cx="214" cy="76" r="9"/>' +
        '<path class="dot" d="M205 75C204 64 222 61 224 72C219 68.5 211 69 205 75Z"/>' +
        '<circle class="dot" cx="219" cy="77" r="1.1"/><path stroke-width="1.2" d="M216 81.5C218 82.5 220 82.3 221.5 81"/>' +
        /* pengantin wanita: badan, tangan memeluk, kepala */
        '<path class="fill-bg" d="M172 104C170 92 174 84 182 80L190 82C193 92 189 100 183 107Z"/>' +
        '<path stroke-width="6.5" d="M184 91C192 97 198 99 205 98"/><path stroke="' + C_CREAM + '" stroke-width="3.8" d="M184.5 91.2C192 97 198 98.8 204.5 98"/>' +
        '<circle class="fill-bg" cx="186" cy="70" r="8.5"/>' +
        '<path class="dot" d="M177.5 71C175 60 191 55.5 195 66C190 63.5 184 63.5 177.5 71Z"/><circle class="dot" cx="179" cy="64" r="4.2"/>' +
        '<circle class="dot" cx="191" cy="70.5" r="1.1"/><path stroke-width="1.2" d="M188 75.5C190 76.5 192 76.3 193.5 75"/>' +
        '<circle fill="' + '#F6C6CC' + '" stroke="none" cx="189" cy="73.5" r="1.8"/>' +
      '</g></g>' +
      '</svg>';
  }

  function renderOpening() {
    const o = C.opening || {};
    if (!o.greeting && !o.quote) { U.removeSection('pembuka'); return; }
    const garden = $('#scene');
    if (garden) garden.innerHTML = gardenScene();
    $('#greeting').textContent = o.greeting || '';
    $('#greeting').hidden = !o.greeting;
    if (o.quote) {
      $('#quoteText').textContent = o.quote;
      $('#quoteSource').textContent = o.quoteSource || '';
    } else {
      $('#quote').hidden = true;
    }
  }

  /* Mempelai pertama: foto → nama. Mempelai kedua dibalik: nama → foto. */
  function person(p, reversed) {
    const handle = (p.instagram || '').replace(/^@/, '').trim();
    const img = h('img', { alt: p.fullName, loading: 'lazy', decoding: 'async' });
    setPhoto(img, p.photo, U.roleLabel(p));
    /* Gelar setelah koma (mis. ", S.T.") ditulis terpisah: huruf sambung sulit dibaca untuk singkatan */
    const parts = String(p.fullName || '').split(',');
    const degree = parts.slice(1).join(',').trim();

    const oval = h('div', { class: 'oval reveal reveal--zoom', 'data-swing': true, 'data-develop': true }, ovalFrame(), img);
    const text = [
      h('h3', { class: 'person__name reveal' }, parts[0].trim()),
      degree ? h('p', { class: 'person__degree reveal' }, degree) : null,
      h('span', { class: 'dots reveal', 'aria-hidden': 'true' }),
      h('p', { class: 'person__parents reveal' }, p.parents),
      handle ? h('a', {
        class: 'link-ink reveal',
        href: 'https://instagram.com/' + encodeURIComponent(handle),
        target: '_blank',
        rel: 'noopener'
      }, icon('instagram'), '@' + handle) : null
    ];
    return h('article', { class: 'person' + (reversed ? ' person--reversed' : '') },
      reversed ? [text, oval] : [oval, text]);
  }

  function renderCouple() {
    const intro = (C.opening || {}).text;
    if (intro) $('#coupleIntro').textContent = intro;
    else $('#coupleIntro').remove();
    $('#coupleList').append(
      person(U.people[0], false),
      doodle('doodle-heart', 'doodle doodle--heart draw reveal reveal--zoom'),
      person(U.people[1], true)
    );
  }

  /* Tiap tempat acara = satu kartu: nama acara, tanggal, jam (label hitam), lalu nama tempat,
     alamat, peta & tombol lokasi. Acara yang tempatnya sama digabung dalam satu kartu. */
  function renderEvents() {
    if (!U.mainEvent) return;
    const groups = [];
    U.events.forEach(ev => {
      const key = ((ev.venue || '') + '|' + (ev.address || '')).toLowerCase();
      let group = groups.find(g => g.key === key);
      if (!group) { group = { key: key, events: [] }; groups.push(group); }
      group.events.push(ev);
    });

    groups.forEach((g, gi) => {
      const first = g.events[0];
      const mapEvent = g.events.find(ev => ev.showMap);
      $('#eventList').append(h('div', { class: 'venue-block' },
        h('div', { class: 'event-cols reveal' }, g.events.map(ev => h('div', { class: 'event-col' },
          h('h3', { class: 'event-col__title' }, ev.title),
          h('p', { class: 'event-col__date' }, icon('calendar'), U.longDate(ev.start)),
          h('p', { class: 'event-col__time' }, icon('clock'), U.timeRange(ev))
        ))),
        gi === 0 ? roadBox() : null,
        h('div', { class: 'venue-head reveal' },
          h('span', { class: 'venue-head__pin', 'aria-hidden': 'true' }, icon('pin')),
          h('p', { class: 'venue' }, first.venue)
        ),
        h('p', { class: 'address reveal' }, first.address),
        mapEvent ? h('iframe', {
          class: 'event-map reveal',
          title: 'Map of ' + first.venue,
          loading: 'lazy',
          referrerpolicy: 'no-referrer-when-downgrade',
          src: U.mapEmbedUrl(first)
        }) : null,
        h('a', { class: 'btn-ink reveal reveal--zoom', href: U.mapsLink(mapEvent || first), target: '_blank', rel: 'noopener' }, icon('pin'), 'View Location')
      ));
    });
  }

  function initCountdown() {
    const out = {};
    ['d', 'h', 'm', 's'].forEach(u => { out[u] = $('[data-unit="' + u + '"]'); });
    const running = U.countdown(
      t => {
        out.d.textContent = t.d;
        out.h.textContent = U.pad2(t.h);
        out.m.textContent = U.pad2(t.m);
        out.s.textContent = U.pad2(t.s);
      },
      () => {
        $('#countdown').hidden = true;
        $('#countdownDone').hidden = false;
      }
    );
    if (!running) { $('#countdown').remove(); $('#calendarWrap').remove(); return; }
    $('#calendarBtn').href = U.calendarUrl();
  }

  function renderDressCode() {
    const dc = C.dressCode;
    if (!dc || !dc.colors || !dc.colors.length) { U.removeSection('dresscode'); return; }
    if (dc.note) $('#dressNote').textContent = dc.note;
    else $('#dressNote').remove();
    const list = $('#swatches');
    list.setAttribute('aria-hidden', 'true'); /* nama warna dibacakan dari teks di bawahnya */
    dc.colors.forEach(c => list.append(h('li', { style: '--c:' + c.hex, title: c.name })));
    const labels = dc.colors.map(c => c.name);
    $('#dressNames').textContent = (labels.length > 1
      ? labels.slice(0, -1).join(', ') + ' & ' + labels[labels.length - 1]
      : labels[0]) + '.';
  }

  /* ---------- Kisah ---------- */

  /* Paragraf dipecah per kata agar bisa muncul bergantian.
     Teks utuh tetap tersedia untuk pembaca layar. */
  function wordsBlock(cls, text) {
    const wrap = h('span', { class: 'words', 'aria-hidden': 'true' });
    let i = 0;
    /* \n di teks = pindah baris; kata tetap muncul bergantian tanpa terputus */
    String(text || '').split('\n').forEach(line => {
      const row = h('span', { class: 'line' });
      line.split(/\s+/).filter(Boolean).forEach((w, k) => {
        if (k) row.append(' ');
        row.append(h('span', { class: 'w', style: '--i:' + i++ }, w));
      });
      wrap.append(row);
    });
    return h('p', { class: cls }, h('span', { class: 'sr-only' }, String(text || '').replace(/\n/g, ' ')), wrap);
  }

  /* Garis bawah bergelombang yang tergambar sendiri */
  const squiggle = () => svg('svg', { class: 'chapter__squiggle draw', viewBox: '0 0 120 12', 'aria-hidden': 'true' },
    svg('path', { d: 'M2 7C14 2 22 11 36 6S60 2 74 7 100 11 118 4', pathLength: '1', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));

  /* Pemisah antarbab: benang titik-titik + bintang & bulan yang meletup */
  function separator() {
    const el = h('p', { class: 'chapter-sep reveal', 'aria-hidden': 'true' });
    Array.from('⋆˚✧ ☾ ✧˚⋆').forEach((c, i) => {
      el.append(c === ' ' ? ' ' : h('span', { class: 'sep__c' + (c === '☾' ? ' sep__moon' : ''), style: '--i:' + i }, c));
    });
    return el;
  }

  /* Kisah: rata kanan & kiri bergantian, masuk dari arah yang berlawanan */
  function renderStory() {
    if (!C.story || !C.story.length) { U.removeSection('kisah'); return; }
    const box = $('#timeline');
    let prevYear = null;
    C.story.forEach((s, i) => {
      const side = i % 2 === 0 ? 'right' : 'left';
      const from = side === 'right' ? 'left' : 'right';
      if (i > 0) box.append(separator());

      /* Tahun 4 digit dihitung naik dari tahun bab sebelumnya (bab pertama: mundur 6 tahun) */
      const year = String(s.year || '');
      const yearNum = /^\d{4}$/.test(year) ? Number(year) : null;
      const start = yearNum ? (prevYear && prevYear < yearNum ? prevYear : yearNum - 6) : null;
      if (yearNum) prevYear = yearNum;

      box.append(h('article', { class: 'chapter chapter--' + side + ' reveal reveal--' + from, 'data-chapter': true },
        year && h('p', { class: 'chapter__year' },
          h('span', { class: 'sr-only' }, year),
          h('span', { 'aria-hidden': 'true', 'data-year': yearNum, 'data-from': start }, year)
        ),
        h('h3', { class: 'chapter__title' }, h('span', { class: 'chapter__ink' }, s.title)),
        squiggle(),
        wordsBlock('chapter__text', s.text)
      ));
    });
  }

  /* Judul bagian: huruf dibungkus satu per satu agar bisa naik bergantian */
  function splitTitles() {
    $$('.main .title').forEach(title => {
      let i = 0;
      const textNodes = Array.from(title.childNodes).filter(n => n.nodeType === 3);
      title.setAttribute('aria-label', textNodes.map(n => n.textContent).join('').replace(/\s+/g, ' ').trim());
      textNodes.forEach(node => {
        const frag = document.createDocumentFragment();
        Array.from(node.textContent).forEach(ch => {
          frag.append(/\s/.test(ch) ? document.createTextNode(ch) : h('span', { class: 'ch', style: '--i:' + (i++) }, ch));
        });
        node.replaceWith(frag);
      });
    });
  }

  /* Galeri:
     1) polaroid besar → 2) dua instax berselotip bening + tulisan bertangga →
     3) strip foto berselotip kertas + kutipan + lingkaran nama mengintip dari tepi →
     4) foto lebar tanpa bingkai → 5) sisanya polaroid kecil */
  function renderGallery() {
    const list = C.gallery || [];
    if (!list.length) { U.removeSection('galeri'); return; }
    const box = $('#gallery');
    const images = [];
    let lightbox = null;
    let next = 0;
    const remaining = () => list.length - next;

    const zoom = (i, cls, child, extra) => h('button', Object.assign({
      type: 'button',
      class: cls,
      'aria-label': 'View photo ' + (i + 1),
      onclick: () => lightbox.open(i)
    }, extra || {}), child);
    const photo = i => {
      const img = h('img', { alt: 'Photo ' + (i + 1), loading: 'lazy', decoding: 'async' });
      setPhoto(img, list[i], 'Gallery ' + (i + 1));
      images[i] = img;
      return img;
    };
    const framed = (i, rot, cls) => {
      const p = polaroid(list[i], 'Gallery ' + (i + 1), '', rot);
      images[i] = p.img;
      return zoom(i, 'gallery__btn ' + (cls || ''), p.el);
    };
    /* Instax: bingkai putih dengan sisi bawah lebar, ditempel selotip plastik bening */
    const instax = (i, kind, rot) => h('figure', {
      class: 'instax instax--' + kind,
      style: '--r:' + rot + 'deg',
      'data-swing': true,
      'data-develop': true
    }, h('span', { class: 'tape tape--clear', 'aria-hidden': 'true' }), photo(i));

    /* 1. Polaroid besar */
    box.append(h('div', { class: 'g-feature reveal reveal--zoom' }, framed(0, 0)));
    next = 1;

    /* 2. Dua instax + tulisan bertangga */
    if (remaining() >= 2) {
      const a = next;
      const b = next + 1;
      box.append(h('div', { class: 'g-instax' },
        h('p', { class: 'g-word g-word--we reveal reveal--right' }, 'We are'),
        h('p', { class: 'g-word g-word--married reveal reveal--right', style: '--d:.15s' }, 'Getting', h('br'), 'married'),
        zoom(a, 'g-instax__photo g-instax__photo--a reveal reveal--left', instax(a, 'square', -1.5)),
        zoom(b, 'g-instax__photo g-instax__photo--b reveal reveal--right', instax(b, 'mini', 2)),
        h('p', { class: 'g-word g-word--n1 reveal reveal--left' }, U.people[0].nickname),
        h('p', { class: 'g-word g-word--amp reveal reveal--left', style: '--d:.12s' }, '&'),
        h('p', { class: 'g-word g-word--n2 reveal reveal--left', style: '--d:.24s' }, U.people[1].nickname),
        h('p', { class: 'g-word g-word--date reveal reveal--left', style: '--d:.36s' }, shortDate(), h('br'), 'Save the date')
      ));
      next += 2;
    }

    /* 3. Strip foto + kutipan + lingkaran nama */
    if (remaining() >= 2) {
      const a = next;
      const b = next + 1;
      const quote = String(C.galleryQuote || '').trim();
      const ring = h('div', { class: 'ring ring--peek', 'aria-hidden': 'true' });
      /* Nama diulang secukupnya (~70 huruf) agar melingkar rapat, tidak renggang */
      const unit = (U.names + ' · ').toUpperCase();
      ring.append(ringSvg(unit.repeat(Math.max(2, Math.round(70 / unit.length)))));
      box.append(h('div', { class: 'g-strip' + (quote ? '' : ' g-strip--solo') },
        ring,
        quote ? h('p', { class: 'g-strip__quote reveal reveal--left' }, quote) : null,
        h('div', { class: 'g-strip__wrap reveal reveal--right' },
          h('figure', { class: 'strip', style: '--r:2deg', 'data-swing': true, 'data-develop': true },
            h('span', { class: 'tape tape--washi', 'aria-hidden': 'true' }),
            zoom(a, 'strip__photo', photo(a)),
            zoom(b, 'strip__photo', photo(b))
          )
        )
      ));
      next += 2;
    }

    /* 4. Foto lebar tanpa bingkai */
    if (remaining() >= 1) {
      const i = next;
      box.append(zoom(i, 'g-wide reveal reveal--zoom', photo(i), { 'data-develop': true }));
      next += 1;
    }

    /* 5. Sisanya: polaroid kecil berpasangan */
    if (remaining() >= 1) {
      const grid = h('div', { class: 'g-grid' });
      for (let i = next; i < list.length; i++) {
        grid.append(framed(i, i % 2 ? 2.5 : -2.5, 'reveal ' + (i % 2 ? 'reveal--right' : 'reveal--left')));
      }
      box.append(grid);
    }

    /* 6. Tumpukan foto stop-motion (penutup galeri) */
    renderStack(box);
    lightbox = U.initLightbox(images);
  }

  /* ---------- Tumpukan foto stop-motion ----------
     Foto "dijatuhkan" satu per satu ke atas meja, bergetar halus seperti
     animasi stop-motion, lalu terus bergoyang selama terlihat di layar. */

  /* Posisi tiap foto (persen panggung), kemiringan, dan bentuk bingkai */
  const STACK_LAYOUT = [
    { x: 3, y: 2, w: 50, r: -3, kind: 'land' },
    { x: 46, y: 0, w: 50, r: 5, kind: 'land' },
    { x: 13, y: 30, w: 40, r: -2, kind: 'square' },
    { x: 5, y: 56, w: 54, r: -4, kind: 'land' },
    { x: 52, y: 40, w: 36, r: 5, kind: 'port' }
  ];
  let stack = null;

  function renderStack(box) {
    const own = Array.isArray(C.photoStack) && C.photoStack.length ? C.photoStack : null;
    const sources = (own || C.gallery || []).slice(0, STACK_LAYOUT.length);
    if (sources.length < 2) return;

    const photos = sources.map((src, i) => {
      const p = STACK_LAYOUT[i];
      const img = h('img', { alt: '', loading: 'lazy', decoding: 'async' });
      setPhoto(img, src, 'Gallery ' + (i + 1));
      return h('figure', {
        class: 'stack-photo stack-photo--' + p.kind,
        style: '--x:' + p.x + ';--y:' + p.y + ';--w:' + p.w + ';--r:' + p.r + 'deg'
      }, img);
    });

    const stage = h('div', { class: 'g-stack', 'aria-hidden': 'true' }, photos);
    box.append(h('div', { class: 'g-stack-wrap reveal reveal--zoom' }, stage));
    stack = { stage: stage, photos: photos };
  }

  function initStack() {
    if (!stack) return;
    const { stage, photos } = stack;
    if (U.reduceMotion || !('IntersectionObserver' in window)) {
      photos.forEach(p => p.classList.add('is-on'));
      return;
    }
    const TICK = 120;   /* ±8 gambar per detik — terasa seperti stop-motion */
    const STEP = 550;   /* jeda antarfoto */
    const wobble = amount => ((Math.random() * 2 - 1) * amount).toFixed(2);
    const jitter = el => {
      el.style.setProperty('--jx', wobble(0.8) + '%');
      el.style.setProperty('--jy', wobble(0.8) + '%');
      el.style.setProperty('--jr', wobble(0.7) + 'deg');
    };
    let timer = null;
    let t0 = 0;
    let inView = false;

    function frame() {
      /* Foto muncul satu per satu, lalu semuanya tetap tampil dan terus bergoyang */
      const shown = Math.min(photos.length, Math.floor((performance.now() - t0) / STEP) + 1);
      photos.forEach((p, i) => {
        const on = i < shown;
        /* Foto yang baru muncul tampil sedikit lebih besar selama satu "gambar" — kesan dijatuhkan */
        p.classList.toggle('is-drop', on && !p.classList.contains('is-on'));
        p.classList.toggle('is-on', on);
        if (on) jitter(p);
      });
    }
    const start = () => {
      if (timer || document.hidden || !inView) return;
      t0 = performance.now();
      frame();
      timer = setInterval(frame, TICK);
    };
    const stop = () => { clearInterval(timer); timer = null; };

    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      if (inView) start(); else stop();
    }).observe(stage);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  }

  /* Tanda kasih: ketuk nomor untuk menyalin */
  function renderGift() {
    const g = C.gift;
    const accounts = (g && g.accounts) || [];
    if (!accounts.length && !(g && g.address)) { U.removeSection('hadiah'); return; }
    if (g.text) $('#giftText').textContent = g.text;
    else $('#giftText').remove();
    const list = $('#giftList');

    /* Tiap rekening = kartu hitam premium 3D (desain sendiri, bukan desain kartu bank).
       Nomor dikelompokkan per 4 angka; ketuk di mana saja pada kartu untuk menyalin. */
    const grouped = d => d.replace(/(\d{4})(?=\d)/g, '$1 ');
    accounts.forEach((a, i) => {
      const digits = String(a.number).replace(/[\s-]/g, '');
      const card = h('div', { class: 'bank-card' + (/gopay/i.test(a.bank) ? ' bank-card--gopay' : ''), style: '--i:' + i });
      const copy = () => {
        U.copyWithToast(digits, a.bank + ' number copied');
        card.classList.remove('is-copied');
        void card.offsetWidth;
        card.classList.add('is-copied');
      };
      const nfc = svg('svg', { class: 'bank-card__nfc', viewBox: '0 0 24 24', 'aria-hidden': 'true' },
        svg('path', { d: 'M7.5 8.5c1.5 2.2 1.5 4.8 0 7M11 6.5c2.5 3.4 2.5 7.6 0 11M14.5 4.5c3.5 4.6 3.5 10.4 0 15' }));
      card.append(h('div', { class: 'bank-card__face' },
        h('p', { class: 'bank-card__bank' }, a.bank),
        nfc,
        h('span', { class: 'bank-card__chip', 'aria-hidden': 'true' }),
        h('button', {
          type: 'button',
          class: 'bank-card__num copy-num',
          'aria-label': 'Copy ' + a.bank + ' number ' + a.number,
          onclick: e => { e.stopPropagation(); copy(); }
        }, grouped(digits), icon('copy')),
        h('p', { class: 'bank-card__label' }, 'Account name'),
        h('p', { class: 'bank-card__holder' }, a.holder),
        h('span', { class: 'bank-card__mono', 'aria-hidden': 'true' }, U.initials)
      ));
      card.addEventListener('click', copy);
      list.append(h('div', { class: 'gift gift--card' }, card, h('p', { class: 'copy-hint' }, 'tap the card to copy the number')));
    });

    const ad = g.address;
    if (ad) {
      const full = [ad.recipient, ad.phone].filter(Boolean).join(' · ') + '\n' + ad.text;
      list.append(h('div', { class: 'gift' },
        h('p', { class: 'gift__bank' }, 'Send a Gift'),
        h('p', { class: 'gift__address' },
          h('strong', null, ad.recipient), ad.phone ? ' · ' + ad.phone : '', h('br'), ad.text),
        h('button', { type: 'button', class: 'link-ink', onclick: () => U.copyWithToast(full, 'Address copied') }, icon('copy'), 'Copy address')
      ));
    }
  }

  function renderClosing() {
    const cl = C.closing || {};
    [['#closingText', cl.text], ['#closingGreeting', cl.greeting], ['#closingFamilies', cl.families]].forEach(([sel, text]) => {
      $(sel).textContent = text || '';
      $(sel).hidden = !text;
    });

    const ride = $('#rideScene');
    if (ride) ride.innerHTML = rideScene();

    /* Huruf "SEE YOU THERE" berserakan & bergelombang */
    const offsets = [0, 9, -5, 12, -2, 7, 0, 10, -6, 4, 11, -3];
    const box = $('#scatter');
    box.append(h('span', { class: 'sr-only' }, 'See you there'));
    Array.from('SEE YOU THERE').forEach((ch, i) => {
      box.append(ch === ' '
        ? h('span', { class: 'gap', 'aria-hidden': 'true' })
        : h('span', { 'aria-hidden': 'true', style: '--y:' + offsets[i % offsets.length] + 'px;--i:' + i }, ch));
    });
  }

  /* ------------------------------------------------------------------ */
  /* Ucapan                                                              */
  /* ------------------------------------------------------------------ */

  /* Stiker ucapan (gambarnya di js/stickers.js). Kode "[sticker:id]" di awal ucapan
     diganti gambar; id yang tidak dikenal dibuang, jadi hanya stiker bawaan yang tampil. */
  const STK = window.UndanganStickers || { list: [], map: {} };
  const STICKER_CODE = /^\[sticker:([a-z0-9-]+)\]\s*/;

  function stickerSvg(id, cls, decorative) {
    const s = STK.map[id];
    if (!s) return null;
    const el = document.createElementNS(SVG_NS, 'svg');
    el.setAttribute('viewBox', '0 0 100 100');
    el.setAttribute('class', cls);
    if (decorative) el.setAttribute('aria-hidden', 'true');
    else { el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Sticker: ' + s.label); }
    el.innerHTML = '<g fill="none" stroke="#1E1E1C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#stk-cut)">' + s.svg + '</g>';
    return el;
  }

  /* Pilihan stiker di formulir: ketuk untuk memilih, ketuk lagi untuk batal */
  function initStickerPicker() {
    const box = $('#stickerPick');
    if (!box || !STK.list.length) {
      if (box) box.closest('.field').remove();
      return { get: () => '', clear() {} };
    }
    let chosen = '';
    const sync = () => $$('.sticker-btn', box).forEach(b => b.setAttribute('aria-checked', String(b.dataset.id === chosen)));
    STK.list.forEach(s => {
      box.append(h('button', {
        type: 'button', class: 'sticker-btn', role: 'radio', 'aria-checked': 'false',
        'aria-label': s.label, title: s.label, 'data-id': s.id,
        onclick: () => { chosen = chosen === s.id ? '' : s.id; sync(); }
      }, stickerSvg(s.id, 'sticker-btn__img', true)));
    });
    return { get: () => chosen, clear: () => { chosen = ''; sync(); } };
  }

  function wishItem(w, att) {
    let msg = String(w.message || '');
    const code = msg.match(STICKER_CODE);
    const sticker = code ? stickerSvg(code[1], 'wish__sticker') : null;
    if (code) msg = msg.slice(code[0].length);
    return h('li', { class: 'wish' + (sticker ? ' wish--sticker' : '') + (w.isNew ? ' is-new' : '') },
      sticker,
      h('p', { class: 'wish__head' },
        h('span', { class: 'wish__name' }, String(w.name || 'Guest')),
        att ? h('span', { class: 'badge badge--' + att.kind }, att.label) : null
      ),
      msg ? h('p', { class: 'wish__msg' }, msg) : null,
      h('time', { class: 'wish__time', datetime: w.timestamp }, U.timeAgo(w.timestamp))
    );
  }

  function wishStats(count, total) {
    const box = $('#wishStats');
    box.textContent = '';
    if (!total) return;
    box.append(
      h('b', null, String(total)), total === 1 ? ' wish · ' : ' wishes · ',
      h('b', null, String(count.yes)), ' attending · ',
      h('b', null, String(count.no)), ' not attending · ',
      h('b', null, String(count.maybe)), ' not sure'
    );
  }

  /* ------------------------------------------------------------------ */
  /* Interaksi                                                           */
  /* ------------------------------------------------------------------ */

  function initTopButton() {
    const btn = $('#topBtn');
    const update = () => btn.classList.toggle('is-visible', window.scrollY > 700);
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* Foto "tercetak" sekali saat pertama kali terlihat */
  function initDevelop() {
    const items = $$('[data-develop]');
    if (U.reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('is-developed'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.3) return;
        entry.target.classList.add('is-developed');
        io.unobserve(entry.target);
      });
    }, { threshold: [0, 0.3] });
    items.forEach(el => io.observe(el));
  }

  /* Mode baca: halaman bergulir sendiri, berhenti saat tamu menyentuh layar */
  function initReadMode() {
    const btn = $('#readBtn');
    const SPEED = 45; /* piksel per detik */
    let active = false;
    let raf = 0;
    let last = 0;
    let carry = 0;

    function step(now) {
      if (!active) return;
      const dt = last ? Math.min(now - last, 100) : 16;
      last = now;
      carry += (SPEED * dt) / 1000;
      const px = Math.floor(carry);
      if (px >= 1) { carry -= px; window.scrollBy(0, px); }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) { stop(); return; }
      raf = requestAnimationFrame(step);
    }
    function start() {
      active = true;
      last = 0;
      carry = 0;
      document.documentElement.style.scrollBehavior = 'auto';
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      btn.setAttribute('aria-label', 'Stop reading mode');
      U.toast('Reading mode on — touch the screen to stop');
      raf = requestAnimationFrame(step);
    }
    function stop() {
      if (!active) return;
      active = false;
      cancelAnimationFrame(raf);
      document.documentElement.style.scrollBehavior = '';
      btn.classList.remove('is-active');
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', 'Reading mode: auto-scroll');
    }

    btn.addEventListener('click', () => (active ? stop() : start()));
    ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach(type => {
      window.addEventListener(type, e => {
        if (active && !(e.target instanceof Node && btn.contains(e.target))) stop();
      }, { passive: true });
    });
  }

  /* Bab kisah dimainkan saat ≥35% terlihat: tahun berputar, judul tertulis, kata muncul.
     Diputar ulang setiap kali bab masuk layar lagi. */
  function countYear(el) {
    const to = Number(el.dataset.year);
    const from = Number(el.dataset.from);
    if (!(to > from)) return;
    const token = (el._count = (el._count || 0) + 1);
    const duration = 1100;
    const t0 = performance.now();
    el.textContent = String(from);
    const tick = now => {
      if (el._count !== token) return; /* dibatalkan: bab sudah keluar layar */
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(from + (to - from) * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function initStory() {
    const chapters = $$('[data-chapter]');
    const yearOf = el => $('[data-year]', el);
    const play = el => {
      if (el.classList.contains('is-play')) return;
      el.classList.add('is-play');
      const year = yearOf(el);
      if (year && !U.reduceMotion) countYear(year);
    };
    /* Kembali ke keadaan awal saat bab sudah tidak terlihat (tamu tidak melihat reset-nya) */
    const reset = el => {
      el.classList.remove('is-play');
      const year = yearOf(el);
      if (year && year.dataset.from) {
        year._count = (year._count || 0) + 1;
        year.textContent = year.dataset.from;
      }
    };
    if (U.reduceMotion || !('IntersectionObserver' in window)) { chapters.forEach(play); return; }
    chapters.forEach(reset);
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) play(entry.target);
        else if (!entry.isIntersecting) reset(entry.target);
      });
    }, { threshold: [0, 0.35] });
    chapters.forEach(el => io.observe(el));
  }

  /* Lingkaran nama di sampul berayun sekali saat undangan selesai dimuat */
  function swingCoverRing() {
    if (U.reduceMotion) return;
    const go = () => setTimeout(() => $('#coverRing').classList.add('is-swinging'), 650);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go);
  }

  /* ------------------------------------------------------------------ */

  renderBasics();
  renderOpening();
  renderCouple();
  renderEvents();
  initCountdown();
  renderDressCode();
  renderStory();
  renderGallery();
  renderGift();
  renderClosing();
  splitTitles();
  const stickers = initStickerPicker();
  U.initRsvp({ item: wishItem, stats: wishStats, sticker: stickers.get, clearSticker: stickers.clear });
  U.initNav();
  initTopButton();
  initReadMode();
  swingCoverRing();
  /* Ayunan & efek cetak baru dipantau setelah sampul terbuka */
  U.initCover({
    music: U.initMusic(),
    duration: 1100,
    revealRepeat: true, /* animasi diulang setiap bagian masuk layar */
    onOpen: () => { U.initSwing(); initDevelop(); initStory(); initStack(); }
  });
  U.initLoader();
})();

/* ==========================================================================
   Efek 3D: komidi putar foto, angka hitung mundur terbalik, kemiringan
   mengikuti mouse / gerakan HP / scroll. Berjalan setelah halaman di atas tersusun.
   ========================================================================== */
(function () {
  'use strict';

  const U = window.UndanganCore;
  if (!U) return;
  const { C, $, $$, h, setPhoto } = U;
  const clamp = (v, max) => Math.max(-max, Math.min(max, v));

  /* ---------- Komidi putar foto 3D (sebelum tumpukan foto) ---------- */
  function buildOrbit() {
    const box = $('#gallery');
    const list = (C.gallery || []).slice(0, 10);
    if (!box || list.length < 3) return;
    const n = list.length;
    const orbit = h('div', { class: 'orbit', style: '--n:' + n });
    list.forEach((src, i) => {
      const img = h('img', { alt: '', loading: 'lazy', decoding: 'async' });
      setPhoto(img, src, 'Gallery ' + (i + 1));
      orbit.append(h('figure', { class: 'orbit__item', style: '--i:' + i }, img));
    });
    orbit.append(h('span', { class: 'orbit__floor' }));
    const wrap = h('div', { class: 'g-orbit reveal reveal--zoom', 'aria-hidden': 'true' }, orbit);
    const stack = $('.g-stack-wrap', box);
    if (stack) box.insertBefore(wrap, stack); else box.append(wrap);

    /* Ukuran foto & jari-jari disesuaikan lebar layar dan jumlah foto */
    const size = () => {
      const avail = Math.min(box.clientWidth || 340, 560);
      const tan = Math.tan(Math.PI / n);
      const w = Math.max(70, Math.min(170, Math.floor((avail / 2.3 - 12) * 2 * tan)));
      wrap.style.setProperty('--w', w + 'px');
      wrap.style.setProperty('--rad', Math.round(w / 2 / tan + 12) + 'px');
    };
    size();
    window.addEventListener('resize', size);
  }

  /* ---------- Angka hitung mundur terbalik saat berganti ---------- */
  function initFlip() {
    $$('.countdown__num').forEach(el => {
      new MutationObserver(() => {
        el.classList.remove('is-flip');
        void el.offsetWidth;
        el.classList.add('is-flip');
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  /* ---------- Miring mengikuti mouse (laptop) ---------- */
  function initPointerTilt() {
    const bind = (zone, target, max) => {
      zone.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = zone.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        target.style.setProperty('--ry', (px * 2 * max).toFixed(1) + 'deg');
        target.style.setProperty('--rx', (-py * 2 * max).toFixed(1) + 'deg');
      });
      zone.addEventListener('pointerleave', () => {
        target.style.removeProperty('--rx');
        target.style.removeProperty('--ry');
      });
    };
    $$('.gallery__btn .polaroid, .instax, .strip, .box, .bank-card').forEach(el => bind(el, el, 14));
    $$('.scene').forEach(el => bind(el, el, 12));
    const cover = $('#cover');
    const inner = $('.cover__inner');
    if (cover && inner) bind(cover, inner, 9);
  }

  /* ---------- Penulis nilai miring (giroskop & scroll) ----------
     Nilai hanya ditulis ke elemen yang memakainya DAN sedang terlihat — bukan ke <html> —
     supaya browser tidak menghitung ulang gaya seluruh halaman di setiap frame
     saat tamu scroll atau menggerakkan HP. Elemen yang baru masuk layar langsung
     mendapat nilai terakhir, jadi tampilannya sama persis. */
  function tiltWriter() {
    const vars = {};
    const visible = new Set();
    const put = (el, name, value) => (value == null ? el.style.removeProperty(name) : el.style.setProperty(name, value));
    const targets = $$('.gallery__btn .polaroid, .instax, .strip, .box, .bank-card, .scene, .cover__inner');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) { visible.add(en.target); Object.keys(vars).forEach(k => put(en.target, k, vars[k])); }
        else visible.delete(en.target);
      }), { rootMargin: '120px 0px' });
      targets.forEach(el => io.observe(el));
    } else {
      targets.forEach(el => visible.add(el));
    }
    return (name, value) => { vars[name] = value; visible.forEach(el => put(el, name, value)); };
  }
  const setTilt = U.reduceMotion ? () => {} : tiltWriter();

  /* ---------- Miring mengikuti gerakan HP (giroskop) ---------- */
  function initGyro() {
    if (!('DeviceOrientationEvent' in window)) return;
    let base = null;
    let pending = false;
    const onMove = e => {
      if (e.beta == null || e.gamma == null) return;
      if (!base) base = { b: e.beta, g: e.gamma };
      const gx = clamp((e.beta - base.b) * -0.45, 11);
      const gy = clamp((e.gamma - base.g) * 0.45, 11);
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        setTilt('--gx', gx.toFixed(1) + 'deg');
        setTilt('--gy', gy.toFixed(1) + 'deg');
      });
    };
    const listen = () => window.addEventListener('deviceorientation', onMove);
    /* iPhone meminta izin, dan hanya boleh diminta di dalam ketukan tamu */
    const ask = window.DeviceOrientationEvent.requestPermission;
    if (typeof ask === 'function') {
      $('#openBtn').addEventListener('click', () => {
        ask.call(window.DeviceOrientationEvent).then(state => { if (state === 'granted') listen(); }).catch(() => {});
      }, { once: true });
    } else listen();
  }

  /* ---------- Miring mengikuti kecepatan scroll ---------- */
  function initScrollTilt() {
    let lastY = window.scrollY;
    let target = 0;
    let value = 0;
    let running = false;
    const step = () => {
      value += (target - value) * 0.22;
      target *= 0.82;
      if (Math.abs(value) < 0.05 && Math.abs(target) < 0.05) {
        value = 0;
        running = false;
        setTilt('--sv', null);
        return;
      }
      setTilt('--sv', value.toFixed(2) + 'deg');
      requestAnimationFrame(step);
    };
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      target = clamp((y - lastY) * 0.5, 16);
      lastY = y;
      if (!running && Math.abs(target) > 0.6) { running = true; requestAnimationFrame(step); }
    }, { passive: true });
  }

  buildOrbit();
  initFlip();
  if (!U.reduceMotion) {
    initPointerTilt();
    initGyro();
    initScrollTilt();
  }
})();
