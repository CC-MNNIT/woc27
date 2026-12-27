import Icon from "@/components/Icon";
import { brand, socials } from "@/content/site";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      {/* At the end of the home page the lamplighter rests on the shore, his flame out. styles/sunrise.css */}
      <div className="shore-rest" aria-hidden="true">
        {/* oxlint-disable nextjs/no-img-element -- already sized and compressed */}
        <img src="/art/shore-man.webp" alt="" loading="lazy" decoding="async" />
        <img className="shore-tail" src="/art/shore-tail.webp" alt="" loading="lazy" decoding="async" />
        {/* oxlint-enable nextjs/no-img-element */}
      </div>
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
