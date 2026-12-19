// Un gatito: su dibujo en pantalla, su posición y su lista de tareas.
//
// Idea clave (está explicada con calma en GUIA-GATOS.md): cada gato tiene una
// FILA DE ACCIONES (this.queue), por ejemplo [caminar a x=300, sentarse 4 s].
// En cada frame el gato avanza la acción actual; cuando termina, toma la
// siguiente. Si la fila se vacía, le pregunta a su "cerebro" (brain.js) qué
// hacer ahora. Así la máquina de estados es fácil de leer y de cambiar.

import { FRAME, ROWS, SHEET_WIDTH, SHEET_HEIGHT } from "./sprite-layout.js";

// Animaciones: qué fila del sprite sheet usan, en qué orden van los frames
// y a cuántos frames por segundo. Los números repetidos alargan una pose.
export const ANIMS = {
  idle: { row: "idle", seq: [0, 1, 0, 2, 0, 1, 0, 2, 3, 0], fps: 3 },
  walk: { row: "walk", seq: [0, 1, 2, 3, 4, 5], fps: 10 },
  sit: { row: "sit", seq: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 1, 0, 0, 2], fps: 2.5 },
  stare: { row: "sit", seq: [3], fps: 1 }, // "te mira feo"
  sleep: { row: "sleep", seq: [0, 1], fps: 0.9 },
  peek: { row: "sleep", seq: [2], fps: 1 }, // abre un ojo con fastidio
  groom: { row: "groom", seq: [0, 1, 0, 1, 2, 2, 3, 1], fps: 4 },
  swat: { row: "groom", seq: [2], fps: 1 }, // manotazo cuando juegan
  meow: { row: "meow", seq: [0, 1, 1, 1, 2, 2], fps: 5 },
  crouch: { row: "jump", seq: [0], fps: 1 },
  rise: { row: "jump", seq: [1], fps: 1 },
  fall: { row: "jump", seq: [2], fps: 1 },
  land: { row: "jump", seq: [3], fps: 1 },
  curl: { row: "curl", seq: [0, 1], fps: 0.8 },
};

const CROUCH = 0.22; // segundos agachado antes de saltar
const LAND = 0.16; // segundos en la pose de aterrizaje

export class Cat {
  /**
   * @param {object} o
   * @param {string} o.name      "daemon" | "crystal"
   * @param {string} o.sheet     ruta del PNG
   * @param {object} o.persona   personalidad (brain.js)
   * @param {object} o.world     datos compartidos: tamaño de pantalla, escala, etc.
   */
  constructor({ name, sheet, persona, world }) {
    this.name = name;
    this.persona = persona;
    this.world = world;
    this.queue = [];
    this.action = null;
    this.x = 0; // centro del gato, en px de la pantalla
    this.y = 0; // línea de las patas
    this.dir = 1; // 1 mira a la derecha, -1 a la izquierda
    this.perch = null; // elemento donde está parado (null = el suelo)
    this.perchOffset = 0;
    this.anim = "sit";
    this.animT = 0;
    this.awakeFor = 0; // segundos despierto (Daemon se duerme más mientras más pasa)
    this.rotation = 0; // solo para dormir en yin-yang
    this.partner = null;
    this.cache = {};

    // DOM: .cat (se mueve) > .cat-window (recorta un frame y se voltea) > img (el sheet completo)
    this.el = document.createElement("div");
    this.el.className = "cat";
    this.el.dataset.cat = name;
    this.win = document.createElement("div");
    this.win.className = "cat-window";
    this.img = document.createElement("img");
    this.img.className = "cat-sheet";
    this.img.src = sheet;
    this.img.alt = "";
    this.img.draggable = false;
    this.img.decoding = "async";
    this.bubble = document.createElement("span");
    this.bubble.className = "cat-bubble";
    this.win.append(this.img);
    this.el.append(this.win, this.bubble);
  }

