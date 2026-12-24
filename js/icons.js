// One small drawn mark per item subcategory, coloured by the rarity class of whatever holds it (currentColor). Pure DOM.
const P = {
  stillblade: 'M4 20L15 9l4-6 2 2-6 4L4 20zM6 14l4 4', weapon: 'M3 8h16v4h-6l-2 7H7l2-7H3z', apparel: 'M8 4l4 3 4-3 5 4-3 3v10H6V11L3 8z', ship: 'M12 2l4 9 6 6-7-1-3 6-3-6-7 1 6-6z',
  medical: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', food: 'M3 11h18c0 6-4 9-9 9s-9-3-9-9zM8 8V4M12 8V3M16 8V4', drink: 'M6 4h12l-2 16H8zM7 10h10', utility: 'M8 2h8v4h2v15H6V6h2zM9 13h6',
  component: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', material: 'M4 16l4-10h8l4 10-8 4z', commodity: 'M3 7h18v13H3zM3 7l3-3h12l3 3M9 12h6', salvage: 'M12 3l2 3 4-1-1 4 4 3-4 2 1 5-5-2-2 4-3-4-4 2 1-5-3-3 4-2-1-4 4 1z',
  artifact: 'M12 2l7 7-7 13L5 9zM5 9h14', collectible: 'M12 3l3 6 6 1-4.500 4.500L18 21l-6-3-6 3 1.500-6.500L3 10l6-1z', trinket: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 9v6M9 12h6', quest: 'M7 3h10v18l-5-4-5 4z', outfit: 'M9 4a3 3 0 006 0l6 4-3 4-2-1v10H8V11l-2 1-3-4z', module: 'M5 5h14v14H5zM9 9h6v6H9zM2 9h3M2 15h3M19 9h3M19 15h3M9 2v3M15 2v3M9 19v3M15 19v3',
};
export function icon(def) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'ico'); svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', P[def?.kind === 'module' ? 'module' : def?.sub] || P.material); path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '1.6'); path.setAttribute('stroke-linejoin', 'round'); path.setAttribute('stroke-linecap', 'round');
  svg.appendChild(path); return svg;
}
