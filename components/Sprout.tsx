"use client";
import { useEffect, useRef } from "react";

export default function Sprout() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const buddy = ref.current!;
    const main = buddy.parentElement!;
    const lines = Array.from(
      main.querySelectorAll(
        ".workHeading, .showcase .entry, .study .prose section",
      ),
    );
    if (!lines.length) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const header = document.querySelector("header")!;
    let current = -1,
      direction = 1,
      timer = 0;
    let flight: Animation | undefined;

    function stop() {
      clearTimeout(timer);
      flight?.cancel();
      flight = undefined;
      current = -1;
      buddy.style.visibility = "hidden";
    }
    function visible() {
      const top =
        header.getBoundingClientRect().bottom + buddy.offsetHeight + 12;
      const origin = main.getBoundingClientRect().top;
      return lines
        .map((el, index) => {
          const box = el.getBoundingClientRect();
          const y = el.matches("section") ? box.top : box.bottom;
          return { index, y: y - origin - buddy.offsetHeight, screen: y };
        })
        .filter((l) => l.screen >= top && l.screen <= innerHeight);
    }
    function place() {
      if (document.hidden || reduced.matches) return stop();
      const levels = visible();
      if (!levels.length) return stop();
      const level = levels.find((l) => l.index === current);
      if (level && flight) return;
      if (!level) {
        const next =
          current < 0 || current < levels[0].index
            ? levels[0]
            : levels[levels.length - 1];
        stop();
        current = next.index;
        buddy.dataset.phase = "land";
        buddy.style.visibility = "visible";
        timer = window.setTimeout(jump, 850);
      }
      buddy.style.top =
        (level ?? levels.find((l) => l.index === current)!).y + "px";
    }
    function jump() {
      const levels = visible();
      const i = levels.findIndex((l) => l.index === current);
      if (i < 0) return place();
      if (!levels[i + direction]) direction *= -1;
      const from = levels[i],
        to = levels[i + direction] ?? from;
      const dy = to.y - from.y;
      // A parabola with an apex just above the higher divider, in either direction.
      const rise = Math.min(
        22,
        Math.min(from.screen, to.screen) -
          header.getBoundingClientRect().bottom -
          buddy.offsetHeight -
          2,
      );
      const lift = Math.sqrt(rise + Math.max(0, -dy));
      const fall = Math.sqrt(rise + Math.max(0, dy));
      const arc = Math.min(44, (innerWidth - main.offsetWidth) / 2 + 10);
      const frames = Array.from({ length: 41 }, (_, n) => {
        const t = n / 40;
        const y = (t * (lift + fall) - lift) ** 2 - lift ** 2;
        const x = dy ? 4 * t * (1 - t) * arc : 0;
        return { transform: `translate(${x}px,${y}px)` };
      });
      current = to.index;
      buddy.dataset.phase = "jump";
      flight = buddy.animate(frames, { duration: dy ? 720 : 430 });
      flight.onfinish = () => {
        flight = undefined;
        buddy.dataset.phase = "land";
        buddy.style.top = to.y + "px";
        timer = window.setTimeout(jump, 1900);
      };
    }
    const observer = new ResizeObserver(place);
    observer.observe(main);
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    document.addEventListener("visibilitychange", place);
    reduced.addEventListener("change", place);
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      document.removeEventListener("visibilitychange", place);
      reduced.removeEventListener("change", place);
    };
  }, []);
  return (
    <div ref={ref} className="sprout" aria-hidden="true">
      <svg viewBox="0 0 18 12" shapeRendering="crispEdges">
        <path d="M6 1h6v1h2v2h2v6H2V4h2V2h2Z" />
        <path fill="#171634" d="M5 5h2v3H5zm6 0h2v3h-2z" />
        <path className="arms" d="M0 7h1V6h2v2H2v1H0zm15-1h2v1h1v2h-2V8h-1z" />
        <path className="feet" d="M4 10h3v2H4zm7 0h3v2h-3z" />
      </svg>
    </div>
  );
}
