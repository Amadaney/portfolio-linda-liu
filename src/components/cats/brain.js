// El "cerebro": decide qué hace cada gato cuando se queda sin tareas.
// Las personalidades son solo números (pesos): mientras más alto, más
// probable. Para que Crystal maúlle más, sube "meow"; para que Daemon
// duerma menos, baja "sleep". No hace falta tocar nada más.

export const PERSONAS = {
  // Tranquilo y alerta: vigila (mira hacia el mouse), te mira feo y duerme mucho.
  daemon: {
    speed: 30, // px por segundo
    watcher: true, // sentado, voltea a mirar el puntero
    sit: 4, idle: 1, groom: 1.5, walk: 1.2, sleep: 2.5, meow: 0, perch: 0.5, down: 1.5, play: 0,
    yarn: 0.35, climb: 0.15, // la bolita casi no le interesa; trepar, menos
    grumbles: ["¬¬", "hmph.", "…"], // lo que "dice" cuando lo molestas
    wander: 160, // qué tan lejos camina de una vez
    sitTime: [4, 9], sleepTime: [12, 28],
    sleepyAfter: 20, // a partir de aquí (segundos despierto) el sueño pesa el doble
  },
  // Exploradora: se mueve más, trepa a las perchas, maúlla y busca jugar.
  crystal: {
    speed: 52,
    watcher: false,
    sit: 1.2, idle: 1, groom: 1, walk: 3, sleep: 0.25, meow: 1, perch: 2, down: 1.2, play: 1.6,
    yarn: 7, climb: 1.2, // ¡la bolita es lo máximo! y si está en un borde, intenta trepar
    wander: 420,
    sitTime: [2, 5], sleepTime: [6, 12],
    sleepyAfter: 120,
  },
};

