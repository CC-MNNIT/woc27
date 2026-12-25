import Image from "next/image";
import logo from "@/public/woc-logo-gold.png";
import { brand } from "@/data/site";

type Props = { width: number; className?: string; priority?: boolean };

export default function Logo({ width, className, priority }: Props) {
  return <Image src={logo} alt={brand.name} width={width} height={Math.round((width * logo.height) / logo.width)} className={className} priority={priority} />;
}
