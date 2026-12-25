import Logo from "@/components/Logo";
import Icon from "@/components/Icon";
import { footer, invitation, socials } from "@/data/site";

export default function Invitation() {
  return (
    <>
      <section className="invitation section-pad" id="register">
        <div className="invitation-frame">
          <Icon name="feather" size={34} className="invitation-mark" />
          <span className="eyebrow">
            <i /> {invitation.eyebrow} <i />
          </span>
          <h2>
            {invitation.title}
            <br />
            <em>{invitation.emphasis}</em>
          </h2>
          <p>{invitation.text}</p>
          <p className="button button-disabled">{invitation.button}</p>
        </div>
      </section>
      <footer className="footer">
        <div className="footer-main">
          <a href="#home" className="footer-brand">
            <Logo width={62} className="nav-logo" />
            <span>
              <b>{footer.brandName}</b>
              <small>{footer.brandTagline}</small>
            </span>
          </a>
          <p>
            {footer.creditLine1}
            <br />
            {footer.creditLine2}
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
          <span>{footer.copyright}</span>
          <a href="#home">{footer.backToTop}</a>
        </div>
      </footer>
    </>
  );
}
