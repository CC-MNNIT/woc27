import type { EventId } from "@/content/types";
import type { Box, Room } from "./types";

type Painted = {
  room: Room;
  /** Something in the painting that can be clicked, in painting units */
  spot?: Box;
};

// Each room loads only when it is about to be shown.
export const ROOMS: Record<EventId, () => Promise<Painted>> = {
  devjam: async () => ({ room: (await import("./devjam")).devjam }),
  codestart: async () => ({ room: (await import("./codestart")).codestart }),
  turing: async () => {
    const { turing, book } = await import("./turing");
    return { room: turing, spot: book };
  },
};
