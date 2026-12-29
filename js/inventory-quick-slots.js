// Effective quick controls are derived, not a save mutation. An automatic
// first slot must never duplicate a manually assigned remedy in slots 2/3.
export function resolveQuickSlots(mode, stored, count) {
  const used = new Set(), slots = [0, 1, 2].map(i => {
    const id = stored?.[i] || '';
    if (!id || used.has(id)) return '';
    used.add(id); return id;
  });
  if (!slots[0]) {
    const candidates = (mode === 'foot' ? ['medkit', 'stim'] : ['repair_kit']).filter(id => !used.has(id));
    slots[0] = candidates.find(id => count(id) > 0) || candidates[0] || '';
  }
  return slots;
}
