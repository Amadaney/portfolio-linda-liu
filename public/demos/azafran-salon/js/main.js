/* Azafrán · comportamiento de la página (sin librerías) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const WHATSAPP = '593900000000'; // número de ejemplo: cambiar por el del salón
  const TZ = 'America/Guayaquil';

  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));

  /* barra superior y menú */
  const nav = $('#nav'), menuBtn = $('#menuBtn');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.querySelector('.sr').textContent = open ? 'Cerrar menú' : 'Abrir menú';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  /* la foto del servicio sigue al cursor sobre la carta (solo con mouse) */
  const peek = $('#peek');
  if (matchMedia('(hover: hover)').matches) {
    const cache = {};
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const loop = () => {
      x += (tx - x) * (reduce ? 1 : .16); y += (ty - y) * (reduce ? 1 : .16);
      peek.style.left = x + 'px'; peek.style.top = y + 'px';
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(loop) : 0;
    };
    $$('#carta-list li').forEach(li => {
      li.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse') return;
        const k = li.dataset.img;
        if (!cache[k]) { cache[k] = new Image(); cache[k].src = `img/${k}-800.webp`; cache[k].alt = ''; }
        peek.replaceChildren(cache[k]);
        if (!peek.classList.contains('on')) { x = tx = e.clientX + 150; y = ty = e.clientY; }
        peek.classList.add('on');
      });
      li.addEventListener('pointerleave', () => peek.classList.remove('on'));
      li.addEventListener('pointermove', e => {
        tx = e.clientX + 150; ty = e.clientY;
        if (!raf) raf = requestAnimationFrame(loop);
      });
    });
  }

  /* arma tu cita */
  const cart = new Map();
  const extras = { novia: { id: 'novia', name: 'Novia: prueba, maquillaje y peinado', min: 180, price: 160, from: false } };
  const fmtTime = m => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ' ' + r + ' min' : ''}` : `${r} min`; };
  const totals = () => {
    let min = 0, price = 0, from = false;
    cart.forEach(s => { min += s.min; price += s.price; from = from || s.from; });
    return { min, price, from };
  };
  const cartEl = $('#cart');
  const render = () => {
    const n = cart.size, t = totals();
    $('#cartCount').textContent = `${n} ${n === 1 ? 'servicio' : 'servicios'}`;
    $('#cartMeta').textContent = n ? `${fmtTime(t.min)} · ${t.from ? 'desde ' : ''}$${t.price}` : '';
    cartEl.classList.toggle('show', n > 0);
    $$('.add').forEach(b => b.setAttribute('aria-pressed', cart.has(b.dataset.id)));
    $$('.add').forEach(b => { b.firstChild.textContent = cart.has(b.dataset.id) ? 'Agregado' : 'Agregar'; });
    $('#bookList').innerHTML = [...cart.values()].map(s =>
      `<li><span>${s.name}</span><span class="p">${s.from ? 'desde ' : ''}$${s.price}</span><button type="button" class="rm" data-rm="${s.id}">Quitar<span class="sr"> ${s.name}</span></button></li>`).join('');
    $('#bookTotal').innerHTML = n ? `${t.from ? 'Desde ' : ''}$${t.price} <small>Tiempo aproximado: ${fmtTime(t.min)}</small>` : 'Todavía no agregaste servicios.';
  };
  const toggle = s => {
    cart.has(s.id) ? cart.delete(s.id) : cart.set(s.id, s);
    render();
    cartEl.classList.remove('bump'); void cartEl.offsetWidth; cartEl.classList.add('bump');
  };
  $$('.add').forEach(b => b.addEventListener('click', () => toggle({
    id: b.dataset.id, name: b.dataset.name, min: +b.dataset.min, price: +b.dataset.price, from: b.hasAttribute('data-from')
  })));
  $$('[data-add]').forEach(b => b.addEventListener('click', () => {
    const s = extras[b.dataset.add];
    if (!cart.has(s.id)) toggle(s);
    openBook();
  }));
  $('#bookList').addEventListener('click', e => {
    const id = e.target.closest('[data-rm]')?.dataset.rm;
    if (id) { cart.delete(id); render(); if (!cart.size) book.close(); }
  });

  /* diálogo y envío por WhatsApp */
  const book = $('#book'), form = $('#bookForm');
  const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const nowParts = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', weekday: 'short', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return { y: +p.year, m: +p.month - 1, d: +p.day, h: +p.hour % 24, min: +p.minute, dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
  };
  const now = nowParts();
  const daySel = $('#day');
  const opts = ['<option value="">Elige un día</option>'];
  for (let k = 1, c = 0; c < 10; k++) {
    const dt = new Date(Date.UTC(now.y, now.m, now.d + k)), dow = dt.getUTCDay();
    if (dow === 0 || dow === 1) continue; // domingo y lunes cerrado
    const label = `${DOW[dow]} ${dt.getUTCDate()} de ${MONTHS[dt.getUTCMonth()]}`;
    opts.push(`<option value="${label}">${label.charAt(0).toUpperCase() + label.slice(1)}</option>`);
    c++;
  }
  daySel.innerHTML = opts.join('');

  const openBook = () => { render(); book.showModal(); $('#name').focus(); };
  $('#openBook').addEventListener('click', openBook);
  book.addEventListener('click', e => { if (e.target === book) book.close(); });

  const setErr = (id, msg) => { $(`#${id}-err`).textContent = msg; $(`#${id}`).setAttribute('aria-invalid', msg ? 'true' : 'false'); };
  ['name', 'day'].forEach(id => $(`#${id}`).addEventListener('input', () => setErr(id, '')));
  form.addEventListener('submit', e => {
    if (e.submitter && e.submitter.value === 'cancel') return;
    e.preventDefault();
    const name = $('#name').value.trim(), day = daySel.value;
    setErr('name', name ? '' : 'Escribe tu nombre.');
    setErr('day', day ? '' : 'Elige el día que prefieres.');
    if (!name) return $('#name').focus();
    if (!day) return daySel.focus();
    const t = totals(), slot = $('input[name=slot]:checked', form).value;
    const lines = [...cart.values()].map(s => `• ${s.name} (${s.from ? 'desde ' : ''}$${s.price})`);
    const msg = [
      `Hola, soy ${name}. Quiero reservar en Azafrán:`,
      ...lines,
      `Total aproximado: ${t.from ? 'desde ' : ''}$${t.price}, unas ${fmtTime(t.min)}.`,
      `Prefiero el ${day}, ${slot}.`,
      '¿Qué hora tienen libre?'
    ].join('\n');
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
  render();

  /* horario y "abierto ahora" con la hora de Quito */
  const HOURS = { 0: null, 1: null, 2: [10, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [9, 17] };
  const rowFor = d => (d >= 2 && d <= 5) ? 2 : d === 6 ? 6 : 0;
  $(`#hours tr[data-d="${rowFor(now.dow)}"]`)?.classList.add('today');
  const h = HOURS[now.dow], tt = now.h + now.min / 60, open = h && tt >= h[0] && tt < h[1];
  const status = $('#status');
  status.classList.toggle('open', !!open);
  status.textContent = open ? `Abierto ahora · hasta las ${h[1]} h` : 'Cerrado ahora · reserva por WhatsApp y te respondemos al abrir';

  /* entradas al bajar: cada bloque aparece una sola vez.
     Sin JavaScript o con movimiento reducido, todo se ve desde el inicio. */
  if (!reduce && 'IntersectionObserver' in window) {
    const ENTRADAS = [
      ['.carta h2, .salon h2, .owner h2, .events h2, .visit h2', 'a-titular'],
      ['.s-big, .s-small.b, .o-pic, .e-pic', 'a-telon'],
      ['.group h3, .group li, .price-list div, .hours tr', 'a-renglon'],
      ['.carta-head p, .s-text > p, .notes li, .o-text .kicker, .o-text .big-quote, .o-text > p:last-child, .e-text > p, .e-text .btn, .visit .status, .visit .link', 'a-sube'],
    ];
    const kind = new Map();
    ENTRADAS.forEach(([sel, name]) => $$(sel).forEach(el => { kind.set(el, name); el.classList.add('wait'); }));
    const show = (el, i) => {
      if (!kind.has(el)) return;
      const name = kind.get(el);
      kind.delete(el); io.unobserve(el);
      el.classList.remove('wait'); // primero visible, pase lo que pase después
      el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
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
