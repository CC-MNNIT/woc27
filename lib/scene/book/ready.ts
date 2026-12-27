import { HAS_ROOM } from "./when";

/** The pictures of the 3D book */
export const PICTURES = ["room", "desk", "leather", "paper", "edge", "fold", "props", "script"] as const;
export type Picture = (typeof PICTURES)[number];

/** What the flat book shows first */
const FLAT = ["desk", "cover", "paper", "edge", "tower", "rule", "dab", "sprig"];

const files = new Map<Picture, Promise<Blob>>();
let flat: HTMLImageElement[] | null = null;

async function download(name: Picture) {
  const response = await fetch(`/book/${name}.webp`);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return response.blob();
}

/** Downloaded once, and kept: together they are smaller than one photo. */
function file(name: Picture) {
  let found = files.get(name);
  if (!found) {
    files.set(name, (found = download(name)));
    found.catch(() => files.delete(name)); // so that it is tried again
  }
  return found;
}

export const bookPicture = async (name: Picture) => createImageBitmap(await file(name), { premultiplyAlpha: "premultiply" });

/** Someone is in the library, so the book may be opened next: get everything it needs. */
export function getBookReady() {
  if (matchMedia(HAS_ROOM).matches) {
    void import("./scene").catch(() => {});
    PICTURES.forEach((name) => file(name).catch(() => {}));
  } else {
    flat ??= FLAT.map((name) => Object.assign(new Image(), { src: `/book/${name}.webp` }));
  }
}
