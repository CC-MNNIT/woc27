import Logo from "@/components/Logo";
import Icon from "@/components/Icon";

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-grain" />
      <div className="hero-orbit orbit-one" />
      <div className="hero-orbit orbit-two" />
      <div className="hero-stars" aria-hidden="true">
        {Array.from({ length: 34 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${(i * 37 + 7) % 100}%`,
              top: `${(i * 61 + 11) % 100}%`,
              opacity: 0.25 + (i % 4) * 0.12,
              animationDuration: `${2 + (i % 5) * 0.6}s`,
            }}
          />
        ))}
      </div>
      <Logo width={190} className="hero-logo relative z-10" priority />
      <div className="hero-copy">
        <p className="hero-kicker">
          <Icon name="star" size={11} /> COMPUTER CODING CLUB PRESENTS{" "}
          <Icon name="star" size={11} />
        </p>
        <p className="hero-edition">
          THE WIZARDING EDITION <span>·</span> 2027
        </p>
        <h1>
          WEEKEND
          <br />
          <em>OF CODE</em>
        </h1>
        <div className="hero-rule">
          <span />
          <b>10.0</b>
          <span />
        </div>
        <p className="hero-tagline">
          A little curiosity. A lot of courage.
          <br />
          <strong>And a world of things to create.</strong>
        </p>
        <div className="hero-actions">
          <a className="button button-gold" href="#register">
            Enter the great hall <Icon name="arrowUp" size={15} />
          </a>
          <a className="text-link" href="#story">
            Discover the story <Icon name="arrowDown" size={15} />
          </a>
        </div>
      </div>
      <div className="hero-bottom">
        <span>ALL GREAT THINGS BEGIN WITH A QUESTION</span>
        <a className="coords" href="https://www.google.com/maps?q=25.493553,81.862371" target="_blank" rel="noreferrer">25.493553° N, 81.862371° E</a>
      </div>
      <div className="hero-side-note">
        MNNIT ALLAHABAD <i /> INDIA
      </div>
    </section>
  );
}
