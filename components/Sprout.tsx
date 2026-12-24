"use client";
import { useEffect, useRef } from "react";

type Point = { x: number; y: number };
type Phase = "rest" | "leap" | "slide" | "return";
const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** Keep the character on document ledges until it gets close to the sticky header.
 * During the jump and slide its feet are positioned in viewport coordinates. */
export default function Sprout() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const buddy = ref.current!,
      main = buddy.parentElement!,
      sprite = buddy.querySelector("svg")!;
    const work = main.querySelector(".workHeading");
    const sections = main.querySelectorAll(".study .prose section");
    if (!work && !sections.length) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const header = document.querySelector("header")!;
    let ledges: Point[] = [],
      index = 0,
      feet = { x: 0, y: 0 },
      start = feet,
      target = feet;
    let phase: Phase = "rest",
      frame = 0,
      began = 0,
      lastScroll = 0,
      lastY = scrollY,
      previous = 0,
      speed = 0;
    const ledge = (i: number) => ({ x: ledges[i].x, y: ledges[i].y - scrollY });
    const wall = () =>
      document.documentElement.clientWidth - buddy.offsetWidth / 2;
    const threshold = () =>
      header.offsetHeight + Math.min(70, innerHeight * 0.075);
    function paint(p: Point) {
      feet = p;
      buddy.style.transform = `translate3d(${Math.round(p.x)}px,${Math.round(p.y)}px,0)`;
    }
    function setPhase(value: Phase, now: number) {
      phase = value;
      buddy.dataset.phase = value;
      began = now;
      start = feet;
    }
    function choose(y: number) {
      const top = threshold() + 28;
      let score = Infinity,
        best = 0;
      ledges.forEach((_, i) => {
        const p = ledge(i);
        const penalty = p.y < top || p.y > innerHeight - 10 ? innerHeight : 0;
        const dist = Math.abs(p.y - y) + penalty;
        if (dist < score) {
          score = dist;
          best = i;
        }
      });
      return best;
    }
    function schedule() {
      if (!frame && !reduced.matches) frame = requestAnimationFrame(tick);
    }
    function leap(now: number) {
      setPhase("leap", now);
      target = { x: wall(), y: threshold() + 48 };
      schedule();
    }
    function release(now: number) {
      index =
        scrollY < 12
          ? 0
          : choose(clamp(feet.y + 70, innerHeight * 0.46, innerHeight * 0.8));
      setPhase("return", now);
      schedule();
    }
    function tick(now: number) {
      frame = 0;
      const dt = Math.min(40, now - previous) / 1000;
      previous = now;
      if (phase === "rest") return;
      if (phase === "slide") {
        const y = Math.min(
          innerHeight * 0.83,
          feet.y + dt * (140 + Math.min(350, speed * 0.55)),
        );
        paint({ x: wall(), y });
        if (now - lastScroll > 165 && now - began > 195) release(now);
      } else {
        const headingOut = phase === "leap";
        const end = headingOut ? target : ledge(index);
        const t = clamp((now - began) / (headingOut ? 275 : 405), 0, 1);
        const height = headingOut
          ? Math.min(42, innerHeight * 0.05)
          : Math.min(100, innerHeight * 0.13);
        paint({
          x: mix(start.x, end.x, t),
          y: mix(start.y, end.y, t) - height * 4 * t * (1 - t),
        });
        if (t >= 1) {
          if (headingOut) setPhase("slide", now);
          else {
            setPhase("rest", now);
            sprite.animate(
              [
                { transform: "scale(1.14,.72)" },
                { transform: "scale(.96,1.06)" },
                { transform: "scale(1)" },
              ],
              { duration: 180 },
            );
            buddy
              .querySelector(".eyes")!
              .animate(
                [
                  { transform: "scaleY(1)" },
                  { transform: "scaleY(.14)" },
                  { transform: "scaleY(1)" },
                ],
                { duration: 165 },
              );
            if (end.y < threshold() && now - lastScroll < 150) leap(now);
            else if (end.y > innerHeight || end.y < 0) {
              index = choose(innerHeight * 0.56);
              paint(ledge(index));
            }
            return;
          }
        }
      }
      schedule();
    }
    function scroll() {
      if (reduced.matches) return;
      const now = performance.now(),
        dy = scrollY - lastY;
      if (!dy) return;
      speed = (Math.abs(dy) * 1000) / Math.max(16, now - lastScroll);
      lastY = scrollY;
      lastScroll = now;
      if (phase === "rest") {
        const p = ledge(index);
        if (dy > 0 && p.y <= threshold()) {
          paint({ x: p.x, y: threshold() });
          leap(now);
        } else if (
          dy < 0 &&
          (p.y > innerHeight - 10 || (scrollY < 12 && index !== 0))
        ) {
          paint({ x: p.x, y: Math.min(innerHeight - 10, p.y) });
          release(now);
        } else paint(p);
      } else if (phase === "slide" && dy < 0) release(now);
    }
    function layout() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastY = scrollY;
      if (reduced.matches) return;
      const rect = main.getBoundingClientRect();
      const point = (el: Element, fraction: number, bottom = false) => {
        const box = el.getBoundingClientRect();
        return {
          x: rect.left + rect.width * fraction,
          y: (bottom ? box.bottom : box.top) + scrollY,
        };
      };
      ledges = [];
      if (work) {
        ledges.push(point(work, innerWidth <= 740 ? 0.94 : 0.435, true));
        main
          .querySelectorAll(".showcase .entry")
          .forEach((row, i) =>
            ledges.push(point(row, i % 2 ? 0.3 : 0.72, true)),
          );
      } else
        sections.forEach((el, i) =>
          ledges.push(point(el, i % 2 ? 0.78 : 0.23)),
        );
      ledges.push(point(document.querySelector("footer")!, 0.54));
      index = scrollY < 12 ? 0 : choose(innerHeight * 0.56);
      setPhase("rest", performance.now());
      paint(ledge(index));
      buddy.style.visibility = "visible";
    }
    const observer = new ResizeObserver(layout);
    observer.observe(main);
    window.addEventListener("scroll", scroll, { passive: true });
    reduced.addEventListener("change", layout);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      reduced.removeEventListener("change", layout);
    };
  }, []);
  return (
    <div ref={ref} className="sprout" aria-hidden="true">
      <span className="dust" />
      <span className="dust" />
      <span className="dust" />
      <svg viewBox="-3 0 20 11" shapeRendering="crispEdges">
        <g className="normal">
          <path d="M4 0H10V1H12V3H13V5H14V9H12V11H9V9H5V11H2V9H0V5H1V3H2V1H4Z" />
          <path
            className="arms"
            d="M0 5H-2V6H-3V8H-1V7H0ZM14 5H16V6H17V8H15V7H14Z"
          />
        </g>
        <g className="grip">
          <path d="M6 0H12V1H14V2H17V4H13V7H15V8H17V10H13V9H8V11H5V9H3V8H1V6H2V3H4V1H6Z" />
          <path d="M8 6H17V8H8Z" />
        </g>
        <path className="eyes" fill="#17280d" d="M3 4H5V7H3ZM9 4H11V7H9Z" />
      </svg>
    </div>
  );
}
