// Which part of the painting a screen shows. Painting units: 1920 x 1080, y down, water at 806.

export const WATER = 806;
const SPIRE = 62;

export type Camera = {
  /** The phone version of the painting, for screens taller than they are wide. */
  tall: boolean;
  /** CSS pixels per painting unit */
  scale: number;
  /** Top left corner of the screen, in painting units */
  x: number;
  y: number;
};

export const isTall = (width: number, height: number) => width < height * 1.05;

/** `lake` is how many pixels of water the text needs under the castle on a tall screen. */
export function camera(width: number, height: number, lake: number): Camera {
  if (isTall(width, height)) {
    const above = Math.max(height - lake, height * 0.4);
    // Fit the castle across, unless the menu would then cover its spire.
    const scale = Math.min(width / 748, (above - 84) / (WATER - SPIRE));
    return { tall: true, scale, x: 1366 - width / scale / 2, y: WATER - above / scale };
  }
  const scale = Math.max(width / 1880, height / 1056);
  // The castle stands on the right, so crop more from the left, and more water than sky.
  return { tall: false, scale, x: (1900 - width / scale) * 0.92, y: (1070 - height / scale) * 0.3 };
}

export const toScreen = (c: Camera, x: number, y: number) => [(x - c.x) * c.scale, (y - c.y) * c.scale] as const;
