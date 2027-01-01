// Ground, sky and camera choices for the kit pictures. Design review only:
// a world that uses a kit brings its own.
export const LOOKS = {
  watch: { ground: 0x7d8378, sky: 0xb4c3cb },
  refuge: { ground: 0x9a8f78, sky: 0xc9d0cc },
  lesson: { ground: 0x77805a, sky: 0xb9cfc6 },
  seat: { ground: 0x6a5f57, sky: 0xb3a596, sun: 0xffdcae },
};
// Eye x, y, z then target x, y, z.
export const VIEWS = {
  'night-watch-base': [[34, 16, 40, -4, 2, -4], [-20, 2.6, 24, -20, 3, -10]],
  'tidy-camp': [[-10, 9, 44, 2, 2, -4], [-11, 1.8, -3, 20, 2, -4]],
  'open-school': [[20, 14, 36, 0, 2, -10], [0, 2, 12, 0, 3, -30]],
  'last-seat': [[6, 5, 60, 0, 6, 20], [0, 2.4, 7, 0, 5, -20]],
};
