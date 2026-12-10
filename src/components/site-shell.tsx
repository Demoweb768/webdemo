"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const links = [["Home","/"],["About","/about"],["Our Halls","/halls"],["Events","/events"],["Facilities","/facilities"],["Gallery","/gallery"],["Packages","/packages"],["Availability","/availability"],["Contact","/contact"],["FAQ","/faq"]];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  useEffect(() => {
    document.body.classList.toggle("mobile-menu-active", menuOpen);
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.body.classList.remove("mobile-menu-active"); window.removeEventListener("keydown", closeOnEscape); };
  }, [menuOpen]);
  const closeMenu = () => setMenuOpen(false);
  const navigateFromMenu = (event: React.MouseEvent<HTMLAnchorElement>, url: string) => {
    if (!menuOpen) return;
    event.preventDefault();
    setMenuOpen(false);
    window.setTimeout(() => router.push(url), 380);
  };
  return (
    <header className={`site-header${menuOpen ? " menu-open" : ""}`}>
      <Link className="brand" href="/" onClick={closeMenu}>DEMO <span>CONVENTION CENTRE</span></Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links.map(([label,url]) => <Link key={url} href={url}>{label}</Link>)}
      </nav>
      <Link className="nav-cta desktop-cta" href="/availability">Enquire now ↗</Link>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(value => !value)}>
        <span /><span /><span />
      </button>
      <div className={`mobile-menu-backdrop${menuOpen ? " is-open" : ""}`} onClick={closeMenu} aria-hidden="true" />
      <nav id="mobile-navigation" className={`mobile-menu${menuOpen ? " is-open" : ""}`} aria-label="Mobile navigation" aria-hidden={!menuOpen}>
        <p className="mobile-menu-kicker">EXPLORE THE VENUE</p>
        {links.map(([label,url], index) => <Link key={url} href={url} onClick={(event) => navigateFromMenu(event, url)} tabIndex={menuOpen ? 0 : -1} style={{"--menu-index": index} as React.CSSProperties}><span>{label}</span><span className="menu-arrow" aria-hidden="true">↗</span></Link>)}
        <Link className="mobile-menu-cta" href="/availability" onClick={(event) => navigateFromMenu(event, "/availability")} tabIndex={menuOpen ? 0 : -1}>Enquire about your date <span>↗</span></Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return <footer className="site-footer"><div><Link className="brand" href="/">DEMO <span>CONVENTION CENTRE</span></Link><p>A considered setting for life’s most meaningful gatherings.</p></div><div><small>EXPLORE</small>{links.slice(1,6).map(([l,u])=><Link key={u} href={u}>{l}</Link>)}</div><div><small>ENQUIRIES</small><Link href="/availability">Check availability</Link><Link href="/contact">Contact the venue</Link><p>Venue details and policies are managed by the venue team.</p></div><small className="copyright">© {new Date().getFullYear()} Demo Convention Centre · Demonstration website</small></footer>;
}