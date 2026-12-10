"use client";

import { useEffect } from "react";

export function ScrollMotion() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = document.querySelector<HTMLElement>(".scroll-progress");
    const updateProgress = () => {
      if (!progress) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, amount))})`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    const revealAll = () => document.querySelectorAll<HTMLElement>("[data-reveal]").forEach(el => { el.dataset.visible = "true"; });
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealAll();
      return () => { window.removeEventListener("scroll", updateProgress); window.removeEventListener("resize", updateProgress); };
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.visible = "true"; observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    const reveal = (selector: string, childSelector?: string) => {
      document.querySelectorAll<HTMLElement>(selector).forEach(group => {
        const targets = childSelector ? Array.from(group.querySelectorAll<HTMLElement>(childSelector)) : [group];
        targets.forEach((target, index) => {
          target.dataset.reveal = "true";
          target.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 95}ms`);
          observer.observe(target);
        });
      });
    };
    // Shared content, forms and footer motion on every route.
    reveal(".inner-page", ":scope > .eyebrow, :scope > h1, :scope > .lead, :scope > section, :scope > .editorial-grid, :scope > .enquiry-form");
    reveal(".editorial-grid", "article");
    reveal(".enquiry-form", ":scope > *");
    reveal(".site-footer", ":scope > div, :scope > .copyright");
    // Homepage sections retain their own staggered rhythm.
    reveal(".intro", ":scope > div");
    reveal(".space-grid", ".space-card");
    reveal(".event-band", ":scope > div");
    reveal(".closing-cta", ":scope > *");
    document.querySelectorAll<HTMLElement>(".hero-copy > *").forEach((el, index) => {
      el.dataset.reveal = "true";
      el.style.setProperty("--reveal-delay", `${index * 115}ms`);
      observer.observe(el);
    });
    return () => { observer.disconnect(); window.removeEventListener("scroll", updateProgress); window.removeEventListener("resize", updateProgress); };
  }, []);
  return <div className="scroll-progress" aria-hidden="true" />;
}