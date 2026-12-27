import type { IconName } from "@/content/types";

const paths: Record<IconName, string> = {
  menu: "M3 8h18M3 16h18",
  close: "M6 6l12 12M18 6 6 18",
  back: "M21 11.6c-5.4 1-11.4.9-17.6.3M9.6 5.9c-1.5 2.6-3.5 4.6-6.2 6 2.7 1 4.8 3 6.5 5.8",
  forward: "M3 12.5c5.3-1.1 11.3-1 17.6-.4M14.2 6.3c1.6 2.5 3.7 4.5 6.4 5.8-2.6 1.1-4.8 3.2-6.2 6",
  sound: "M4 10v4h4l5 4V6L8 10zM16.5 9c1.6 1.7 1.6 4.3 0 6M19 6.5c3 3 3 8 0 11",
  mute: "M4 10v4h4l5 4V6L8 10zM16.5 9.5l5 5M21.5 9.5l-5 5",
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
