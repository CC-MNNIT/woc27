import type { IconName } from "@/data/types";

const paths: Record<IconName, string> = {
  duel: "M4 20 17 7M20 20 7 7M17 7l1.5-3.5L20 5l-3 2M7 7 5.5 3.5 4 5l3 2M5 17l3 3M19 17l-3 3",
  cauldron:
    "M5 10h14M6 10c-2 4-1 9 3 10h6c4-1 5-6 3-10M8 20l-1 2M16 20l1 2M9 6h.01M13 3h.01M15 7h.01",
  orb: "M12 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14M9 8a3.5 3.5 0 0 1 3-2M7 21l2-5M17 21l-2-5M6 21h12",
  book: "M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1v14",
  compass: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M15.5 8.5l-2 5-5 2 2-5z",
  feather: "M20 4C11 4 6 9 6 18M20 4c0 8-5 13-12 12M4 21l3-4M10 12h6",
  star: "M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z",
  arrowUp: "M7 17 17 7M8 7h9v9",
  arrowDown: "M12 4v16M6 14l6 6 6-6",
  menu: "M3 8h18M3 16h18",
  close: "M6 6l12 12M18 6 6 18",
  linkedin: "M4 4h16v16H4zM8 11v5M8 8h.01M12 16v-5M12 13c0-3 4-3 4 0v3",
  instagram:
    "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M17 7h.01",
  github:
    "M9 21v-3c-4 1-5-2-6-2M15 21v-4c0-1 0-2-1-2 3 0 6-2 6-6 0-1 0-2-1-3V3l-4 2H9L5 3v3C4 7 4 8 4 9c0 4 3 6 6 6-1 0-1 1-1 2",
  discord:
    "M8 6C5 7 3 12 3 17c2 2 5 2 5 2l1-2M16 6c3 1 5 6 5 11-2 2-5 2-5 2l-1-2M7 16c3 2 7 2 10 0M8 7c3-1 5-1 8 0M9 12h.01M15 12h.01",
};

type Props = { name: IconName; size?: number; className?: string };

export default function Icon({ name, size = 18, className }: Props) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