  // ---------- tamaño ----------
  resize() {
    const { px } = this.world;
    const w = FRAME * px;
    this.el.style.width = this.el.style.height = `${w}px`;
    this.img.style.width = `${SHEET_WIDTH * px}px`;
    this.img.style.height = `${SHEET_HEIGHT * px}px`;
    this.cache = {}; // obliga a redibujar
  }

  // ---------- fila de acciones ----------
  do(...actions) { this.queue.push(...actions); return this; }
  // Borra todo lo pendiente (por ejemplo, cuando cambia el tema o lo tocan)
  interrupt(...actions) {
    if (this.action?.type === "warp") {
      // termina el "teletransporte" antes de hacer otra cosa
      this.perch = null;
      this.y = this.world.floorY;
      this.el.classList.remove("is-warping");
    }
    this.queue = [];
    this.action = null;
    this.hideBubble();
    if (this.anim === "walk" || this.isAirborne()) this.landNow();
    this.do(...actions);
    return this;
  }
  isAirborne() { return ["jump", "hop", "drop", "held", "climb"].includes(this.action?.type); }
  isSleeping() { return ["sleep", "curl", "peek"].includes(this.anim); }
  isBusy() { return this.queue.length > 0 || (this.action && this.action.type !== "wait"); }

  next() {
    this.action = this.queue.shift() || null;
    if (!this.action) return;
    this.action.t = 0;
    this.start(this.action);
  }

  start(a) {
    switch (a.type) {
      case "wait":
        this.play(a.anim);
        if (a.anim === "sleep" || a.anim === "curl") this.awakeFor = 0;
        break;
      case "walk":
        this.play("walk");
        break;
      case "face":
        this.faceTo(typeof a.to === "number" ? a.to : a.to.x);
        this.next();
        break;
      case "call":
        a.fn(this);
        this.action = null;
        break;
      case "meow":
        this.play("meow");
        this.showBubble(this.world.lang === "es" ? "¡miau!" : "meow!");
        break;
      case "jump":
      case "hop":
        this.play("crouch");
        a.x0 = this.x; a.y0 = this.y;
        break;
      case "warp":
        this.el.classList.add("is-warping");
        break;
      case "held": // lo tienen levantado: patitas colgando
        this.perch = null;
        this.play("fall");
        break;
      case "drop": // lo soltaron: cae con gravedad
        a.vy = 0;
        this.play("fall");
        break;
      case "chase": // persigue la bolita de estambre
        this.play("walk");
        break;
      case "climb": // intenta trepar la pared del borde
        this.play("crouch");
        a.y0 = this.y;
        break;
    }
  }

  // ---------- cada frame ----------
  update(dt) {
    this.followPerch();
    while (!this.action && this.queue.length) this.next();
    if (!this.action) {
      this.world.decide(this); // fila vacía: el cerebro decide qué sigue
      while (!this.action && this.queue.length) this.next();
    }
    const a = this.action;
    if (!a) return;
    a.t += dt;
    this.animT += dt;
    if (!this.isSleeping()) this.awakeFor += dt;

    switch (a.type) {
      case "wait":
        if (a.anim === "sit" && this.persona.watcher) this.faceTo(this.world.pointerX ?? this.x);
        // dur también sirve de límite cuando hay until (para no esperar para siempre)
        if ((a.until && a.until(this)) || a.t >= a.dur) this.done();
        break;
      case "walk": {
        const speed = this.persona.speed * this.world.speedScale;
        const d = a.x - this.x;
        const step = speed * dt;
        if (Math.abs(d) <= step) { this.x = a.x; this.done(); }
        else { this.x += Math.sign(d) * step; this.dir = Math.sign(d); }
        if (this.perch) this.perchOffset = this.x - this.perch.getBoundingClientRect().left;
        break;
      }
      case "meow":
        if (a.t > 1.3) { this.hideBubble(); this.done(); }
        break;
      case "jump":
      case "hop":
        this.updateJump(a);
        break;
      case "held":
        break; // la posición la pone el puntero (stage.js)
      case "drop":
        this.updateDrop(a, dt);
        break;
      case "chase":
        this.updateChase(a, dt);
        break;
      case "climb":
        this.updateClimb(a);
        break;
      case "warp":
        // se desvanece, aparece en el suelo y vuelve a verse
        if (a.t > 0.25 && !a.moved) {
          a.moved = true;
          this.perch = null;
          this.y = this.world.floorY;
          this.x = this.world.clampX(this.x);
          this.play("sit");
          this.el.classList.remove("is-warping");
        }
        if (a.t > 0.5) this.done();
        break;
    }
  }

