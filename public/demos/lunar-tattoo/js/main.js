/* Lunar · comportamiento de la página (sin librerías) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const WHATSAPP = '525500000000'; // número de ejemplo: cambiar por el del estudio
  const TZ = 'America/Mexico_City';
  const wa = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;

  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));

  /* la barra cambia de color según el bloque que tiene debajo */
  const nav = $('#nav'), blocks = $$('main > .blk');
  const navColor = () => {
    const y = 40;
    const b = blocks.find(el => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    nav.classList.toggle('on-paper', !!b && (b.classList.contains('paper') || b.classList.contains('red')));
    nav.classList.toggle('on-red', !!b && b.classList.contains('red'));
    nav.classList.toggle('is-scrolled', scrollY > 24);
  };
  addEventListener('scroll', navColor, { passive: true }); navColor();

  /* trabajos: cartas apiladas que se arrastran y se tiran */
  const deck = $('#deck'), count = $('#deckCount');
  let cards = $$('.card', deck), seen = 0;
  const total = cards.length;
  const layout = () => cards.forEach((c, i) => {
    c.style.zIndex = total - i;
    const rot = [0, -4, 3.5, -2, 5, -3][i % 6];
    c.style.transform = `translate(-50%,-50%) translate(${i * 6}px, ${i * 6}px) rotate(${i ? rot : 0}deg)`;
    c.setAttribute('aria-hidden', i ? 'true' : 'false');
  });
  layout();
  const throwTop = (dx = 1, dy = 0) => {
    const c = cards[0];
    c.style.transition = 'transform .45s cubic-bezier(.4,0,.6,1), opacity .45s';
    c.style.transform = `translate(-50%,-50%) translate(${dx * 140}%, ${dy * 40}%) rotate(${dx * 22}deg)`;
    c.style.opacity = '0';
    setTimeout(() => {
      c.style.transition = 'none'; c.style.opacity = '1';
      cards.push(cards.shift()); layout();
      requestAnimationFrame(() => { c.style.transition = ''; });
      seen = (seen + 1) % total;
      count.textContent = `${seen + 1} de ${total}`;
    }, reduce ? 0 : 430);
  };
  $('#nextCard').addEventListener('click', () => throwTop(1, 0));
  let drag = null;
  deck.addEventListener('pointerdown', e => {
    const c = e.target.closest('.card');
    if (!c || c !== cards[0]) return;
    drag = { c, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    c.setPointerCapture(e.pointerId);
    c.style.transition = 'none';
  });
  deck.addEventListener('pointermove', e => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
    drag.c.style.transform = `translate(-50%,-50%) translate(${drag.dx}px, ${drag.dy}px) rotate(${drag.dx / 14}deg)`;
  });
  const end = () => {
    if (!drag) return;
    const { c, dx, dy } = drag; drag = null;
    c.style.transition = '';
    if (Math.abs(dx) > 90 || Math.abs(dy) > 120) throwTop(Math.sign(dx) || 1, Math.sign(dy));
    else layout();
  };
  deck.addEventListener('pointerup', end);
  deck.addEventListener('pointercancel', end);

  /* cotizador */
  const form = $('#qform'), size = $('#size');
  const STYLE = { fine: { k: 1, name: 'Fine line', artist: 'Renata' }, black: { k: 1.25, name: 'Blackwork', artist: 'Iván' }, real: { k: 1.6, name: 'Realismo', artist: 'Camila' }, color: { k: 1.4, name: 'Color', artist: 'Iván o Camila' } };
  const ZONE = { antebrazo: 1, brazo: 1, pierna: 1, espalda: 1.05, costillas: 1.2, mano: 1.15, cuello: 1.15 };
  const ZONE_NAME = { antebrazo: 'antebrazo', brazo: 'brazo u hombro', pierna: 'pierna', espalda: 'espalda', costillas: 'costillas', mano: 'mano, dedos o pie', cuello: 'cuello' };
  const RATE = 1100, MIN = 1200, DESIGN = 600;
  const money = n => '$' + n.toLocaleString('en-US');
  const round = n => Math.round(n / 100) * 100;
  const quote = () => {
    const style = $('input[name=style]:checked', form).value, zone = $('#zone').value, cm = +size.value;
    const design = $('input[name=design]:checked', form).value;
    const hours = (0.5 + Math.pow(cm, 1.5) / 18) * STYLE[style].k;
    const base = Math.max(MIN, hours * RATE * ZONE[zone]) + (design === 'estudio' ? DESIGN : 0);
    const lo = round(base * .9), hi = round(base * 1.25);
    const sessions = Math.max(1, Math.ceil(hours / 4));
    const hLo = Math.max(1, Math.floor(hours)), hHi = Math.max(hLo + 1, Math.ceil(hours * 1.2));
    let note = '';
    if (style === 'real' && cm < 8) note = 'El realismo pierde detalle por debajo de 8 cm. Te vamos a sugerir agrandarlo.';
    else if (zone === 'mano') note = 'En manos y dedos la tinta se abre con los años: usamos líneas un poco más gruesas.';
    else if (zone === 'costillas') note = 'Zona sensible: puedes pedir pausas cuando quieras.';
    else if (design === 'estudio') note = `Incluye ${money(DESIGN)} de diseño y dos rondas de cambios.`;
    return { style, zone, cm, design, lo, hi, sessions, hLo, hHi, note };
  };
  const render = () => {
    const q = quote();
    $('#sizeOut').textContent = `${q.cm} cm`;
    $('#range').textContent = `${money(q.lo)} – ${money(q.hi)}`;
    $('#sessions').textContent = q.sessions === 1 ? '1 sesión' : `${q.sessions} sesiones`;
    $('#hours').textContent = q.sessions === 1 ? `${q.hLo} a ${q.hHi} horas` : `${q.hLo} a ${q.hHi} horas en total`;
    $('#artist').textContent = STYLE[q.style].artist;
    $('#note').textContent = q.note;
    $('#sendQuote').href = wa([
      'Hola, quiero cotizar un tatuaje en Lunar.',
      `Estilo: ${STYLE[q.style].name}`,
      `Tamaño: unos ${q.cm} cm`,
      `Zona: ${ZONE_NAME[q.zone]}`,
      `Diseño: ${q.design === 'propio' ? 'traigo mi diseño' : 'quiero que lo diseñe el estudio'}`,
      `La web me dio ${money(q.lo)} a ${money(q.hi)} MXN. Te mando mis referencias.`
    ].join('\n'));
  };
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  render();
  // las tarjetas de artistas dejan elegido su estilo
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => {
    const r = $(`input[name=style][value="${a.dataset.pick}"]`, form);
    if (r) { r.checked = true; render(); }
  }));

  /* abierto ahora, con la hora de Ciudad de México */
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: 'numeric', weekday: 'short', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), t = (+p.hour % 24) + +p.minute / 60;
  const open = dow >= 2 && dow <= 6 && t >= 12 && t < 20;
  const st = $('#status');
  st.classList.toggle('open', open);
  st.textContent = open ? 'Abierto ahora · hasta las 20 h' : 'Cerrado ahora · escríbenos y te respondemos al abrir';

  /* entradas al bajar: cada bloque aparece una sola vez.
     Sin JavaScript o con movimiento reducido, todo se ve desde el inicio. */
  if (!reduce && 'IntersectionObserver' in window) {
    const ENTRADAS = [
      ['.works h2, .artists h2, .quote h2, .steps h2, .faq h2', 'a-sello'],
      ['.deck .card', 'a-reparte'],
      ['.art', 'a-pega'],
      ['.step-list li, .qa details', 'a-trazo'],
      ['.visit h2', 'a-grande'],
      ['.works-text > .mono, .works-text > p:not(.mono), .deck-ctrl, .artists .head p, .lede, .qform > *, .result, .visit-row > *', 'a-sube'],
    ];
    const kind = new Map();
    ENTRADAS.forEach(([sel, name]) => $$(sel).forEach(el => { kind.set(el, name); el.classList.add('wait'); }));
    const show = (el, i) => {
      if (!kind.has(el)) return;
      const name = kind.get(el);
      kind.delete(el); io.unobserve(el);
      el.classList.remove('wait'); // primero visible, pase lo que pase después
      el.style.setProperty('--d', `${Math.min(i, 6) * 80}ms`);
      el.classList.add('in', name);
      // al terminar se limpia todo para no estorbar a los hover
      Promise.allSettled(el.getAnimations({ subtree: true }).map(a => a.finished))
        .then(() => { el.classList.remove('in', name); el.style.removeProperty('--d'); });
    };
    const io = new IntersectionObserver(es => {
      // el turno se cuenta por tipo: la foto entra junto al texto, no después
      const turno = {};
      es.filter(e => e.isIntersecting).forEach(({ target }) => {
        const k = kind.get(target);
        turno[k] = (turno[k] ?? -1) + 1;
        show(target, turno[k]);
      });
      // lo que quedó arriba (por saltar con el menú) se muestra sin animar
      es.filter(e => !e.isIntersecting && e.boundingClientRect.bottom < 0).forEach(({ target }) => {
        kind.delete(target); io.unobserve(target); target.classList.remove('wait');
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    [...kind.keys()].forEach(el => io.observe(el));
    addEventListener('scroll', () => {
      if (kind.size && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) [...kind.keys()].forEach(show);
    }, { passive: true });
  }
})();
