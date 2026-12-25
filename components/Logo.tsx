import Image from "next/image";
import logo from "@/public/woc-logo-gold.png";

type Props = { width: number; className?: string; priority?: boolean };

export default function Logo({ width, className, priority }: Props) {
  return <Image src={logo} alt="Weekend of Code" width={width} height={Math.round((width * logo.height) / logo.width)} className={className} priority={priority} />;
}
