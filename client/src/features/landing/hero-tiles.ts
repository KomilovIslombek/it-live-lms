export interface HeroTile {
  glyph: string;
  color: string;
  size: number;
  position: [number, number, number];
  tilt: [number, number, number];
  speed: number;
}

export const heroTiles: HeroTile[] = [
  {
    glyph: "</>",
    color: "#3b82f6",
    size: 1.6,
    position: [0, 0.05, 0],
    tilt: [0.12, -0.32, 0.04],
    speed: 0.7,
  },
  {
    glyph: "JS",
    color: "#f5b82e",
    size: 1.0,
    position: [-1.75, 1.3, -0.6],
    tilt: [0.25, 0.4, -0.12],
    speed: 0.9,
  },
  {
    glyph: "UI",
    color: "#ec4899",
    size: 0.92,
    position: [1.8, 1.4, -0.4],
    tilt: [-0.2, -0.5, 0.15],
    speed: 1.05,
  },
  {
    glyph: "{ }",
    color: "#6366f1",
    size: 1.0,
    position: [-1.9, -1.2, 0.2],
    tilt: [-0.18, 0.55, 0.1],
    speed: 0.8,
  },
  {
    glyph: "Py",
    color: "#10b981",
    size: 0.88,
    position: [1.75, -1.25, 0.3],
    tilt: [0.22, -0.4, -0.1],
    speed: 1.15,
  },
  {
    glyph: "#",
    color: "#ef4444",
    size: 0.58,
    position: [0.25, 2.2, -1.2],
    tilt: [0.3, 0.2, 0.3],
    speed: 1.3,
  },
  {
    glyph: "SQL",
    color: "#0ea5e9",
    size: 0.66,
    position: [0.2, -2.15, -0.8],
    tilt: [-0.3, -0.25, -0.2],
    speed: 1.0,
  },
];

export const HERO_VIEW_HEIGHT = 6;
