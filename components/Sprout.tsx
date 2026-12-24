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
    let levels: number[] = [];
    let index = 0,
      x = 0,
      y = 0,
      facing = 1,
      left = 0,
      right = 0;
    let frame = 0,
      previous = 0,
      lastScroll = 0,
      lastY = scrollY;
    let travel = 0,
      consumed = false,
      ceiling = 0;
    let flight: { start: number; x: number; y: number; dx: number } | undefined;
    const target = (i: number) => levels[i] - scrollY;
    const visible = (i: number) =>
      target(i) >= ceiling && target(i) <= innerHeight - 4;

    function paint() {
      buddy.style.transform = `translate3d(${x}px,${y}px,0)`;
      buddy.style.setProperty("--face", String(facing));
    }

    function launch(next: number, now: number) {
      if (next === index) return;
      index = next;
      if ((facing > 0 ? right - x : x - left) < 78) facing *= -1;
      const dx = Math.max(left - x, Math.min(right - x, facing * 78));
      flight = { start: now, x, y, dx };
      buddy.dataset.phase = "jump";
      consumed = true;
    }

    function tick(now: number) {
      const dt = Math.min(50, now - previous);
      previous = now;
      if (flight) {
        // Start from the last painted screen position and track the moving landing line.
        const t = Math.max(0, Math.min(1, (now - flight.start) / 560));
        const dy = target(index) - flight.y;
        const rise = Math.max(
          0,
          Math.min(32, Math.min(flight.y, target(index)) - ceiling),
        );
        const lift = Math.sqrt(rise + Math.max(0, -dy));
        const fall = Math.sqrt(rise + Math.max(0, dy));
        y = flight.y + (t * (lift + fall) - lift) ** 2 - lift ** 2;
        x = flight.x + flight.dx * t;
        if (t === 1) {
          flight = undefined;
          buddy.dataset.phase = "walk";
          buddy
            .querySelector("svg")!
            .animate(
              [{ transform: "scale(1.13,.76)" }, { transform: "scale(1)" }],
              { duration: 180 },
            );
        }
      } else {
        y = target(index);
        x = Math.max(left, Math.min(right, x + facing * dt * 0.034));
        if (x === left || x === right) facing = x === left ? 1 : -1;
      }
      paint();
      frame = requestAnimationFrame(tick);
    }

    function scroll() {
      if (!frame) return;
      const now = performance.now(),
        delta = scrollY - lastY;
      if (!delta) return;
      lastY = scrollY;
      if (now - lastScroll > 200 || delta * travel < 0) {
        travel = 0;
        consumed = false;
      }
      travel += delta;
      lastScroll = now;
      const dir = Math.sign(delta);
      const next = index + dir;
      // One jump per gesture, continuing across dividers on a long swipe.
      if (!visible(index)) {
        let i = next;
        while (i >= 0 && i < levels.length && !visible(i)) i += dir;
        if (visible(i)) launch(i, now);
      } else if (!consumed && Math.abs(travel) >= 22 && visible(next)) {
        launch(next, now);
      }
    }

    function layout() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (reduced.matches || document.hidden) return;
      const box = main.getBoundingClientRect();
      left = box.left + 5;
      right = box.right - buddy.offsetWidth - 5;
      ceiling = header.getBoundingClientRect().bottom + buddy.offsetHeight + 4;
      levels = lines.map((el) => {
        const rect = el.getBoundingClientRect();
        return (el.matches("section") ? rect.top : rect.bottom) + scrollY;
      });
      lastY = scrollY;
      if (!visible(index)) {
        const first = levels.findIndex((_, i) => visible(i));
        if (first >= 0) index = first;
      }
      x = x ? Math.max(left, Math.min(right, x)) : left + (right - left) * 0.42;
      y = target(index);
      flight = undefined;
      buddy.dataset.phase = "walk";
      buddy.style.visibility = "visible";
      paint();
      frame = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(layout);
    observer.observe(main);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", layout);
    document.addEventListener("visibilitychange", layout);
    reduced.addEventListener("change", layout);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", layout);
      document.removeEventListener("visibilitychange", layout);
      reduced.removeEventListener("change", layout);
    };
  }, []);
  return (
    <div ref={ref} className="sprout" aria-hidden="true">
      <svg viewBox="0 0 18 12" shapeRendering="crispEdges">
        <path d="M6 1h6v1h2v2h2v6H2V4h2V2h2Z" />
        <path className="eyes" fill="#171634" d="M5 5h2v3H5zm6 0h2v3h-2z" />
        <path className="arms" d="M0 7h1V6h2v2H2v1H0zm15-1h2v1h1v2h-2V8h-1z" />
        <g className="feet">
          <path d="M4 10h3v2H4z" />
          <path d="M11 10h3v2h-3z" />
        </g>
      </svg>
    </div>
  );
}
