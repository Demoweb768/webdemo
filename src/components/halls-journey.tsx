"use client";

import { useEffect, useRef } from "react";

type Space = { id: string; name: string; capacity: number | string; description: string; features: string[] };

const entranceImage = "https://architizer-prod.imgix.net/media/mediadata/uploads/1652277285430Auditorium_of_Ankang_Middle_School-06.jpg?auto=format%2Ccompress&cs=strip&q=82&w=2200";
const interiorImage = "https://i.pinimg.com/originals/aa/be/f5/aabef5ca65dd8b9f9cab2caa9a73dd76.jpg";

export default function HallsJourney({ spaces }: { spaces: Space[] }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      section.style.setProperty("--journey-progress", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / distance));
      section.style.setProperty("--journey-progress", progress.toFixed(4));
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={sectionRef} className="halls-journey" aria-label="A journey inside the auditorium">
      <div className="halls-journey__stage">
        <div className="halls-journey__interior" style={{ backgroundImage: `url("${interiorImage}")` }} />
        <div className="halls-journey__entrance" style={{ backgroundImage: `url("${entranceImage}")` }} />
        <div className="halls-journey__door halls-journey__door--left" aria-hidden="true" />
        <div className="halls-journey__door halls-journey__door--right" aria-hidden="true" />
        <div className="halls-journey__vignette" />
        <div className="halls-journey__intro">
          <span>STEP INSIDE</span>
          <h2>Beyond the entrance.<br /><em>Into the experience.</em></h2>
          <p>Scroll to approach the auditorium and discover the spaces within.</p>
        </div>
        <div className="halls-journey__inside-copy">
          <span>WELCOME INSIDE</span>
          <h2>Room for every<br /><em>remarkable moment.</em></h2>
          <p>Explore our halls, thoughtfully designed for celebrations, gatherings and ideas.</p>
        </div>
        <div className="halls-journey__details">
          <span className="halls-journey__details-kicker">DISCOVER THE SPACES</span>
          <div className="halls-journey__cards">
            {spaces.length ? spaces.map((space, index) => (
              <article className="halls-journey__card" key={space.id}>
                <small>0{index + 1} / {space.capacity} GUESTS</small>
                <h3>{space.name}</h3>
                <p>{space.description}</p>
                {space.features.length > 0 && <span>{space.features.join(" · ")}</span>}
              </article>
            )) : (
              <article className="halls-journey__card">
                <small>MADE FOR GATHERINGS</small>
                <h3>Spaces to come together</h3>
                <p>Discover flexible spaces for celebrations, conferences and special occasions.</p>
              </article>
            )}
          </div>
        </div>
        <div className="halls-journey__scroll-note"><span /> SCROLL TO ENTER</div>
        <div className="halls-journey__image-note">DEMO AUDITORIUM VISUALS · REPLACEABLE WITH YOUR VENUE PHOTOGRAPHS</div>
      </div>
    </section>
  );
}
