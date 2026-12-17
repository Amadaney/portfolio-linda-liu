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
    cats.forEach((c) => c.render());
    if (night) placeZ();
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
      if (e.type === "pointerenter" && e.pointerType !== "mouse") return;
      if (mqReduce.matches || performance.now() < cooldown) return;
      cooldown = performance.now() + 1500;
      world.pointerX = e.clientX;
      if (cat.anim === "curl") {
        cat.win.classList.remove("is-twitch");
        void cat.win.offsetWidth; // reinicia la animación CSS
        cat.win.classList.add("is-twitch");
      } else react(cat, world);
    };
    cat.el.addEventListener("pointerenter", poke);
    cat.el.addEventListener("pointerdown", poke);
  }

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

  place();
  renderStill();
  stage.classList.add("is-ready");
  applyHidden();
}
