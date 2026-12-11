"use client";

import { useEffect } from "react";

export function ScrollMotion() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = document.querySelector<HTMLElement>(".scroll-progress");
    const targets = [
      ".intro > div",
      ".space-grid > .space-card",
      ".event-band > div",
      ".hero-copy > *",
      ".inner-page > .eyebrow",
      ".inner-page > h1",
      ".inner-page > .lead",
      ".inner-page > .sticky-reveal",
      ".live-space-card",
      ".live-gallery-grid figure",
      ".editorial-grid > article",
      ".inner-page > .closing-cta > *"
    ].join(",");
    const parallaxTargets = ".sticky-reveal__backdrop, .space-image, .event-band";
    let frame = 0;

    const updateMotion = () => {
      frame = 0;
      if (progress) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0})`;
      }
      if (!reduceMotion) {
        document.querySelectorAll<HTMLElement>(parallaxTargets).forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -100 || rect.top > window.innerHeight + 100) return;
          const offset = Math.max(-16, Math.min(16, (rect.top + rect.height / 2 - window.innerHeight / 2) * -0.025));
          el.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
        });
      }
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateMotion);
    };
    const observed = new WeakSet<Element>();
    let observer: IntersectionObserver | null = null;

    if (!reduceMotion && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.visible = "true";
            observer?.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
    }

    const scan = () => {
      document.querySelectorAll<HTMLElement>(targets).forEach((el, index) => {
        if (observed.has(el)) return;
        observed.add(el);
        if (reduceMotion || !observer) {
          el.dataset.visible = "true";
          return;
        }
        el.dataset.reveal = "true";
        el.style.setProperty("--reveal-delay", `${Math.min(index % 7, 6) * 85}ms`);
        observer.observe(el);
      });
      requestUpdate();
    };

    scan();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    const mutations = new MutationObserver(scan);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer?.disconnect();
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}
