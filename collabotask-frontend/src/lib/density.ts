// ADR-061 §5: Coarse on a coarse pointer, Fine otherwise. No attribute means Fine.
type Override = "fine" | "coarse" | null;

let override: Override = null;
let listening = false;

const query = () => window.matchMedia("(pointer: coarse)");

// The one rule: the override if there is one, otherwise the pointer.
function update() {
  const coarse = override === null ? query().matches : override === "coarse";
  const root = document.documentElement;
  if (coarse) root.dataset.density = "coarse";
  else delete root.dataset.density;
}

export function applyDensity() {
  if (!listening) {
    listening = true;
    // A tablet's keyboard attached or removed flips the pointer type.
    query().addEventListener("change", update);
  }
  update();
}

// For the gallery's switch. null hands control back to the pointer.
export function setDensityOverride(next: Override) {
  override = next;
  update();
}
