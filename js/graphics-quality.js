// Quality is a local graphics preference. Keep existing Low/Medium/High
// numeric values so stored settings keep their original meaning.
export const GRAPHICS_LABELS = Object.freeze(['Low', 'Medium', 'High', 'Ultra']);
export function graphicsLevel(value) {
  return Number.isInteger(value) && value >= 0 && value < GRAPHICS_LABELS.length ? value : 2;
}
