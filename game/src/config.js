// Tuning constants for The Unstuffed: every number the game is balanced on lives here, so the
// stages, the characters and the HUD all read from one place.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;

/** The playable floor inside the wallpaper; the HUD sits in the band above it. */
export const ROOM = { x: 40, y: 104, w: 1200, h: 580 };
export const HUD_HEIGHT = 104;

export const PLAYER = {
  walk: 208,
  sprint: 318,
  accel: 2600,
  turnRate: 12,
  radius: 15,
  staminaMax: 100,
  staminaDrain: 34,
  staminaRegen: 21,
  staminaDelay: 0.55,
  hopTime: 0.46,
  hopHeight: 26,
  hopCooldown: 0.14,
  invuln: 1.2,
  hideReach: 78,
  catchRadius: 31,
};

export const FARMER = {
  radius: 17,
  patrol: 96,
  turnRate: 7.5,
  reaction: 0.18,
  loseSight: 0.6,
  searchRadius: 96,
  flushPause: 0.55,
  hearSprint: 205,
  closeSee: 96,
  cornerAngle: 0.85,
  cornerLead: 58,
};

export const GOBBLE = {
  cooldown: 6,
  reach: 1400,
};

export const SCORE = {
  corn: 100,
  goldenCorn: 300,
  stage: 250,
  heart: 200,
  timeBase: 1200,
  timeRate: 12,
  timeMin: 150,
};

export const BEST_KEY = 'unstuffedBestScore';
export const MUTE_KEY = 'unstuffedMuted';

/** Where the four screenshot scenes point; kept beside the tuning they stage. */
export const SHOT_SEED = 7;
