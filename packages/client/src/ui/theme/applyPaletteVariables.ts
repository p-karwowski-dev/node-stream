import { relationColours } from "../../palette/relationColours.js";
export function applyPaletteVariables(root: HTMLElement): void {
  root.style.setProperty("--colour-own", relationColours.own);
  root.style.setProperty("--colour-enemy", relationColours.enemy);
  root.style.setProperty("--colour-rogue", relationColours.unowned);
}
