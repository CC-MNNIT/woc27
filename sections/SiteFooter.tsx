import Link from "next/link";
import Icon from "@/components/Icon";
import { brand, footer, socials } from "@/data/site";

export default function SiteFooter() {
  return (
    <footer className="place flex flex-wrap items-center gap-x-8 gap-y-4 !py-12">
      <p className="mr-auto">
        {brand.club}, {brand.place}
      </p>
      <nav aria-label={footer.label} className="flex flex-wrap gap-x-8 gap-y-2">
        {footer.links.map((link) => (
          <Link key={link.href} href={link.href} className="underline">
            {link.label}
          </Link>
        ))}
      </nav>
      <ul className="flex gap-2">
        {socials.map((social) => (
          <li key={social.href}>
            <a href={social.href} aria-label={social.label} className="grid size-11 place-items-center">
              <Icon name={social.icon} size={24} />
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
