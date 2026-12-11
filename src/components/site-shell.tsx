"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
const publicDb=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);

const links = [["Home","/"],["About","/about"],["Our Halls","/halls"],["Inside","/inside"],["Events","/events"],["Facilities","/facilities"],["Gallery","/gallery"],["Packages","/packages"],["Availability","/availability"],["Contact","/contact"],["FAQ","/faq"]];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuLinks,setMenuLinks]=useState(links);
  const [brandName,setBrandName]=useState("DEMO");
  const [brandSubline,setBrandSubline]=useState("CONVENTION CENTRE");
  const [brandLogo,setBrandLogo]=useState("");
  const [ctaLabel,setCtaLabel]=useState("Enquire now");
  useEffect(()=>{publicDb.from("site_settings").select("key,value").in("key",["navigation_links","brand_name","brand_subline","brand_logo_url","header_cta_label"]).then(({data})=>{for(const item of data||[]){if(item.key==="navigation_links"&&Array.isArray(item.value))setMenuLinks(item.value);if(item.key==="brand_name"&&typeof item.value==="string")setBrandName(item.value);if(item.key==="brand_subline"&&typeof item.value==="string")setBrandSubline(item.value);if(item.key==="brand_logo_url"&&typeof item.value==="string")setBrandLogo(item.value);if(item.key==="header_cta_label"&&typeof item.value==="string")setCtaLabel(item.value)}})},[]);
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
    window.setTimeout(() => router.push(url), 620);
  };
  return (
    <header className={`site-header${menuOpen ? " menu-open" : ""}`}>
      <Link className="brand" href="/" onClick={closeMenu}>{brandLogo&&<img className="brand-logo" src={brandLogo} alt={brandName||brandSubline||"Convention centre logo"}/ >}{(brandName||brandSubline)&&<span className="brand-copy">{brandName&&<strong>{brandName}</strong>}{brandSubline&&<small>{brandSubline}</small>}</span>}</Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {menuLinks.map(([label,url]) => <Link key={url} href={url}>{label}</Link>)}
      </nav>
      <Link className="nav-cta desktop-cta" href="/availability">{ctaLabel} ↗</Link>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(value => !value)}>
        <span /><span /><span />
      </button>
      <div className={`mobile-menu-backdrop${menuOpen ? " is-open" : ""}`} onClick={closeMenu} aria-hidden="true" />
      <nav id="mobile-navigation" className={`mobile-menu${menuOpen ? " is-open" : ""}`} aria-label="Mobile navigation" aria-hidden={!menuOpen}>
        {menuLinks.map(([label,url], index) => <Link key={url} href={url} onClick={(event) => navigateFromMenu(event, url)} tabIndex={menuOpen ? 0 : -1} style={{"--menu-index": index} as React.CSSProperties}><span>{label}</span><span className="menu-arrow" aria-hidden="true">↗</span></Link>)}
        <Link className="mobile-menu-cta" href="/availability" onClick={(event) => navigateFromMenu(event, "/availability")} tabIndex={menuOpen ? 0 : -1}>Enquire about your date <span>↗</span></Link>
      </nav>
    </header>
  );
}

export function Footer() {
  const [footer,setFooter]=useState<Record<string,any>>({});
  useEffect(()=>{publicDb.from("site_settings").select("key,value").in("key",["footer_tagline","footer_explore_label","footer_enquiries_label","footer_note","footer_copyright","brand_name","brand_subline","brand_logo_url","navigation_links"]).then(({data})=>{const next:Record<string,any>={};for(const item of data||[])next[item.key]=item.value;setFooter(next)})},[]);
  return <footer className="site-footer"><div><Link className="brand" href="/">{footer.brand_logo_url&&<img className="brand-logo" src={footer.brand_logo_url} alt={footer.brand_name||footer.brand_subline||"Convention centre logo"}/ >}{((footer.brand_name??"DEMO")||(footer.brand_subline??"CONVENTION CENTRE"))&&<span className="brand-copy">{(footer.brand_name??"DEMO")&&<strong>{footer.brand_name??"DEMO"}</strong>}{(footer.brand_subline??"CONVENTION CENTRE")&&<small>{footer.brand_subline??"CONVENTION CENTRE"}</small>}</span>}</Link><p>{footer.footer_tagline||"A considered setting for life’s most meaningful gatherings."}</p></div><div><small>{footer.footer_explore_label||"EXPLORE"}</small>{(Array.isArray(footer.navigation_links)?footer.navigation_links:links).slice(1,6).map(([l,u]:string[]) => <Link key={u} href={u}>{l}</Link>)}</div><div><small>{footer.footer_enquiries_label||"ENQUIRIES"}</small><Link href="/availability">Check availability</Link><Link href="/contact">Contact the venue</Link><p>{footer.footer_note||"Venue details and policies are managed by the venue team."}</p></div><small className="copyright">{footer.footer_copyright||("© "+new Date().getFullYear()+" Demo Convention Centre")}</small></footer>;
}