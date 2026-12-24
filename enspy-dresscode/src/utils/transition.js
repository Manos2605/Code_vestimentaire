import { flushSync } from "react-dom";

// Anime un changement d'écran (View Transitions). direction : "forward" | "back" | "sheet".
// Navigateur ancien ou « réduire les animations » : le changement est simplement immédiat.
export function transition(update, direction = "forward") {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) {
    update();
    return;
  }
  document.documentElement.dataset.nav = direction;
  const t = document.startViewTransition(() => flushSync(update));
  t.ready.catch(() => {}); // animation sautée (onglet masqué, enchaînement rapide) : sans conséquence
}
