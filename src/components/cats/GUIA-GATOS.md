# Guía rápida: cómo piensan los gatitos

1. **`Cats.astro`** monta todo: estilos, el botón de la patita y llama a `initCats()` de `stage.js`.
2. **`stage.js`** (el escenario) crea a los dos gatos y corre un bucle con `requestAnimationFrame`. En cada vuelta: lee posiciones → `cat.update()` → `cat.render()` (solo cambia `transform`). Se pausa con la pestaña oculta, con el botón (guardado en `localStorage`) y con movimiento reducido (quedan quietos). Escucha `themechange`: luna → `bedtime()`, sol → `wakeUp()`.
3. **`cat.js`** (un gato) tiene una **fila de acciones**, por ejemplo `[caminar a x=300, sentarse 4 s]`. Hace la primera; cuando termina pasa a la siguiente. Acciones: `wait` (una pose un tiempo), `walk`, `jump` (a percha o suelo), `hop` (saltito al jugar), `meow`, `face`, `call`.
4. **`brain.js`** (el cerebro): si la fila queda vacía, `decide()` elige la siguiente con **pesos** de la personalidad (`PERSONAS`). Sube un número y esa conducta sale más. `react()` es lo que pasa al tocarlos; `play()`, `bedtime()` y `wakeUp()` son escenas de los dos.
5. **Perchas:** pon `data-cat-perch` en cualquier elemento; los gatos se paran en su borde de arriba. Si la percha sale de la pantalla, el gato reaparece en el suelo.
6. **Depurar:** en `npm run dev`, escribe `__cats` en la consola del navegador.
7. **Botón propio:** `<Cats toggle={false} />` y cualquier `<button data-cats-toggle data-label-hide="…" data-label-show="…">`.
8. **Jugar con ellos (18 dic):** pasar el mouse → Crystal maúlla, Daemon te mira feo con un globito ("¬¬", "hmph.", "…"). Mantener apretado y arrastrar → los levantas (acción `held`); al soltarlos caen (`drop`) en la percha que haya debajo o al suelo. Botón de la bolita (junto a la patita) → `world.ball`; Crystal la persigue (`chase`, peso `yarn`), Daemon solo le da un manotazo si le llega rodando. Cerca de un borde intentan trepar (`climb`, peso `climb`). La bolita también se agarra y se lanza.