  done() { this.action = null; }

  // Caída libre al soltarlo: aterriza en una percha (si lo soltaron encima) o en el suelo.
  updateDrop(a, dt) {
    const ty = a.perch ? a.perch.getBoundingClientRect().top + this.world.px : this.world.floorY;
    if (!a.landed) {
      a.vy += 2400 * dt;
      this.y += a.vy * dt;
      if (this.y < ty) return;
      a.landed = a.t;
      this.y = ty;
      this.perch = a.perch ?? null;
      if (this.perch) this.perchOffset = this.x - this.perch.getBoundingClientRect().left;
      this.play("land");
    }
    if (a.t - a.landed > LAND) this.done();
  }

  // Corre hacia la bolita y le da un manotazo cuando la alcanza.
  updateChase(a, dt) {
    const ball = this.world.ball;
    if (!ball || a.t > 7) { this.done(); return; }
    if (a.swatAt) {
      if (a.t - a.swatAt > 0.35) this.done();
      return;
    }
    const d = ball.x - this.x;
    const reach = this.world.catW * 0.42;
    if (Math.abs(d) <= reach && ball.y > this.y - this.world.catW * 0.9) {
      this.faceTo(ball.x);
      this.play("swat");
      a.swatAt = a.t;
      this.world.kickBall(this);
      return;
    }
    const speed = this.persona.speed * 2.6 * this.world.speedScale;
    this.play("walk");
    this.dir = Math.sign(d) || this.dir;
    this.x = this.world.clampX(this.x + Math.sign(d) * Math.min(Math.abs(d), speed * dt));
  }

  // "Intento de escalar": se para en dos patas contra la pared, sube un poquito,
  // se queda colgado y se resbala. Nunca lo logra (es parte del chiste).
  updateClimb(a) {
    const h = this.world.catW * 0.9;
    const t = a.t;
    if (t < 0.25) return; // agachado
    if (t < 0.8) { this.play("rise"); this.y = a.y0 - h * Math.sin(((t - 0.25) / 0.55) * Math.PI / 2); return; }
    if (t < 1.4) { this.play("rise"); this.y = a.y0 - h + Math.sin(t * 40) * 0.6; return; }
    if (t < 1.9) { this.play("fall"); this.y = a.y0 - h * (1 - (t - 1.4) / 0.5); return; }
    this.y = a.y0;
    this.play("land");
    if (t > 2.05) this.done();
  }

