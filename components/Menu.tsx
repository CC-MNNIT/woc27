"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import Icon from "@/components/Icon";
import SoundButton from "@/components/SoundButton";
import { brand, menu } from "@/content/site";
import logo from "@/public/woc-logo-gold.png";

export default function Menu() {
  // A native modal dialog: it traps focus, closes on Escape and returns focus to the button.
  const sheet = useRef<HTMLDialogElement>(null);
  const close = () => sheet.current?.close();

  const links = (
    <>
      {menu.links.map((link) => (
        <Link key={link.href} href={link.href} onClick={close}>
          {link.label}
        </Link>
      ))}
      <Link className="button" href={menu.register.href} onClick={close}>
        {menu.register.label}
      </Link>
    </>
  );

  return (
    <header>
      <nav className="menu" aria-label={menu.label}>
        <Link className="menu-home" href="/">
          <Image src={logo} alt={brand.name} height={40} loading="eager" />
        </Link>
        {links}
        <SoundButton />
        <button type="button" className="menu-toggle" aria-label={menu.open} onClick={() => sheet.current?.showModal()}>
          <Icon name="menu" size={26} />
        </button>
      </nav>
      <dialog ref={sheet} className="menu-sheet" aria-label={menu.label}>
        <button type="button" className="menu-toggle" aria-label={menu.close} onClick={close}>
          <Icon name="close" size={26} />
        </button>
        <nav>{links}</nav>
      </dialog>
    </header>
  );
}
