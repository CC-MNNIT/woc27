import type { IconName } from "@/data/types";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";
const socials: { label: string; href: string; icon: IconName }[] = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/computer-coding-club-mnnit/",
    icon: "linkedin",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/weekend.of.code.mnnit/",
    icon: "instagram",
  },
  { label: "GitHub", href: "https://github.com/CC-MNNIT/", icon: "github" },
  {
    label: "Discord",
    href: "https://discord.com/invite/kdmEqqGjgC",
    icon: "discord",
  },
];
export default function Invitation() {
  return (
    <>
      <section className="invitation section-pad" id="register">
        <div className="invitation-frame">
          <Icon name="feather" size={34} className="invitation-mark" />
          <span className="eyebrow">
            <i /> THE OWL POST <i />
          </span>
          <h2>
            Your next chapter
            <br />
            <em>is waiting.</em>
          </h2>
          <p>
            Registrations and the official WOC 10.0 rulebook will be announced
            soon. Keep an eye on the skies.
          </p>
          <p className="button button-disabled">Registration opens soon</p>
        </div>
      </section>
      <footer className="footer">
        <div className="footer-main">
          <a href="#home" className="footer-brand">
            <Logo width={62} className="nav-logo" />
            <span>
              <b>WEEKEND OF CODE</b>
              <small>10.0 · THE WIZARDING EDITION</small>
            </span>
          </a>
          <p>
            Made with curiosity & a little bit of magic
            <br />
            by Computer Coding Club, MNNIT Allahabad.
          </p>
          <div className="social-links">
            {socials.map(({ label, href, icon }) => (
              <a
                href={href}
                key={label}
                aria-label={label}
                target="_blank"
                rel="noreferrer"
              >
                <Icon name={icon} size={19} />
              </a>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2027 COMPUTER CODING CLUB, MNNIT</span>
          <a href="#home">BACK TO THE TOP ↑</a>
        </div>
      </footer>
    </>
  );
}
