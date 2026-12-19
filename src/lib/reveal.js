// Hace que los elementos con [data-reveal] entren suave cuando aparecen en
// pantalla. IntersectionObserver avisa cuando un elemento entra al viewport
// sin tener que escuchar el scroll (que es más pesado para el navegador).
export function initReveal() {
  // Solo el héroe hace su entrada al cargar. El resto de la página ya está
  // ahí: que cada bloque aparezca al bajar es una de las marcas de "web de IA".
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    if (!el.closest(".hero")) el.classList.add("is-visible");
  });
  const items = document.querySelectorAll(".hero [data-reveal]");
  if (!items.length) return;

  // Sin soporte o con movimiento reducido: mostrar todo de una vez.
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target); // entra una sola vez
      }
    },
    { rootMargin: "0px 0px -10% 0px" }
  );
  items.forEach((el) => observer.observe(el));
}
