// Permanent public activity for the Anchorage Control Tower. The exterior and
// floor geometry stay owned by districts.js and tower-floors.js respectively.
import { ui } from './ui.js';
import { addScene } from './tower-scenes.js';

const say = (name, sub, text) => ui.choose({ name, sub, text, opts: [{ t: 'Go on' }] });

addScene('anchorage-control-lobby', {
  id: 'anchorage-control-public',
  talk: {
    control_arrivals: () => say('Arrivals clerk', 'Anchorage Control', 'The Exchange is one lift stop up. Flight Services has the connected-world chart and contracts; the aviation lounge is at the top. Choose the terrace for a small-craft pickup.'),
  },
});

addScene('anchorage-control-operations', {
  id: 'anchorage-control-public',
  talk: {
    control_services: () => say('Tower controller', 'Flight Services', 'Use the chart for a route, or the board for live freight work. The street pads remain the arrival authority; the terrace is for a single small craft already in the captain’s service.'),
  },
});

addScene('anchorage-control-lounge', {
  id: 'anchorage-control-public',
  talk: {
    control_terrace: () => say('Aviation host', 'Control Tower lounge', 'The roof lift opens directly onto the aviation terrace. Call your spacecraft only when the pad is clear, board from the marked side, and use the lift again when you return.'),
  },
});
