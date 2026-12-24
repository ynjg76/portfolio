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
    const sprite = buddy.querySelector("svg")!;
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
    let flight:
      | {
          start: number;
          x: number;
          y: number;
          dx: number;
          end: number;
          duration: number;
        }
      | undefined;
    const target = (i: number) => levels[i] - scrollY;
    const visible = (i: number) =>
      target(i) >= ceiling && target(i) <= innerHeight - 4;
    const clamp = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(value, max));
    const boundedX = (value: number) => clamp(value, left, right);

    function paint() {
      buddy.style.transform = `translate3d(${x}px,${y}px,0)`;
      const face = String(facing);
      if (buddy.dataset.face !== face) buddy.dataset.face = face;
    }
    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      flight = undefined;
      buddy.style.visibility = "hidden";
      delete buddy.dataset.phase;
    }
    function launch(next: number, now: number) {
      index = next;
      const end = target(index);
      if ((facing > 0 ? right - x : x - left) < 78) facing *= -1;
      const dx = boundedX(x + facing * 78) - x;
      flight = {
        start: now,
        x,
        y,
        dx,
        end,
        duration: clamp(370 + Math.abs(end - y) * 0.55, 420, 630),
      };
      buddy.dataset.phase = "jump";
      consumed = true;
    }
    function tick(now: number) {
      const dt = clamp(now - previous, 0, 50);
      previous = now;
      if (flight) {
        const t = clamp((now - flight.start) / flight.duration, 0, 1);
        // Smooth changes to the destination as the page moves under the pet.
        const destination = target(index);
        flight.end += (destination - flight.end) * (1 - Math.exp(-dt / 48));
        const dy = flight.end - flight.y;
        const rise = clamp(Math.min(flight.y, flight.end) - ceiling, 0, 32);
        const lift = Math.sqrt(rise + Math.max(0, -dy));
        const fall = Math.sqrt(rise + Math.max(0, dy));
        const arc = flight.y + (t * (lift + fall) - lift) ** 2 - lift ** 2;
        // A second flick late in a jump must not snap the sprite to the new line.
        const limit = dt * 2.6;
        y += clamp(arc - y, -limit, limit);
        x = boundedX(flight.x + flight.dx * t);
        if (t === 1 && Math.abs(destination - y) < 2) {
          y = destination;
          flight = undefined;
          buddy.dataset.phase = "walk";
          sprite.animate(
            [
              { transform: "scale(1.14,.75)" },
              { transform: "scale(.96,1.05)" },
              { transform: "scale(1)" },
            ],
            { duration: 190 },
          );
        }
      } else {
        y = target(index);
        x = boundedX(x + facing * dt * 0.034);
        if (x === left || x === right) facing = x === left ? 1 : -1;
      }
      paint();
      frame = requestAnimationFrame(tick);
    }
    function follow(dir: number) {
      const now = performance.now();
      // At the top, always return to the title divider even on tall screens.
      if (dir < 0 && scrollY <= 1 && visible(0) && index !== 0) {
        if (frame) launch(0, now);
        else index = 0;
      } else if (!visible(index)) {
        // Stay on the nearest visible line even after a fast swipe or reversal.
        const candidates = levels.map((_, i) => i).filter(visible);
        if (!candidates.length) return pause();
        const next = candidates.reduce((a, b) =>
          Math.abs(index - a) <= Math.abs(index - b) ? a : b,
        );
        if (frame) launch(next, now);
        else index = next;
      } else if (
        dir &&
        !consumed &&
        Math.abs(travel) >= 22 &&
        visible(index + dir)
      ) {
        launch(index + dir, now);
      }
      if (!frame) {
        y = target(index);
        previous = now;
        buddy.dataset.phase = "walk";
        buddy.style.visibility = "visible";
        paint();
        frame = requestAnimationFrame(tick);
      }
    }
    function scroll() {
      if (reduced.matches || document.hidden || !levels.length) return;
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
      follow(Math.sign(delta));
    }
    function layout() {
      if (reduced.matches || document.hidden) return pause();
      const box = main.getBoundingClientRect();
      const oldLeft = left,
        oldWidth = right - left;
      left = box.left + 5;
      right = box.right - buddy.offsetWidth - 5;
      ceiling = header.getBoundingClientRect().bottom + buddy.offsetHeight + 4;
      levels = lines.map((el) => {
        const rect = el.getBoundingClientRect();
        return (el.matches("section") ? rect.top : rect.bottom) + scrollY;
      });
      // Mobile browser chrome can change the viewport height on every scroll.
      // Preserve the clock and arc. Only remap horizontal positions on reflow.
      if (oldWidth !== right - left || oldLeft !== left) {
        const remap = (v: number) =>
          left + (right - left) * (oldWidth ? (v - oldLeft) / oldWidth : 0.42);
        x = boundedX(remap(x));
        if (flight) {
          flight.x = remap(flight.x);
          flight.dx *= (right - left) / oldWidth;
        }
      }
      if (!frame) lastY = scrollY;
      follow(0);
    }
    const observer = new ResizeObserver(layout);
    observer.observe(main);
    observer.observe(header);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", layout);
    document.addEventListener("visibilitychange", layout);
    reduced.addEventListener("change", layout);
    return () => {
      pause();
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
        <g className="body">
          <path d="M6 1h6v1h2v2h2v6H2V4h2V2h2Z" />
          <path className="eyes" fill="#171634" d="M5 5h2v3H5zm6 0h2v3h-2z" />
          <path
            className="arms"
            d="M0 7h1V6h2v2H2v1H0zm15-1h2v1h1v2h-2V8h-1z"
          />
        </g>
        <g className="feet">
          <path d="M4 10h3v2H4z" />
          <path d="M11 10h3v2h-3z" />
        </g>
      </svg>
    </div>
  );
}
