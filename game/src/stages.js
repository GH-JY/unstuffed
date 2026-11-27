// The three rooms of Thanksgiving morning, as data: floor, furniture, hiding places, corn, the
// farmer's route, the exit, and which hazards wake up in each room. Each stage escalates the room,
// the hazards and the farmer.
import { ROOM } from './config.js';

function hide(kind, x, y, w, h, peekX, peekY) {
  return { kind, x, y, w, h, peekX, peekY, cx: x + w / 2, cy: y + h / 2 };
}

function corn(x, y, golden = false) {
  return { x, y, golden };
}

export const STAGES = [
  {
    id: 'farmyard',
    name: 'The Farmyard',
    number: 1,
    tagline: 'Out of the yard before the gate swings shut',
    floor: 'grass',
    farmer: {
      name: 'Bram',
      patrolSpeed: 92,
      chaseSpeed: 262,
      visionRange: 305,
      visionHalf: 0.56,
      reaction: 0.2,
      searchTime: 4.8,
    },
    start: { x: 170, y: 590 },
    farmerStart: { x: 640, y: 210, facing: Math.PI / 2 },
    exit: { x: 1192, y: 322, w: 38, h: 122, label: 'GATE', sign: true },
    hides: [
      hide('hay', 360, 270, 100, 66, 410, 350),
      hide('hay', 830, 520, 100, 66, 880, 600),
      hide('hay', 1010, 250, 100, 66, 1060, 330),
      hide('bush', 190, 430, 90, 70, 235, 514),
    ],
    solids: [
      { kind: 'crate', x: 650, y: 140, w: 72, h: 72 },
      { kind: 'crate', x: 1080, y: 552, w: 80, h: 80 },
      { kind: 'trough', x: 520, y: 600, w: 120, h: 44 },
    ],
    corn: [corn(280, 220), corn(600, 360), corn(760, 300), corn(930, 180, true), corn(700, 470), corn(420, 600)],
    patrol: [
      [220, 200], [500, 180], [760, 200], [1040, 220], [1090, 420],
      [820, 440], [520, 480], [250, 560],
    ],
    pumpkins: { every: [1.9, 3.1], speed: [150, 220], warn: 0.85, lanes: [300, 780, 1000] },
    decor: {
      tufts: [[120, 180], [300, 380], [520, 300], [700, 640], [880, 380], [1150, 180], [980, 600], [480, 120], [1120, 620], [240, 640]],
      flowers: [[330, 520], [720, 180], [1180, 520], [560, 240]],
    },
  },
  {
    id: 'farmhouse',
    name: 'The Farmhouse',
    number: 2,
    tagline: 'Mind the chairs, and the farmer with the quick ears',
    floor: 'wood',
    farmer: {
      name: 'Cobb',
      patrolSpeed: 104,
      chaseSpeed: 276,
      visionRange: 315,
      visionHalf: 0.58,
      reaction: 0.15,
      searchTime: 3.9,
    },
    start: { x: 150, y: 600 },
    farmerStart: { x: 1000, y: 210, facing: Math.PI },
    exit: { x: 1188, y: 552, w: 46, h: 112, label: 'DOOR' },
    hides: [
      hide('table', 280, 330, 180, 76, 370, 420),
      hide('table', 850, 390, 180, 76, 940, 480),
    ],
    solids: [
      { kind: 'wall', x: 640, y: 160, w: 36, h: 240 },
      { kind: 'wall', x: 640, y: 520, w: 36, h: 140 },
      { kind: 'fireplace', x: 1030, y: 140, w: 140, h: 70 },
      { kind: 'sofa', x: 140, y: 160, w: 88, h: 180 },
    ],
    corn: [corn(500, 180), corn(380, 250), corn(780, 260), corn(560, 610), corn(1100, 490), corn(720, 460, true)],
    patrol: [
      [220, 260], [520, 190], [560, 470], [700, 470], [980, 220], [1090, 380],
      [1020, 560], [760, 600], [700, 480], [600, 480], [360, 560], [300, 380],
    ],
    chairs: { every: [1.9, 2.9], speed: [210, 260], warn: 0.75, lanes: [250, 500, 600] },
    pots: { every: [2.1, 3.3], warn: 0.95 },
    decor: {
      windows: [[160, 140], [420, 140], [860, 140]],
      rug: { x: 470, y: 380, w: 260, h: 190 },
    },
  },
  {
    id: 'kitchen',
    name: 'The Kitchen',
    number: 3,
    tagline: 'Past the oven, past the knives, out the back door',
    floor: 'checker',
    farmer: {
      name: 'Cobb',
      patrolSpeed: 110,
      chaseSpeed: 284,
      visionRange: 325,
      visionHalf: 0.6,
      reaction: 0.13,
      searchTime: 3.6,
    },
    start: { x: 150, y: 600 },
    farmerStart: { x: 980, y: 190, facing: Math.PI },
    exit: { x: 1190, y: 356, w: 42, h: 116, label: 'BACK DOOR' },
    hides: [
      hide('counter', 520, 290, 190, 74, 615, 382),
      hide('counter', 260, 150, 180, 70, 350, 238),
      hide('counter', 880, 540, 200, 76, 980, 634),
    ],
    solids: [
      { kind: 'stove', x: 60, y: 440, w: 110, h: 96, jet: 'a' },
      { kind: 'stove', x: 700, y: 120, w: 120, h: 84, jet: 'b' },
      { kind: 'fridge', x: 1060, y: 150, w: 90, h: 150 },
    ],
    corn: [corn(300, 600), corn(450, 470), corn(640, 220), corn(900, 300), corn(1080, 600), corn(760, 620, true)],
    patrol: [
      [200, 200], [420, 300], [600, 600], [800, 420], [1040, 420],
      [1000, 250], [880, 180], [600, 180],
    ],
    // Three short jets in front of the left oven: a telegraphed gauntlet rather than one long beam.
    fires: [
      { x: 176, y: 470, w: 100, h: 36, period: 3.8, offset: 0.0, warn: 0.9, on: 1.0, jet: 'a' },
      { x: 342, y: 470, w: 100, h: 36, period: 3.8, offset: 0.32, warn: 0.9, on: 1.0, jet: 'a' },
      { x: 508, y: 470, w: 100, h: 36, period: 3.8, offset: 0.64, warn: 0.9, on: 1.0, jet: 'a' },
    ],
    knives: { every: [1.5, 2.4], speed: [520, 610], warn: 0.75 },
    decor: {
      checker: true,
      hangingPots: [[900, 140], [960, 140], [1020, 140]],
    },
  },
];

/** A fresh runtime copy of a stage: no sharing between runs, and every hide knows where to peek. */
export function buildStage(index) {
  const def = STAGES[index];
  const walls = [
    { x: -60, y: -60, w: ROOM.w + 120, h: ROOM.y + 60 },
    { x: -60, y: ROOM.y + ROOM.h, w: ROOM.w + 120, h: 120 },
    { x: -60, y: ROOM.y, w: ROOM.x + 60, h: ROOM.h },
    { x: ROOM.x + ROOM.w, y: ROOM.y, w: 120, h: ROOM.h },
  ];
  const hides = def.hides.map((spot) => ({ ...spot }));
  const solids = def.solids.map((prop) => ({ ...prop }));
  return {
    def,
    index,
    name: def.name,
    number: def.number,
    walls,
    hides,
    solids,
    occluders: [...walls, ...solids, ...hides],
    corn: def.corn.map((cob, i) => ({
      ...cob,
      phase: i * 1.7,
      spin: (i % 3) * 0.18 - 0.18,
      taken: false,
    })),
    route: def.patrol.map(([x, y]) => [x, y]),
    exit: { ...def.exit },
    exitX: def.exit.x - 10,
    exitY: def.exit.y + def.exit.h / 2,
  };
}
