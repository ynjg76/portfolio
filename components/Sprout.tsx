"use client";
import { useEffect, useRef } from "react";
import Voxel from "./Voxel";

const actions = { wave: 1250, peek: 1540, bounce: 980, stretch: 1400 };
type Action = keyof typeof actions;
const choices = Object.keys(actions) as Action[];

export default function Sprout() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const buddy = ref.current!;
    const main = buddy.parentElement!;
    const ledges = Array.from(
      main.querySelectorAll(
        ".workHeading, .showcase .entry, .study .prose section",
      ),
    );
    if (!ledges.length) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const header = document.querySelector("header")!;
    let ledge: Element | undefined;
    let timer = 0,
      frame = 0,
      direction = 1;
    let last: Action | undefined;
    let x = 0,
      left = 0,
      right = 0;

    function gesture() {
      const options = choices.filter((key) => key !== last);
      last = options[Math.floor(Math.random() * options.length)];
      buddy.dataset.phase = last;
      timer = window.setTimeout(walk, actions[last]);
    }
    function walk() {
      if (Math.random() < 0.36) direction *= -1;
      if (x - left < 52) direction = 1;
      if (right - x < 52) direction = -1;
      const distance = Math.min(
        direction > 0 ? right - x : x - left,
        54 + Math.random() * 94,
      );
      const duration = (distance / (30 + Math.random() * 14)) * 1000;
      buddy.dataset.phase = "walk";
      buddy.style.setProperty("--face", String(direction));
      buddy.style.setProperty(
        "--stride",
        duration / Math.max(1, Math.round(distance / 21)) + "ms",
      );
      const origin = x;
      const start = performance.now();
      function step(now: number) {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        x = origin + direction * distance * t;
        buddy.style.transform = `translateX(${x}px)`;
        if (t < 1) frame = requestAnimationFrame(step);
        else gesture();
      }
      frame = requestAnimationFrame(step);
    }
    function stop() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      buddy.style.visibility = "hidden";
      ledge = undefined;
    }
    // Stay attached to the document while scrolling. Only switch dividers
    // once the occupied one has left the reading area.
    function place() {
      if (reduced.matches || document.hidden) return stop();
      const top = header.getBoundingClientRect().bottom + 40;
      const lines = ledges
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return {
            el,
            rect,
            y: el.matches("section") ? rect.top : rect.bottom,
          };
        })
        .filter((line) => line.y > top && line.y <= innerHeight);
      const line = lines.find((l) => l.el === ledge) ?? lines[0];
      if (!line) return stop();
      const box = main.getBoundingClientRect();
      left = line.rect.left - box.left + 4;
      right = line.rect.right - box.left - buddy.offsetWidth - 4;
      if (right <= left) return stop();
      buddy.style.top = line.y - box.top - buddy.offsetHeight + "px";
      if (line.el === ledge && x >= left && x <= right) return;
      stop();
      ledge = line.el;
      x = left + (right - left) * (0.32 + Math.random() * 0.36);
      buddy.style.transform = `translateX(${x}px)`;
      buddy.style.visibility = "visible";
      buddy.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
      walk();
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
      <Voxel />
    </div>
  );
}
