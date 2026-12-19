// El escenario: crea a los dos gatos, corre el bucle de animación y conecta
// todo lo de afuera (tema sol/luna, perchas, mouse, pestaña oculta, botón
// para ocultarlos, movimiento reducido). Se llama una vez desde Cats.astro.

import { Cat } from "./cat.js";
import { PERSONAS, decide, react, bedtime, wakeUp, stillPose, act } from "./brain.js";
import { FRAME, SHEETS } from "./sprite-layout.js";

const STORAGE_KEY = "cats-hidden";
// Si un gato queda encima de algo con lo que se interactúa o de texto, deja
// pasar los clics y se vuelve semitransparente para no tapar.
const INTERACTIVE = "a, button, input, select, textarea, label, summary, [role='button'], [tabindex]";
const TEXT_TAGS = /^(P|H[1-6]|LI|SPAN|EM|STRONG|SMALL|CODE|FIGCAPTION|BLOCKQUOTE|DT|DD|TD|TH)$/;

const storage = {
  get() { try { return localStorage.getItem(STORAGE_KEY) === "1"; } catch { return false; } },
  set(hidden) { try { localStorage.setItem(STORAGE_KEY, hidden ? "1" : "0"); } catch {} },
};

export function initCats() {
  if (window.__catsReady) return; // por si el script se incluye dos veces
  window.__catsReady = true;

  let stage = document.getElementById("cats-stage");
  if (!stage) {
    stage = document.createElement("div");
    stage.id = "cats-stage";
    document.body.append(stage);
  }
  stage.setAttribute("aria-hidden", "true");

  const mqMobile = matchMedia("(max-width: 640px)");
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  const lang = (document.documentElement.lang || "en").startsWith("es") ? "es" : "en";

  // ------------------------------------------------------------------
  // "world": lo que los gatos necesitan saber del mundo
  // ------------------------------------------------------------------
  const world = {
    lang, clock: 0, pointerX: null,
    decide: (cat) => decide(cat, world),
    clampX(x) { return Math.min(world.vw - world.catW * 0.7, Math.max(world.catW * 0.7, x)); },
    randomX(cat, range) {
      if (cat.perch) {
        const r = cat.perch.getBoundingClientRect();
        const lo = r.left + world.catW * 0.5, hi = r.right - world.catW * 0.5;
        return hi > lo ? lo + Math.random() * (hi - lo) : cat.x;
      }
      const r = range * (world.mobile ? 0.6 : 1);
      return world.clampX(cat.x + (Math.random() * 2 - 1) * r);
    },
    // Perchas visibles a las que puede saltar desde donde está
    pickPerch(cat) {
      const options = [...document.querySelectorAll("[data-cat-perch]")].filter((el) => {
        if (el === cat.perch) return false;
        const r = el.getBoundingClientRect();
        if (r.width < world.catW * 1.3 || r.top < 72 || r.top > world.floorY - world.catW) return false;
        if (r.right < world.catW || r.left > world.vw - world.catW) return false;
        if (Math.abs(cat.y - r.top) > world.maxJump) return false;
        // desde una percha solo salta a otra cercana (no cruza toda la pantalla)
        if (cat.perch && Math.max(r.left - cat.x, cat.x - r.right, 0) > world.maxJumpX) return false;
        // si la otra gata ya está ahí y la percha es angosta, buscar otra
        if (cat.partner?.perch === el && r.width < world.catW * 3) return false;
        return true;
      });
      return options[Math.floor(Math.random() * options.length)] || null;
    },
    bedX(x) { return Math.min(world.vw - world.catW * 1.2, Math.max(world.catW * 1.6, x)); },
    // Bordes de la pantalla (para el intento de trepar)
    nearEdge(cat) { return cat.x < world.catW * 1.3 || cat.x > world.vw - world.catW * 1.3; },
    edgeX(cat) { return cat.x < world.vw / 2 ? 0 : world.vw; },
    // Bolita de estambre (null si no hay)
    ball: null,
    kickBall(cat) {
      const b = world.ball;
      if (!b) return;
      b.vx = cat.dir * (220 + Math.random() * 260) * (world.mobile ? 0.7 : 1);
      b.vy = -(180 + Math.random() * 260);
    },
    showZ(on) { z.classList.toggle("is-on", on); },
  };

  function measure() {
    world.vw = document.documentElement.clientWidth;
    world.vh = window.innerHeight;
    world.dpr = window.devicePixelRatio || 1;
    world.mobile = mqMobile.matches;
    // Escala en múltiplos de píxeles reales para que el pixel art se vea nítido
    const base = world.mobile ? 1.25 : 2;
    world.px = Math.max(1, Math.round(base * world.dpr)) / world.dpr;
    world.catW = FRAME * world.px;
    world.floorY = world.vh - 2;
    world.speedScale = world.mobile ? 0.75 : 1;
    world.jumpScale = world.mobile ? 0.7 : 1;
    world.maxJump = world.mobile ? 180 : 380;
    world.maxJumpX = world.mobile ? 120 : 220;
  }
  measure();

  // ------------------------------------------------------------------
  // Los gatos
  // ------------------------------------------------------------------
  const daemon = new Cat({
    name: "daemon",
    sheet: Math.random() < 0.4 ? SHEETS.daemonCollar : SHEETS.daemon, // "a veces" con collar
    persona: PERSONAS.daemon, world,
  });
  const crystal = new Cat({ name: "crystal", sheet: SHEETS.crystal, persona: PERSONAS.crystal, world });
  daemon.partner = crystal;
  crystal.partner = daemon;
  const cats = [daemon, crystal];

  const z = document.createElement("div");
  z.className = "cats-z";
  z.innerHTML = "<span>z</span><span>z</span><span>z</span>";
  stage.append(daemon.el, crystal.el, z);
  cats.forEach((c) => c.resize());

  let night = document.documentElement.dataset.theme === "dark";
  let hidden = storage.get();
  let raf = 0, last = 0, overTimer = 0;

  function place() {
    if (mqReduce.matches || night) {
      stillPose(daemon, crystal, world, night);
      if (night && !mqReduce.matches) cats.forEach((c) => c.do(act.wait("curl", Infinity)));
      return;
    }
    cats.forEach((c) => { c.rotation = 0; c.perch = null; c.y = world.floorY; c.queue = []; c.action = null; });
    world.showZ(false);
    daemon.x = world.clampX(world.vw * 0.72); daemon.dir = 1;
    crystal.x = world.clampX(world.vw * 0.86); crystal.dir = -1;
    daemon.do(act.wait("sit", 3));
    crystal.do(act.wait("idle", 1.5));
  }

  // ------------------------------------------------------------------
  // Bucle: primero se LEE (posiciones), luego se calcula, al final se ESCRIBE (transform)
  // ------------------------------------------------------------------
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); // si hubo pausa, no "salta"
    last = now;
    world.clock += dt;
    overTimer -= dt;
    if (overTimer <= 0) { overTimer = 0.3; cats.forEach(checkOver); }
    cats.forEach((c) => c.update(dt));
    if (world.ball) { updateBall(dt); daemonSwat(); }
    cats.forEach((c) => c.render());
    if (world.ball) renderBall();
    if (night) placeZ();
  }

  // ------------------------------------------------------------------
  // Bolita de estambre: cae, rebota, rueda y se frena sola
  // ------------------------------------------------------------------
  const yarnSvg = `<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">
    <circle cx="8" cy="8" r="6.5" fill="#E46A7E"/>
    <path d="M3 6.5c3-1.6 7-1.6 10 0M2.4 9.5c3.6-1.2 7.6-.6 11 .9M5 3.2c2.6 2.4 4 6 3.6 10.2M10.6 2.8c-.8 3.4-.6 7 .6 10.2" fill="none" stroke="#B33F57" stroke-width="1"/>
    <path d="M13.5 10.5c1.4 1.4 1.8 3 .8 4.6" fill="none" stroke="#E46A7E" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`;

  function spawnBall() {
    const el = document.createElement("div");
    el.className = "cat-yarn";
    el.innerHTML = yarnSvg;
    stage.append(el);
    const r = Math.round(world.catW * 0.28);
    el.style.width = el.style.height = `${r * 2}px`;
    // cae desde arriba, cerca de Crystal pero no encima
    const x = world.clampX(crystal.x + (crystal.x > world.vw / 2 ? -1 : 1) * world.catW * (2 + Math.random() * 2));
    world.ball = { el, r, x, y: world.vh * 0.35, vx: (Math.random() - 0.5) * 120, vy: 0, rot: 0, held: false, cache: {} };
    bindBall(world.ball);
    if (!night) crystal.interrupt(act.face(x), act.meow(), act.chase());
  }
  function removeBall() {
    world.ball?.el.remove();
    world.ball = null;
  }

  function updateBall(dt) {
    const b = world.ball;
    if (b.held) return;
    const floor = world.floorY - b.r;
    b.vy += 1900 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y >= floor) {
      b.y = floor;
      b.vy = Math.abs(b.vy) > 90 ? -b.vy * 0.42 : 0;
      b.vx *= 1 - Math.min(1, 2.2 * dt); // roce con el suelo
      if (Math.abs(b.vx) < 4) b.vx = 0;
    }
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.6; }
    if (b.x > world.vw - b.r) { b.x = world.vw - b.r; b.vx = -Math.abs(b.vx) * 0.6; }
    b.rot += (b.vx * dt) / b.r * (180 / Math.PI);
  }
  function renderBall() {
    const b = world.ball, c = b.cache;
    const t = `translate3d(${Math.round(b.x - b.r)}px, ${Math.round(b.y - b.r)}px, 0) rotate(${Math.round(b.rot)}deg)`;
    if (c.t !== t) { b.el.style.transform = t; c.t = t; }
  }

  // Daemon no la persigue, pero si la bolita le llega rodando, le da un manotazo de mala gana
  let daemonCd = 0;
  function daemonSwat() {
    const b = world.ball;
    if (night || daemon.perch || daemon.isSleeping() || daemon.isAirborne() || world.clock < daemonCd) return;
    if (Math.abs(b.x - daemon.x) < world.catW * 0.55 && b.y > world.floorY - world.catW * 0.8) {
      daemonCd = world.clock + 3;
      daemon.interrupt(act.face(b.x), act.wait("swat", 0.3), act.call((c) => world.kickBall(c)), act.wait("stare", 1.2), act.wait("sit", 3));
    }
  }

  // La bolita también se puede agarrar y lanzar
  function bindBall(b) {
    let lastX = 0, lastY = 0, lastT = 0;
    b.el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { b.el.setPointerCapture(e.pointerId); } catch {}
      b.held = true;
      lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
    });
    b.el.addEventListener("pointermove", (e) => {
      if (!b.held) return;
      const now = performance.now(), dts = Math.max(0.008, (now - lastT) / 1000);
      b.vx = (e.clientX - lastX) / dts; b.vy = (e.clientY - lastY) / dts;
      b.x = Math.min(world.vw - b.r, Math.max(b.r, e.clientX));
      b.y = Math.min(world.floorY - b.r, Math.max(b.r, e.clientY));
      lastX = e.clientX; lastY = e.clientY; lastT = now;
      if (!raf) renderBall();
    });
    const release = () => {
      if (!b.held) return;
      b.held = false;
      const max = 1400;
      b.vx = Math.max(-max, Math.min(max, b.vx));
      b.vy = Math.max(-max, Math.min(max, b.vy));
      if (!night && !crystal.perch) crystal.interrupt(act.chase());
    };
    b.el.addEventListener("pointerup", release);
    b.el.addEventListener("pointercancel", release);
  }

  function placeZ() {
    const x = Math.round(daemon.x + world.catW * 0.2), y = Math.round(daemon.y - world.catW * 1.05);
    z.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  function start() {
    if (raf || hidden || mqReduce.matches || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  // Dibujo único (movimiento reducido: no hay bucle)
  function renderStill() {
    cats.forEach((c) => c.render());
    if (night) placeZ();
  }

  // ¿Está encima de un botón, enlace o texto?
  function checkOver(cat) {
    if (cat.dragging) { cat.el.classList.remove("is-over"); return; }
    const y = cat.y - world.catW * 0.45;
    if (y < 0 || y > world.vh) return;
    const hit = document.elementsFromPoint(cat.x, y).find((el) => !stage.contains(el));
    const over = !!hit && (!!hit.closest(INTERACTIVE) || (TEXT_TAGS.test(hit.tagName) || hasOwnText(hit)));
    cat.el.classList.toggle("is-over", over);
  }
  function hasOwnText(el) {
    if (el === document.body || el === document.documentElement) return false;
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true;
    return false;
  }

  // ------------------------------------------------------------------
  // Eventos
  // ------------------------------------------------------------------
  document.addEventListener("themechange", (e) => {
    const isNight = e.detail?.theme === "dark";
    if (isNight === night) return;
    night = isNight;
    if (mqReduce.matches) { place(); renderStill(); return; }
    if (night) bedtime(daemon, crystal, world);
    else wakeUp(daemon, crystal, world);
  });

  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  let resizeQueued = false;
  window.addEventListener("resize", () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      const oldPx = world.px;
      measure();
      if (oldPx !== world.px) cats.forEach((c) => c.resize());
      cats.forEach((c) => { c.x = world.clampX(c.x); if (!c.perch) c.y = world.floorY; });
      if (mqReduce.matches) { place(); renderStill(); }
    });
  });

  mqReduce.addEventListener("change", () => { stop(); place(); renderStill(); start(); });

  window.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") world.pointerX = e.clientX; }, { passive: true });

  for (const cat of cats) {
    let cooldown = 0;
    const poke = (e) => {
      if (mqReduce.matches || performance.now() < cooldown) return;
      cooldown = performance.now() + 1500;
      world.pointerX = e.clientX;
      if (cat.anim === "curl") {
        cat.win.classList.remove("is-twitch");
        void cat.win.offsetWidth; // reinicia la animación CSS
        cat.win.classList.add("is-twitch");
      } else react(cat, world);
    };
    cat.el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !cat.dragging) poke(e); });

    // Levantarlo: mantén apretado y arrastra. Un toque sin moverse = "tocarlo".
    let down = null;
    cat.el.addEventListener("pointerdown", (e) => {
      if (mqReduce.matches) return;
      e.preventDefault();
      try { cat.el.setPointerCapture(e.pointerId); } catch {}
      down = { x: e.clientX, y: e.clientY };
    });
    cat.el.addEventListener("pointermove", (e) => {
      if (!down) return;
      if (!cat.dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) startDrag(cat);
      if (cat.dragging) {
        // lo agarras "del pescuezo": las patitas quedan debajo del puntero
        cat.x = Math.min(world.vw - world.catW * 0.5, Math.max(world.catW * 0.5, e.clientX));
        cat.y = Math.min(world.floorY, Math.max(world.catW, e.clientY + world.catW * 0.55));
      }
    });
    const up = (e) => {
      if (!down) return;
      down = null;
      if (cat.dragging) endDrag(cat);
      else if (e.type === "pointerup" && e.pointerType !== "mouse") poke(e);
      else if (e.type === "pointerup") react(cat, world);
    };
    cat.el.addEventListener("pointerup", up);
    cat.el.addEventListener("pointercancel", up);
  }

  function startDrag(cat) {
    cat.dragging = true;
    cat.rotation = 0;
    cat.el.classList.add("is-held");
    cat.interrupt({ type: "held" });
    if (cat.name === "crystal") cat.showBubble(lang === "es" ? "¡miau!" : "meow!");
    else cat.showBubble(cat.persona.grumbles[0]);
    if (night) world.showZ(false);
  }

  function endDrag(cat) {
    cat.dragging = false;
    cat.el.classList.remove("is-held");
    cat.hideBubble();
    // ¿Lo soltaste encima de una percha? Aterriza ahí; si no, cae al suelo.
    const perch = [...document.querySelectorAll("[data-cat-perch]")]
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width > world.catW && r.top > 72 && r.top < world.floorY - 4 && cat.x > r.left + 8 && cat.x < r.right - 8 && r.top >= cat.y - 24)
      .sort((a, b) => a.r.top - b.r.top)[0]?.el ?? null;
    const steps = [{ type: "drop", perch }, act.wait("sit", 0.6)];
    if (night) {
      cat.interrupt(...steps);
      // vuelve a acurrucarse con el otro
      setTimeout(() => night && bedtime(daemon, crystal, world), 900);
      return;
    }
    if (cat.name === "crystal") steps.push(act.wait("groom", 1.5)); // se acomoda el pelo, ofendida
    else steps.push(act.face(world.pointerX ?? cat.x), act.wait("stare", 1.6));
    if (!perch && world.nearEdge(cat)) steps.push(act.face(world.edgeX(cat)), act.climb());
    cat.interrupt(...steps);
  }

  // Botón de la bolita de estambre
  const yarnBtns = [...document.querySelectorAll("[data-cats-yarn]")];
  function applyYarn() {
    for (const b of yarnBtns) {
      b.setAttribute("aria-pressed", String(!!world.ball));
      const label = b.dataset[world.ball ? "labelRemove" : "labelGive"];
      if (label) { b.title = label; b.setAttribute("aria-label", label); }
    }
  }
  yarnBtns.forEach((b) => b.addEventListener("click", () => {
    if (hidden) { hidden = false; storage.set(false); applyHidden(); }
    if (world.ball) removeBall(); else spawnBall();
    applyYarn();
  }));

  // Botón(es) para ocultar/mostrar: cualquier elemento con data-cats-toggle
  const toggles = [...document.querySelectorAll("[data-cats-toggle]")];
  function applyHidden() {
    stage.hidden = hidden;
    for (const b of toggles) {
      b.setAttribute("aria-pressed", String(!hidden));
      const label = b.dataset[hidden ? "labelShow" : "labelHide"];
      if (label) b.title = label;
    }
    if (hidden) stop(); else start();
  }
  toggles.forEach((b) => b.addEventListener("click", () => { hidden = !hidden; storage.set(hidden); applyHidden(); }));

  // Solo en `npm run dev`: window.__cats para espiarlos desde la consola
  if (import.meta.env?.DEV) window.__cats = { daemon, crystal, world };
  applyYarn();

  place();
  renderStill();
  stage.classList.add("is-ready");
  applyHidden();
}
