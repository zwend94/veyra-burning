# Mobile notification lane correction

Actual portrait gameplay captures from Glassway and the Kharuun #124 work revealed a HUD credits chip covering the utility row and simultaneous important banner/feed overlap. The root cause is shared `.credits` title-dialog padding and independent absolute positioning of important/routine notification lanes. Mobile landscape flight utilities also occupied the radar's column.

The mobile-only credit row receives compact padding and a 60px radar; landscape flight utilities move beside the radar. A bounded flex lane reserves the actual announcement height and remaining routine feed space; cards that cannot fit are returned to the existing bounded queue, not expired unseen. Desktop routing, narrative contents, notification classification, 3-card limit/expiry, controls and saves are unchanged. No gameplay system or layout redesign.

Initial Node semantic-priority regression and code syntax pass. The new focused real DOM fixture checks 320×568, 390×844 and 430×932 and rotated dimensions, ground/flight/orbit, high wanted state and long credits, simultaneous routine and important messages, and true queued-card presence after banner dismissal. Hosted execution and visual inspection pending; not a physical-device or real-time FPS claim.