  // Salto con forma de arco (curva de Bézier cuadrática).
  updateJump(a) {
    const { world } = this;
    const flight = a.flight ?? (a.flight = a.type === "hop" ? 0.32 : 0.42 + Math.min(0.25, Math.abs(this.targetY(a) - a.y0) / 1600));
    if (a.t < CROUCH) return; // agachado, tomando impulso
    const p = Math.min(1, (a.t - CROUCH) / flight);
    const tx = this.targetX(a), ty = this.targetY(a);
    const h = a.type === "hop" ? 14 * world.px / 2 : Math.max(28, Math.abs(ty - a.y0) * 0.35) * world.jumpScale;
    const yc = Math.min(a.y0, ty) - h;
    this.dir = tx === a.x0 ? this.dir : Math.sign(tx - a.x0);
    if (p < 1) {
      this.x = a.x0 + (tx - a.x0) * p;
      this.y = (1 - p) ** 2 * a.y0 + 2 * (1 - p) * p * yc + p ** 2 * ty;
      this.play(p < 0.45 ? "rise" : "fall");
      return;
    }
    // aterrizó
    if (!a.landed) {
      a.landed = a.t;
      this.x = tx; this.y = ty;
      this.perch = a.perch ?? (a.type === "hop" ? this.perch : null);
      if (this.perch) this.perchOffset = this.x - this.perch.getBoundingClientRect().left;
      this.play("land");
    }
    if (a.t - a.landed > LAND) this.done();
  }
  targetX(a) {
    if (a.type === "hop") return a.x0 + a.dx;
    if (a.perch) return a.perch.getBoundingClientRect().left + a.offset;
    return a.x;
  }
  targetY(a) {
    if (a.type === "hop") return a.y0;
    if (a.perch) return a.perch.getBoundingClientRect().top + this.world.px;
    return this.world.floorY;
  }
  // Si salta en medio de algo que lo interrumpe, aterriza de una vez.
  landNow() {
    const a = this.action;
    if (a && (a.type === "jump" || a.type === "hop") && a.t >= CROUCH) {
      this.perch = a.perch ?? null;
      this.y = this.perch ? this.perch.getBoundingClientRect().top + this.world.px : this.world.floorY;
      if (this.perch) this.perchOffset = this.x - this.perch.getBoundingClientRect().left;
    }
  }

  // Si está en una percha, se mueve con ella al hacer scroll. Si la percha
  // sale de la pantalla, el gato "se teletransporta" al suelo con un fundido.
  followPerch() {
    if (!this.perch || this.isAirborne()) return;
    const r = this.perch.getBoundingClientRect();
    this.x = r.left + this.perchOffset;
    this.y = r.top + this.world.px;
    const out = r.width === 0 || r.top < 8 || r.top > this.world.vh - 8;
    if (out && this.action?.type !== "warp") this.interrupt({ type: "warp" });
  }

  faceTo(x) { if (Math.abs(x - this.x) > 4) this.dir = x > this.x ? 1 : -1; }

  play(name) {
    if (this.anim === name) return;
    this.anim = name;
    this.animT = 0;
  }

  frame() {
    const a = ANIMS[this.anim];
    // Dormidos juntos respiran al mismo ritmo: usan el reloj compartido
    const t = this.anim === "curl" ? this.world.clock : this.animT;
    const fps = this.anim === "walk" ? a.fps * this.world.speedScale : a.fps;
    return { row: ROWS[a.row].row, col: a.seq[Math.floor(t * fps) % a.seq.length] };
  }

  // ---------- globito ----------
  showBubble(text) {
    this.bubble.textContent = text;
    this.bubble.classList.add("is-on");
  }
  hideBubble() { this.bubble.classList.remove("is-on"); }

  // ---------- dibujar (solo transform) ----------
  render() {
    const { px, dpr } = this.world;
    const w = FRAME * px;
    const snap = (v) => Math.round(v * dpr) / dpr; // alinea a píxeles reales: nítido
    const tx = snap(this.x - w / 2), ty = snap(this.y - (FRAME - 1) * px);
    const { row, col } = this.frame();
    const c = this.cache;
    if (c.tx !== tx || c.ty !== ty) {
      this.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      c.tx = tx; c.ty = ty;
    }
    if (c.row !== row || c.col !== col || c.w !== w) {
      this.img.style.transform = `translate3d(${-col * w}px, ${-row * w}px, 0)`;
      c.row = row; c.col = col; c.w = w;
    }
    const flip = this.rotation ? `rotate(${this.rotation}deg)` : `scaleX(${this.dir})`;
    if (c.flip !== flip) { this.win.style.transform = flip; c.flip = flip; }
  }
}
