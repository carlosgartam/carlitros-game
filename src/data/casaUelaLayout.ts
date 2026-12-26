export interface NormalizedPoint {
  x: number
  y: number
}

export type Hitbox = readonly NormalizedPoint[]

const rectangle = (
  x: number,
  y: number,
  width: number,
  height: number,
): Hitbox => [
  { x, y },
  { x: x + width, y },
  { x: x + width, y: y + height },
  { x, y: y + height },
]

export const DEBUG_HITBOXES = false

export const SPAWN: NormalizedPoint = { x: 0.535, y: 0.925 }
export const UELA_CHELO_STATIONS = [
  { id: 'mesa', x: 0.46, y: 0.6 },
  { id: 'fogones', x: 0.48, y: 0.55 },
  { id: 'tabla-cortar', x: 0.36, y: 0.55 },
] as const
export const NINA_SPAWN: NormalizedPoint = { x: 0.42, y: 0.34 }

export const YARD_WALKABLE_AREA: Hitbox = [
  { x: 0.201, y: 0.127 },
  { x: 0.293, y: 0.121 },
  { x: 0.287, y: 0.137 },
  { x: 0.319, y: 0.151 },
  { x: 0.347, y: 0.174 },
  { x: 0.375, y: 0.192 },
  { x: 0.39, y: 0.194 },
  { x: 0.43, y: 0.19 },
  { x: 0.463, y: 0.174 },
  { x: 0.488, y: 0.15 },
  { x: 0.505, y: 0.132 },
  { x: 0.506, y: 0.138 },
  { x: 0.494, y: 0.16 },
  { x: 0.475, y: 0.182 },
  { x: 0.457, y: 0.205 },
  { x: 0.462, y: 0.228 },
  { x: 0.474, y: 0.249 },
  { x: 0.485, y: 0.271 },
  { x: 0.499, y: 0.294 },
  { x: 0.496, y: 0.317 },
  { x: 0.509, y: 0.341 },
  { x: 0.509, y: 0.364 },
  { x: 0.507, y: 0.374 },
  { x: 0.52, y: 0.397 },
  { x: 0.515, y: 0.42 },
  { x: 0.498, y: 0.44 },
  { x: 0.484, y: 0.446 },
  { x: 0.438, y: 0.448 },
  { x: 0.392, y: 0.446 },
  { x: 0.358, y: 0.438 },
  { x: 0.339, y: 0.43 },
  { x: 0.335, y: 0.41 },
  { x: 0.341, y: 0.392 },
  { x: 0.335, y: 0.374 },
  { x: 0.334, y: 0.355 },
  { x: 0.328, y: 0.334 },
  { x: 0.328, y: 0.323 },
  { x: 0.335, y: 0.293 },
  { x: 0.317, y: 0.275 },
  { x: 0.29, y: 0.26 },
  { x: 0.265, y: 0.244 },
  { x: 0.235, y: 0.232 },
  { x: 0.215, y: 0.215 },
  { x: 0.208, y: 0.193 },
  { x: 0.213, y: 0.159 },
  { x: 0.201, y: 0.13 },
]

export const YARD_GATE_PASSAGE = rectangle(0.45, 0.4, 0.08, 0.09)

export const YARD_POOP_CORNERS: NormalizedPoint[] = [
  { x: 0.38, y: 0.405 },
  { x: 0.49, y: 0.405 },
  { x: 0.34, y: 0.27 },
]

export const WALKABLE_AREAS: Hitbox[] = [
  YARD_WALKABLE_AREA,
  YARD_GATE_PASSAGE,
  rectangle(0.155, 0.45, 0.445, 0.235),
  rectangle(0.445, 0.665, 0.18, 0.325),
]

export const WALLS: Hitbox[] = [
  rectangle(0.105, 0.02, 0.035, 0.44),
  rectangle(0.595, 0.02, 0.03, 0.42),
  rectangle(0.105, 0.015, 0.52, 0.025),
  rectangle(0.105, 0.445, 0.345, 0.02),
  rectangle(0.58, 0.445, 0.045, 0.02),
  rectangle(0.53, 0.41, 0.05, 0.045),
  rectangle(0.14, 0.455, 0.02, 0.22),
  rectangle(0.59, 0.46, 0.02, 0.215),
  rectangle(0.14, 0.675, 0.305, 0.02),
  rectangle(0.445, 0.665, 0.018, 0.325),
  rectangle(0.607, 0.665, 0.018, 0.325),
  rectangle(0.445, 0.985, 0.045, 0.015),
  rectangle(0.575, 0.985, 0.05, 0.015),

  rectangle(0.135, 0.29, 0.145, 0.16),
  rectangle(0.13, 0.135, 0.08, 0.15),
  rectangle(0.16, 0.055, 0.13, 0.105),
  rectangle(0.49, 0.055, 0.105, 0.105),
  rectangle(0.505, 0.125, 0.075, 0.12),
  rectangle(0.515, 0.25, 0.075, 0.12),
  rectangle(0.53, 0.37, 0.065, 0.05),
  rectangle(0.463, 0.198, 0.052, 0.04),
  rectangle(0.47, 0.235, 0.06, 0.04),
  rectangle(0.15, 0.255, 0.135, 0.04),
  rectangle(0.285, 0.305, 0.045, 0.06),
  rectangle(0.36, 0.14, 0.08, 0.04),

  rectangle(0.16, 0.46, 0.30, 0.055),
  rectangle(0.385, 0.495, 0.075, 0.045),
  rectangle(0.155, 0.535, 0.075, 0.125),
  rectangle(0.17, 0.64, 0.105, 0.04),
  rectangle(0.27, 0.625, 0.18, 0.055),
]

export const TRIGGER_EXIT = rectangle(0.49, 0.95, 0.105, 0.04)
