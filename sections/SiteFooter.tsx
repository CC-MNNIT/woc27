import Icon from "@/components/Icon";
import { brand, socials } from "@/content/site";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <p>
          {brand.club}, {brand.place}
        </p>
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
