"use client";

import { useEffect } from "react";

export function ScrollMotion() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = document.querySelector<HTMLElement>(".scroll-progress");
    const updateProgress = () => {
      if (!progress) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0})`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    const targets = [
      ".inner-page > .eyebrow",
      ".inner-page > h1",
      ".inner-page > .lead",
      ".inner-page > .editorial-grid",
      ".inner-page > .enquiry-form",
      ".inner-page > section",
      ".editorial-grid > article",
      ".enquiry-form > *",
      ".site-footer > div",
      ".site-footer > .copyright",
      ".intro > div",
      ".space-grid > .space-card",
      ".event-band > div",
      ".closing-cta > *",
      ".hero-copy > *"
    ].join(",");

    if (reduceMotion || !("IntersectionObserver" in window)) {
      document.querySelectorAll<HTMLElement>(targets).forEach(el => { el.dataset.visible = "true"; });
      return () => {
        window.removeEventListener("scroll", updateProgress);
        window.removeEventListener("resize", updateProgress);
      };
    }

    const observed = new WeakSet<Element>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).dataset.visible = "true";
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });

    // Re-scan after Next.js client-side route changes and dynamic content updates.
    const scan = () => {
      document.querySelectorAll<HTMLElement>(targets).forEach((el, index) => {
        if (observed.has(el)) return;
        observed.add(el);
        el.dataset.reveal = "true";
        el.style.setProperty("--reveal-delay", `${Math.min(index % 7, 6) * 90}ms`);
        observer.observe(el);
      });
      updateProgress();
    };

    scan();
    const mutations = new MutationObserver(() => scan());
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}