const rand = (a, b) => a + Math.random() * (b - a);
const pickWeighted = (options) => {
  const total = options.reduce((s, [w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [w, fn] of options) if ((r -= w) <= 0) return fn;
  return options[options.length - 1][1];
};

// Acciones (lo que entiende cat.js)
export const act = {
  wait: (anim, dur, extra) => ({ type: "wait", anim, dur, ...extra }),
  walk: (x) => ({ type: "walk", x }),
  face: (to) => ({ type: "face", to }),
  jumpToPerch: (perch, offset) => ({ type: "jump", perch, offset }),
  jumpToFloor: (x) => ({ type: "jump", x }),
  hop: (dx) => ({ type: "hop", dx }),
  chase: () => ({ type: "chase" }),
  climb: () => ({ type: "climb" }),
  say: (text) => ({ type: "call", fn: (c) => c.showBubble(text) }),
  hush: () => ({ type: "call", fn: (c) => c.hideBubble() }),
  meow: () => ({ type: "meow" }),
  call: (fn) => ({ type: "call", fn }),
};

// ---------------------------------------------------------------------------
// De día
// ---------------------------------------------------------------------------
export function decide(cat, world) {
  const p = cat.persona;
  const other = cat.partner;
  const options = [];
  const add = (w, fn) => { if (w > 0) options.push([w, fn]); };

  // En una percha se relajan más: sentarse y acicalarse pesan el doble
  const calm = cat.perch ? 2 : 1;
  add(p.sit * calm, () => [act.wait("sit", rand(...p.sitTime))]);
  add(p.idle, () => [act.wait("idle", rand(1.5, 3))]);
  add(p.groom * calm, () => [act.wait("groom", rand(2.5, 4.5)), act.wait("sit", rand(1, 2))]);
  add(p.sleep * (cat.awakeFor > p.sleepyAfter ? 2 : 0.3), () => [act.wait("sleep", rand(...p.sleepTime)), act.wait("idle", 1.2)]);
  add(p.meow, () => [act.wait("sit", 0.4), act.meow()]);
  add(p.walk, () => [act.walk(world.randomX(cat, p.wander))]);

  if (cat.perch) {
    add(p.down, () => {
      const x = world.clampX(cat.x + cat.dir * world.px * 40);
      return [act.face(x), act.jumpToFloor(x)];
    });
  }
  const perch = world.pickPerch(cat);
  if (perch) {
    add(p.perch / calm, () => {
      const r = perch.getBoundingClientRect();
      // aterriza en un punto de la percha cerca de donde está (no al otro extremo)
      const lo = r.left + world.catW * 0.6, hi = Math.max(lo, r.right - world.catW * 0.6);
      const landX = Math.min(hi, Math.max(lo, cat.x + rand(-1, 1) * world.maxJumpX * 0.6));
      const offset = landX - r.left;
      // primero camina hasta quedar cerca, luego salta
      const near = cat.perch ? cat.x : world.clampX(landX + (cat.x < landX ? -1 : 1) * world.catW * 1.4);
      return [act.walk(near), act.face(landX), act.wait("sit", 0.5), act.jumpToPerch(perch, offset)];
    });
  }
  // Bolita de estambre en el suelo: Crystal va por ella casi siempre
  if (world.ball && !cat.perch) {
    add(p.yarn, () => [act.chase(), act.wait("idle", rand(0.3, 0.9))]);
  }
  // Cerca de un borde de la pantalla: intenta trepar la pared
  if (!cat.perch && world.nearEdge(cat)) {
    add(p.climb, () => [act.face(world.edgeX(cat)), act.climb(), act.wait("sit", rand(1, 2))]);
  }
  // Jugar: lo propone Crystal, si Daemon está cerca, en el suelo y no está ocupado
  if (other && !cat.perch && !other.perch && !other.isBusy() && Math.abs(other.x - cat.x) < world.vw * 0.6) {
    add(p.play, () => (other.isSleeping() ? wakeUpCall(cat, other, world) : play(cat, other, world)));
  }

  cat.do(...pickWeighted(options)());
}

// Crystal camina hasta Daemon, salta a su lado, él le da manotazos y
// terminan acicalándose juntos.
function play(cat, other, world) {
  const side = cat.x < other.x ? -1 : 1;
  const spot = world.clampX(other.x + side * world.catW * 0.85);
  let ready = false;
  other.interrupt(
    act.wait("sit", 10, { until: () => ready }),
    act.face(cat), act.wait("sit", 0.5),
    act.wait("swat", 0.3), act.wait("sit", 0.5), act.wait("swat", 0.3),
    act.wait("groom", rand(3, 4.5)), act.wait("sit", 2),
  );
  return [
    act.walk(spot),
    act.face(other),
    act.call(() => { ready = true; }),
    act.hop(-side * world.catW * 0.25), act.hop(side * world.catW * 0.25),
    act.hop(-side * world.catW * 0.25), act.hop(side * world.catW * 0.25),
    act.face(other),
    act.wait("groom", rand(3, 4.5)),
  ];
}

// Si Daemon duerme, Crystal le maúlla al oído y él abre un ojo con fastidio.
function wakeUpCall(cat, other, world) {
  const side = cat.x < other.x ? -1 : 1;
  return [
    act.walk(world.clampX(other.x + side * world.catW * 0.9)),
    act.face(other),
    act.meow(),
    act.call(() => { other.interrupt(act.wait("peek", 1.6), act.wait("sleep", rand(6, 12))); }),
    act.wait("sit", 1.5),
  ];
}

// ---------------------------------------------------------------------------
// Reacción al mouse o al toque
// ---------------------------------------------------------------------------
export function react(cat, world) {
  if (cat.anim === "curl") return; // dormidos en yin-yang: solo un respingo (CSS)
  if (cat.name === "crystal") {
    cat.interrupt(act.face(world.pointerX ?? cat.x), act.meow(), act.wait("sit", rand(1, 2)));
  } else if (cat.isSleeping()) {
    cat.interrupt(act.wait("peek", 1.8), act.wait("sleep", rand(8, 16)));
  } else {
    // Daemon: te mira feo y "refunfuña" en un globito
    const g = cat.persona.grumbles;
    cat.interrupt(act.face(world.pointerX ?? cat.x), act.say(g[Math.floor(Math.random() * g.length)]), act.wait("stare", 1.8), act.hush(), act.wait("sit", rand(2, 4)));
  }
}

// ---------------------------------------------------------------------------
// Noche y día
// ---------------------------------------------------------------------------
// Se juntan en el suelo y duermen acurrucados en forma de yin-yang.
export function bedtime(daemon, crystal, world) {
  const spot = world.bedX(daemon.perch ? crystal.x : daemon.x);
  const both = () => daemon.arrived && crystal.arrived;
  for (const cat of [daemon, crystal]) {
    cat.arrived = false;
    const steps = [];
    if (cat.perch) steps.push(act.face(spot), act.jumpToFloor(world.clampX(cat.x)));
    steps.push(
      act.walk(spot),
      act.call((c) => { c.arrived = true; }),
      act.wait("sit", Infinity, { until: both }),
      act.call((c) => { c.rotation = c.name === "daemon" ? -90 : 90; world.showZ(true); }),
      act.wait("curl", Infinity),
    );
    cat.interrupt(...steps);
  }
}

export function wakeUp(daemon, crystal, world) {
  world.showZ(false);
  for (const cat of [daemon, crystal]) {
    cat.rotation = 0;
    cat.awakeFor = 0;
  }
  daemon.interrupt(act.wait("idle", 1.4), act.wait("sit", rand(3, 5)));
  crystal.interrupt(act.wait("idle", 0.8), act.meow(), act.walk(world.randomX(crystal, 300)));
}

// Movimiento reducido: sentados y quietos (o acurrucados si es de noche).
export function stillPose(daemon, crystal, world, night) {
  world.showZ(night);
  const x = world.bedX(world.vw * 0.82);
  for (const cat of [daemon, crystal]) {
    cat.queue = []; cat.action = null; cat.perch = null;
    cat.y = world.floorY;
    cat.rotation = night ? (cat.name === "daemon" ? -90 : 90) : 0;
    cat.anim = night ? "curl" : "sit";
    cat.animT = 0;
  }
  daemon.x = x; crystal.x = night ? x : world.clampX(x + world.catW * 0.9);
  daemon.dir = 1;
  crystal.dir = night ? 1 : -1;
}
