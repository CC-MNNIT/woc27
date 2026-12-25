"use client";
import Logo from "@/components/Logo";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { navigation } from "@/data/site";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="site-nav-wrap">
      <nav className="site-nav" aria-label="Main navigation">
        <a className="brand" href="#home" onClick={close}>
          <Logo width={62} className="nav-logo" />
          <span>
            <b>WOC</b>
            <small>10.0 · MNNIT</small>
          </span>
        </a>
        <div className="nav-links">
          {navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </div>
        <a className="nav-cta" href="#register">
          Get the invitation
        </a>
        <button
          className="mobile-menu-btn"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <Icon name={open ? "close" : "menu"} size={24} />
        </button>
      </nav>
      {open && (
        <div className="mobile-menu">
          {[
            ...navigation,
            { label: "Get the invitation", href: "#register" },
          ].map((item) => (
            <a key={item.href} href={item.href} onClick={close}>
              {item.label}
              <Icon name="arrowUp" />
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
