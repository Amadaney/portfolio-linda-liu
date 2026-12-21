/* Huella · comportamiento de la página (sin librerías) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const WHATSAPP = '51900000000'; // número de ejemplo: cambiar por el de la clínica
  const TZ = 'America/Lima';
  const wa = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

  // entrada de la portada
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));

  /* barra superior y menú */
  const nav = $('#nav'), hero = $('#inicio'), menuBtn = $('#menuBtn');
  const onScroll = () => {
    const past = scrollY > hero.offsetHeight - 90;
    nav.classList.toggle('solid', past);
  };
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

  /* video de portada: con pausa, y quieto si la persona pidió menos movimiento */
  const video = $('#heroVideo'), vt = $('#vidToggle');
  const setPaused = p => {
    p ? video.pause() : video.play().catch(() => {});
    vt.setAttribute('aria-pressed', p);
    vt.querySelector('.lbl').textContent = p ? 'Ver video' : 'Pausar video';
  };
  setPaused(reduce);
  vt.addEventListener('click', () => setPaused(!video.paused));
  // si la portada sale de pantalla, el video descansa
  new IntersectionObserver(([e]) => {
    if (vt.getAttribute('aria-pressed') === 'true') return;
    e.isIntersecting ? video.play().catch(() => {}) : video.pause();
  }).observe(hero);

  /* recorrido: cada capítulo ocupa un tramo del scroll */
  const film = $('#recorrido'), scenes = $$('.scene'), caps = $$('.cap'), chaps = $$('.chapters button'), bar = $('#filmBar');
  const vids = scenes.map(s => $('video', s));
  let active = -1, filmVisible = false;
  const load = v => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
  const setScene = i => {
    if (i === active) return;
    active = i;
    scenes.forEach((s, k) => s.classList.toggle('on', k === i));
    caps.forEach((c, k) => c.classList.toggle('on', k === i));
    chaps.forEach((c, k) => { c.classList.toggle('on', k === i); c.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    vids.forEach((v, k) => {
      if (k === i || k === i + 1) load(v);
      if (k === i && filmVisible && !reduce) v.play().catch(() => {}); else v.pause();
    });
  };
  const filmProgress = () => {
    const r = film.getBoundingClientRect();
    const total = r.height - innerHeight;
    return Math.min(1, Math.max(0, -r.top / total));
  };
  const onFilm = () => {
    const p = filmProgress();
    setScene(Math.min(scenes.length - 1, Math.floor(p * scenes.length * .999)));
    bar.style.transform = `scaleX(${p})`;
  };
  addEventListener('scroll', onFilm, { passive: true });
  addEventListener('resize', onFilm);
  new IntersectionObserver(([e]) => {
    filmVisible = e.isIntersecting;
    if (filmVisible) { load(vids[Math.max(active, 0)]); if (!reduce) vids[Math.max(active, 0)].play().catch(() => {}); }
    else vids.forEach(v => v.pause());
  }, { rootMargin: '200px 0px' }).observe(film);
  setScene(0); onFilm();
  chaps.forEach((b, k) => b.addEventListener('click', () => {
    const top = film.offsetTop + (film.offsetHeight - innerHeight) * ((k + .5) / scenes.length);
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* urgencias */
  $('#urgBtn').href = wa('Hola, es una urgencia. Mi mascota necesita atención ahora.');

  /* cita */
  const form = $('#form'), daysEl = $('#days'), timesEl = $('#times');
  const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const DOW_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const PRICES = { 'Consulta general': 'S/ 70', 'Vacuna': 'Desde S/ 45', 'Control de gatito o cachorro': 'S/ 60', 'Curación': 'S/ 50', 'Evaluación para cirugía': 'S/ 70', 'Corte de uñas': 'S/ 25' };
  const WEEK = ['08:00', '09:00', '10:00', '11:00', '12:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
  const SAT = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00'];
  const isCatMorning = (dow, t) => (dow === 2 || dow === 4) && t < '11:00';

  // fecha de hoy en Lima, para que la demo funcione igual desde cualquier país
  const limaParts = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', weekday: 'short', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return { y: +p.year, m: +p.month - 1, d: +p.day, h: +p.hour % 24, min: +p.minute, dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
  };
  const now = limaParts();
  const days = [];
  for (let k = 1; days.length < 6; k++) {
    const dt = new Date(Date.UTC(now.y, now.m, now.d + k));
    if (dt.getUTCDay() !== 0) days.push(dt);
  }
  daysEl.innerHTML = days.map((dt, i) => `<label><input type="radio" name="day" value="${i}"><span>${DOW[dt.getUTCDay()]}<small>${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}</small></span></label>`).join('');

  const val = name => (form.elements[name] && form.elements[name].value) || '';
  const species = () => $('input[name=species]:checked', form).value;
  const day = () => { const v = $('input[name=day]:checked', form); return v ? days[+v.value] : null; };

  const renderTimes = () => {
    const d = day(), keep = val('time');
    if (!d) { timesEl.innerHTML = '<p class="hint">Primero elige el día.</p>'; return; }
    const dow = d.getUTCDay(), list = dow === 6 ? SAT : WEEK;
    timesEl.innerHTML = list.map(t => {
      const cat = isCatMorning(dow, t), off = cat && species() !== 'gato';
      return `<label class="${cat ? 'cat-slot' : ''}"><input type="radio" name="time" value="${t}" ${off ? 'disabled' : ''} ${t === keep && !off ? 'checked' : ''}><span>${t}</span></label>`;
    }).join('');
  };
  const whenText = () => {
    const d = day(), t = val('time');
    if (!d) return '';
    return `${DOW_LONG[d.getUTCDay()]} ${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}${t ? ', ' + t + ' h' : ''}`;
  };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const renderTicket = () => {
    const pet = val('pet').trim(), d = day(), t = val('time');
    $('#tPet').textContent = pet || 'Tu mascota';
    $('#tSpecies').textContent = cap(species());
    $('#tReason').textContent = val('reason') || 'Por elegir';
    $('#tWhen').textContent = whenText() ? cap(whenText()) : 'Por elegir';
    $('#tPrice').textContent = PRICES[val('reason')] || 'Desde S/ 70';
    $('#tCat').hidden = !(d && t && isCatMorning(d.getUTCDay(), t));
  };
  form.addEventListener('change', e => {
    if (e.target.name === 'day' || e.target.name === 'species') renderTimes();
    clearError(e.target);
    renderTicket();
  });
  form.addEventListener('input', e => { clearError(e.target); renderTicket(); });
  renderTimes(); renderTicket();

  // los enlaces "hora gatuna" dejan el formulario listo para gato
  $$('[data-species]').forEach(a => a.addEventListener('click', () => {
    const r = $(`input[name=species][value="${a.dataset.species}"]`, form);
    if (r) { r.checked = true; renderTimes(); renderTicket(); }
  }));

  const errors = { pet: '#pet-err', reason: '#reason-err', day: '#day-err', time: '#time-err', owner: '#owner-err' };
  const setError = (name, msg) => {
    $(errors[name]).textContent = msg;
    const el = form.elements[name];
    if (el && el.setAttribute) el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  const clearError = el => { if (el && errors[el.name]) setError(el.name, ''); };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const problems = [];
    if (!val('pet').trim()) problems.push(['pet', 'Escribe el nombre de tu mascota.']);
    if (!val('reason')) problems.push(['reason', 'Elige el motivo de la cita.']);
    if (!day()) problems.push(['day', 'Elige un día.']);
    if (!val('time')) problems.push(['time', 'Elige una hora.']);
    if (!val('owner').trim()) problems.push(['owner', 'Escribe tu nombre para confirmarte.']);
    Object.keys(errors).forEach(k => setError(k, ''));
    if (problems.length) {
      problems.forEach(([k, m]) => setError(k, m));
      const first = form.elements[problems[0][0]];
      (first.length ? first[0] : first).focus();
      return;
    }
    const msg = [
      `Hola, soy ${val('owner').trim()}. Quiero pedir una cita en Huella.`,
      `Mascota: ${val('pet').trim()} (${species()})`,
      `Motivo: ${val('reason')}`,
      `Cuándo: ${whenText()}`,
      'Quedo a la espera de su confirmación. ¡Gracias!'
    ].join('\n');
    window.open(wa(msg), '_blank', 'noopener');
  });

  /* horario y "abierto ahora" con la hora de Lima */
  const HOURS = { 0: null, 1: [8, 20], 2: [8, 20], 3: [8, 20], 4: [8, 20], 5: [8, 20], 6: [8, 14] };
  const row = $(`#hours tr[data-d="${now.dow}"]`);
  if (row) row.classList.add('today');
  const status = $('#status'), h = HOURS[now.dow], t = now.h + now.min / 60;
  const open = h && t >= h[0] && t < h[1];
  status.classList.toggle('open', !!open);
  status.textContent = open
    ? `Abierto ahora · hasta las ${h[1]} h`
    : 'Cerrado ahora · urgencias atendiendo las 24 horas';

  /* entradas al bajar: cada bloque aparece una sola vez.
     Sin JavaScript o con movimiento reducido, todo se ve desde el inicio. */
  if (!reduce && 'IntersectionObserver' in window) {
    const ENTRADAS = [
      ['.facts li', 'a-sube'],
      ['.cats .eyebrow, .cats h2, .cats .lead, .checks li, .cats .btn', 'a-sube'],
      ['.cats-pics .pic, .doc .pic', 'a-ventana'],
      ['.urg h2, .visit h2', 'a-grande'],
      ['.urg-side, .head-row > *, .doc h3, .doc p, .book h2, .book .lead, .form, .ticket, .visit .status, .visit .link, .hours tr', 'a-sube'],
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
