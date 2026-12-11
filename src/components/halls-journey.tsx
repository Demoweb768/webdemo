"use client";

import { useEffect, useRef } from "react";

type Space = { id: string; name: string; capacity: number | string; description: string; features: string[] };\ntype JourneySettings = { image_url?: string; zoom_x?: number; zoom_y?: number };

const defaultFrontImage = "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Beijing_Yanqi_Lake_International_Convention_and_Exhibition_Center_%2820201009123651%29.jpg/1200px-Beijing_Yanqi_Lake_International_Convention_and_Exhibition_Center_%2820201009123651%29.jpg";
const entranceImage = frontImage;
const interiorImage = "https://i.pinimg.com/originals/aa/be/f5/aabef5ca65dd8b9f9cab2caa9a73dd76.jpg";

export default function HallsJourney({ spaces, journeySettings }: { spaces: Space[]; journeySettings?: JourneySettings }) {\n  const frontImage = journeySettings?.image_url || defaultFrontImage;\n  const zoomX = Math.min(100, Math.max(0, Number(journeySettings?.zoom_x ?? 50)));\n  const zoomY = Math.min(100, Math.max(0, Number(journeySettings?.zoom_y ?? 58)));
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      section.style.setProperty("--journey-progress", "1");
      section.style.setProperty("--front-scale", "2.6");
      section.style.setProperty("--front-opacity", "0");
      section.style.setProperty("--entrance-scale", "1.8");
      section.style.setProperty("--entrance-opacity", "0");
      section.style.setProperty("--door-opacity", "0");
      section.style.setProperty("--interior-opacity", "1");
      section.style.setProperty("--interior-scale", "0.88");
      section.style.setProperty("--left-door-angle", "-104deg");
      section.style.setProperty("--right-door-angle", "104deg");
      section.style.setProperty("--vignette-opacity", "0.1");
      section.style.setProperty("--intro-opacity", "0");
      section.style.setProperty("--inside-opacity", "1");
      section.style.setProperty("--inside-y", "0px");
      section.style.setProperty("--details-opacity", "1");
      section.style.setProperty("--details-y", "0px");
      section.style.setProperty("--scroll-note-opacity", "0");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / distance));
      section.style.setProperty("--journey-progress", progress.toFixed(4));
      const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
      const frontFade = clamp01((progress - 0.18) * 4.2);
      const entranceIn = clamp01((progress - 0.16) * 4.5);
      const entranceOut = clamp01((progress - 0.64) * 4.2);
      const entranceFade = entranceIn * (1 - entranceOut);
      const doorOpen = clamp01((progress - 0.57) * 3.6);
      const doorOpacity = clamp01((progress - 0.48) * 8) * (1 - clamp01((progress - 0.78) * 5));
      const introFade = clamp01((progress - 0.25) * 4);
      const insideFade = clamp01((progress - 0.62) * 4) * (1 - clamp01((progress - 0.81) * 14.3));
      const detailsFade = clamp01((progress - 0.88) * 8.33);
      section.style.setProperty("--front-scale", (1 + clamp01(progress / 0.58) * 1.65).toFixed(3));
      section.style.setProperty("--front-opacity", (1 - frontFade).toFixed(3));
      section.style.setProperty("--entrance-scale", (1.08 + clamp01((progress - 0.16) / 0.52) * 0.78).toFixed(3));
      section.style.setProperty("--entrance-opacity", entranceFade.toFixed(3));
      section.style.setProperty("--door-opacity", doorOpacity.toFixed(3));
      section.style.setProperty("--interior-opacity", clamp01((progress - 0.69) * 4.2).toFixed(3));
      section.style.setProperty("--interior-scale", (1.18 - clamp01((progress - 0.72) * 0.65) * 0.3).toFixed(3));
      section.style.setProperty("--left-door-angle", (-doorOpen * 104).toFixed(2) + "deg");
      section.style.setProperty("--right-door-angle", (doorOpen * 104).toFixed(2) + "deg");
      section.style.setProperty("--vignette-opacity", (1 - clamp01((progress - 0.58) * 2.2) * 0.9).toFixed(3));
      section.style.setProperty("--intro-opacity", (1 - introFade).toFixed(3));
      section.style.setProperty("--intro-y", (-progress * 45).toFixed(2) + "px");
      section.style.setProperty("--inside-opacity", insideFade.toFixed(3));
      section.style.setProperty("--inside-y", ((1 - insideFade) * 34).toFixed(2) + "px");
      section.style.setProperty("--details-opacity", detailsFade.toFixed(3));
      section.style.setProperty("--details-y", ((1 - detailsFade) * 24).toFixed(2) + "px");
      section.style.setProperty("--scroll-note-opacity", (1 - clamp01(progress * 3.5)).toFixed(3));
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
        <div className="halls-journey__front" style={{ backgroundImage: `url("${frontImage}")`, transformOrigin: `${zoomX}% ${zoomY}%` }} />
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
