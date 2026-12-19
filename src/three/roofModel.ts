import * as THREE from 'three';

/*
 * Shared model for the roof designer: geometry of the south-facing roof, panel slots,
 * a simple Ahmedabad-like sun path, tree shading, and yield maths. Used by both the
 * WebGL scene and the DOM stats so they always agree.
 */

export const PANEL_KWP = 0.545; // 545 Wp module
export const UNITS_PER_KWP = 1460; // kWh per kWp per year in Gujarat
export const TARIFF = 7.5; // ₹ per unit (residential)
export const GRID_CO2 = 0.72; // kg CO2 per kWh (CEA)
export const SHADE_RETAIN = 0.2; // fraction of output a shaded panel still produces

export const COLS = 6;
export const ROWS = 2;
export const PANEL_W = 0.64;
export const PANEL_D = 0.78;
export const GAP = 0.05;

export const HOUSE = { w: 4, h: 2, d: 3 };
export const ROOF_PITCH = THREE.MathUtils.degToRad(25);
export const ROOF_RISE = (HOUSE.d / 2) * Math.tan(ROOF_PITCH);
/** centre of the south (front, +z) roof slope */
export const ROOF_POS = new THREE.Vector3(0, HOUSE.h + ROOF_RISE / 2, HOUSE.d / 4);
export const ROOF_NORMAL = new THREE.Vector3(0, Math.cos(ROOF_PITCH), Math.sin(ROOF_PITCH));

export const TREE = { center: new THREE.Vector3(3.4, 2.9, 2.2), radius: 1.15, trunk: 1.9 };

export type Slot = { i: number; x: number; z: number; world: THREE.Vector3 };

/** Slot centres in roof-local space (x across, z down-slope) and in world space. */
export const SLOTS: Slot[] = (() => {
  const out: Slot[] = [];
  const lift = 0.07;
  const c = Math.cos(ROOF_PITCH);
  const s = Math.sin(ROOF_PITCH);
  for (let r = 0; r < ROWS; r++) {
    for (let col = 0; col < COLS; col++) {
      const x = (col - (COLS - 1) / 2) * (PANEL_W + GAP);
      const z = (r - (ROWS - 1) / 2) * (PANEL_D + GAP);
      const world = new THREE.Vector3(x, lift * c - z * s, lift * s + z * c).add(ROOF_POS);
      out.push({ i: out.length, x, z, world });
    }
  }
  return out;
})();

export const HOUR_MIN = 6;
export const HOUR_MAX = 18;

/** Unit vector towards the sun. East (+x) at sunrise, high in the south (+z side) at noon. */
export function sunDirection(hour: number, out = new THREE.Vector3()) {
  const th = ((hour - HOUR_MIN) / (HOUR_MAX - HOUR_MIN)) * Math.PI;
  return out.set(Math.cos(th), Math.sin(th) * 0.9, 0.55).normalize();
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Relative irradiance (0..1) on the roof plane for a sun direction. */
export function irradiance(dir: THREE.Vector3) {
  return Math.max(0, dir.dot(ROOF_NORMAL)) * smooth(0.02, 0.25, dir.y);
}

const oc = new THREE.Vector3();
/** True if the tree canopy blocks the line from this slot towards the sun. */
export function isShaded(slot: Slot, dir: THREE.Vector3) {
  oc.copy(slot.world).sub(TREE.center);
  const b = oc.dot(dir);
  const c = oc.lengthSq() - TREE.radius * TREE.radius;
  const disc = b * b - c;
  if (disc <= 0) return false;
  return -b - Math.sqrt(disc) > 0; // canopy lies in front of the panel, towards the sun
}

/** Share of each slot's unshaded daily energy it actually receives (1 = never shaded). */
export const SLOT_FACTOR: number[] = (() => {
  const dir = new THREE.Vector3();
  return SLOTS.map((slot) => {
    let ideal = 0;
    let real = 0;
    for (let h = HOUR_MIN; h <= HOUR_MAX; h += 0.25) {
      sunDirection(h, dir);
      const irr = irradiance(dir);
      ideal += irr;
      real += irr * (isShaded(slot, dir) ? SHADE_RETAIN : 1);
    }
    return ideal > 0 ? real / ideal : 1;
  });
})();

/** Slot indices from best to worst annual yield; used to auto-fill. */
export const SLOT_RANK = SLOTS.map((s) => s.i).sort((a, b) => SLOT_FACTOR[b] - SLOT_FACTOR[a]);

export function summarize(filled: boolean[], hour: number) {
  const dir = sunDirection(hour);
  const irr = irradiance(dir);
  let count = 0;
  let factorSum = 0;
  let liveW = 0;
  let shadedNow = 0;
  filled.forEach((on, i) => {
    if (!on) return;
    count++;
    factorSum += SLOT_FACTOR[i];
    const shaded = isShaded(SLOTS[i], dir);
    if (shaded && irr > 0) shadedNow++;
    liveW += PANEL_KWP * 1000 * irr * 0.85 * (shaded ? SHADE_RETAIN : 1);
  });
  const kwp = count * PANEL_KWP;
  const units = factorSum * PANEL_KWP * UNITS_PER_KWP;
  return {
    count,
    kwp,
    liveW,
    peakW: kwp * 1000 * 0.85,
    units,
    savings: units * TARIFF,
    co2: (units * GRID_CO2) / 1000,
    shadeLoss: count ? 1 - factorSum / count : 0,
    shadedNow,
  };
}

export function formatHour(h: number) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${suffix}`;
}
