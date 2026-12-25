import Link from "next/link";
import Icon from "@/components/Icon";
import { brand, footer, socials } from "@/data/site";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <p>
          {brand.club}, {brand.place}
        </p>
        <nav aria-label={footer.label}>
          {footer.links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <ul>
          {socials.map((social) => (
            <li key={social.href}>
              <a href={social.href} aria-label={social.label}>
                <Icon name={social.icon} size={24} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
