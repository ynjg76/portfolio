"use client";

import { useEffect, useRef } from "react";

type Perch = { x: number; y: number };
const place = ({ x, y }: Perch) =>
  `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;

/** Decorative companion. All positions are relative to the content column. */
export default function Sprout() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const buddy = ref.current!,
      main = buddy.parentElement!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const work = main.querySelector(".workHeading");
    const sections = main.querySelectorAll(".study .prose section");
    if (!work && !sections.length) return;
    let stops: Perch[] = [],
      current = -1,
      frame = 0,
      flight: Animation | undefined;
    const sprite = buddy.querySelector("svg")!;
    function jump(index: number, immediate = false) {
      if (!stops.length || (index === current && !immediate)) return;
      const to = stops[index];
      const matrix = new DOMMatrix(getComputedStyle(buddy).transform);
      const from = { x: matrix.m41, y: matrix.m42 };
      flight?.cancel();
      buddy.style.transform = place(to);
      buddy.style.visibility = "visible";
      if (current >= 0 && !immediate && !motion.matches) {
        const distance = Math.hypot(to.x - from.x, to.y - from.y);
        const height = Math.min(104, 30 + distance * 0.17);
        const frames = Array.from({ length: 21 }, (_, i) => {
          const t = i / 20;
          return {
            transform: place({
              x: from.x + (to.x - from.x) * t,
              y: from.y + (to.y - from.y) * t - 4 * height * t * (1 - t),
            }),
          };
        });
        const duration = Math.min(530, 260 + distance * 0.43);
        flight = buddy.animate(frames, { duration });
        sprite.getAnimations().forEach((a) => a.cancel());
        sprite.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(.91,1.09)", offset: 0.18 },
            { transform: "scale(1)", offset: 0.8 },
            { transform: "scale(1.13,.79)", offset: 0.9 },
            { transform: "scale(1)" },
          ],
          { duration: duration + 90 },
        );
        buddy
          .querySelector(".eyes")!
          .animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], {
            delay: duration,
            duration: 145,
          });
      }
      current = index;
    }
    function update(immediate = false) {
      const offset = -main.getBoundingClientRect().top;
      const middle = offset + innerHeight * 0.55;
      const end =
        scrollY + innerHeight >= document.documentElement.scrollHeight - 15;
      let i = 0;
      if (scrollY > 48)
        for (let n = 1; n < stops.length; n++) {
          if (middle > (stops[n - 1].y + stops[n].y) / 2) i = n;
        }
      jump(end && scrollY > 48 ? stops.length - 1 : i, immediate);
    }
    function layout() {
      const box = main.getBoundingClientRect();
      const point = (el: Element, fraction: number, bottom = false) => {
        const r = el.getBoundingClientRect();
        return {
          x: box.width * fraction,
          y: (bottom ? r.bottom : r.top) - box.top,
        };
      };
      stops = [];
      if (work) {
        const narrow = box.width < 680;
        stops.push(point(work, narrow ? 0.94 : 0.435, true));
        const rows = [
          ...new Set(
            Array.from(
              main.querySelectorAll(".thumb"),
              (el) => el.getBoundingClientRect().top,
            ),
          ),
        ];
        // Hop along the project divider before dropping down to the next row.
        if (!narrow)
          stops.push({
            ...stops[0],
            x: box.width * 0.56,
            y: rows[0] - box.top,
          });
        rows.slice(1).forEach((y, i) =>
          stops.push({
            x: box.width * (i % 2 ? 0.24 : 0.76),
            y: y - box.top,
          }),
        );
      } else
        sections.forEach((el, i) => stops.push(point(el, i % 2 ? 0.83 : 0.16)));
      stops.push(point(document.querySelector("footer")!, 0.53));
      update(true);
    }
    const observer = new ResizeObserver(layout);
    observer.observe(main);
    const scroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => update());
    };
    window.addEventListener("scroll", scroll, { passive: true });
    motion.addEventListener("change", layout);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      flight?.cancel();
      window.removeEventListener("scroll", scroll);
      motion.removeEventListener("change", layout);
    };
  }, []);
  return (
    <div className="sprout" ref={ref} aria-hidden="true">
      <svg viewBox="0 0 14 11" shapeRendering="crispEdges">
        <path
          fill="#44b6a5"
          d="M4 0H10V1H12V3H13V5H14V9H12V11H9V9H5V11H2V9H0V5H1V3H2V1H4Z"
        />
        <path className="eyes" fill="#112e32" d="M3 4H5V7H3ZM9 4H11V7H9Z" />
      </svg>
    </div>
  );
}
