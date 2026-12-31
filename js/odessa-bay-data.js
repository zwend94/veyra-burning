// What is solid in Odessa's bay, apart from the district's own shell. Plain data,
// so the district builder and the room's dressing read one list and import nothing.

// Solid volumes in bay metres [x, z, width, depth, y0, y1]; the open front faces +z.
// The first eleven are the footprints the bay has always had, so paths and saved
// positions meet the same walls. The rest stand against walls, off the walk line.
export const ODESSA_BAY_SOLIDS = Object.freeze([
  [-6, -3, 3.4, 4.9, 0, 2.5], [8, -5, 3.4, 4.9, 0, 1.9], [0, -10.6, 14, 1.2, 0, 1], [4.5, 2.5, 1.6, .9, 0, 1],
  [-12.5, 6, .8, .8, 0, 1.2], [-12.5, 7.2, .8, .8, 0, 1.2], [-12.5, -8, .8, .8, 0, 1.2], [12.5, 5, .8, .8, 0, 1.2],
  [12, -.4, 1.3, 2.5, 0, 1.3], [12, -1, .8, .8, 1.3, 2.1],
  [-10.6, -11, 3.8, .8, 0, 3], [10.6, -11, 3.8, .8, 0, 3], [-12.9, -6.1, .9, 3, 0, 1.1], [-12.6, -2.2, 1.1, 3.1, 0, 1.5],
  [-12.7, 1, .9, .75, 0, 2.2], [-12.75, 3.1, .9, 1.6, 0, 1.2], [-12.95, 4.95, .6, 1.1, 0, 1.25], [-12.85, 9, .75, .85, 0, 1.55],
  [.6, -6.6, 1.6, 1.6, 0, 1.05], [3.15, -6.9, 1.4, .65, 0, 1.4], [13.05, -9.4, .75, 2.6, 0, 3], [13.05, -3.6, .65, .95, 0, 1.9],
  [13, 2.3, .75, 1.5, 0, .85], [12.85, 3.95, .6, .85, 0, .6], [-8.9, -.6, .45, .7, 0, .65],
].map(Object.freeze));

// Where the player stands to use each counter. The room adds the label and action.
export const ODESSA_BAY_COUNTERS = Object.freeze({ bench: [-2.4, -9.1], stores: [11.9, -6.5], projector: [.6, -5], stones: [-11.8, 5], barge: [11.9, 2.3] });
// The posts the district already had here, and the door on the right-hand wall.
export const ODESSA_BAY_POSTS = Object.freeze({ odessa: [1, 7], garage: [1, 9], nodes: [[1, 10], [0, 15]], door: [12.2, 10] });
