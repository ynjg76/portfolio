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
      buddy
        .getAnimations({ subtree: true })
        .forEach((animation) => animation.cancel());
      buddy.style.transform = place(to);
      buddy.style.visibility = "visible";
      if (current >= 0 && !immediate && !motion.matches) {
        const dx = to.x - from.x,
          dy = to.y - from.y;
        const direction = Math.sign(dx);
        const distance = Math.hypot(dx, dy);
        const height = Math.min(112, 34 + distance * 0.19);
        const air = Math.min(485, 245 + distance * 0.42);
        const skid = Math.min(76, Math.abs(dx) * 0.2) * direction;
        const brake = Math.abs(skid) > 12 ? 205 : 90;
        const duration = air + brake;
        const contact = air / duration;
        // Touch down short of the destination, then lose speed along the ledge.
        const frames = Array.from({ length: 25 }, (_, i) => {
          const t = i / 24;
          return {
            offset: t * contact,
            transform: place({
              x: from.x + (dx - skid) * t,
              y: from.y + dy * t - 4 * height * t * (1 - t),
            }),
          };
        });
        for (let i = 1; i <= 10; i++) {
          const t = i / 10;
          frames.push({
            offset: contact + (1 - contact) * t,
            transform: place({ x: to.x - skid * (1 - t) ** 2, y: to.y }),
          });
        }
        flight = buddy.animate(frames, { duration });
        sprite.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(.94,1.08)", offset: contact * 0.3 },
            { transform: "scale(1)", offset: contact * 0.92 },
            { transform: "scale(1.14,.78)", offset: contact },
            {
              transform: "skewX(" + direction * 12 + "deg) scale(1.04,.94)",
              offset: contact + (1 - contact) * 0.42,
            },
            { transform: "scale(1)" },
          ],
          { duration },
        );
        buddy
          .querySelector(".arms")!
          .animate([{ transform: "scaleY(-1)" }, { transform: "scaleY(-1)" }], {
            duration: air,
          });
        if (Math.abs(skid) > 12) {
          buddy.querySelectorAll(".dust").forEach((dot, i) => {
            const start = -direction * 12;
            const end = -direction * Math.min(Math.abs(dx) * 0.32, 28 + i * 11);
            dot.animate(
              [
                { opacity: 0.85, transform: "translate(" + start + "px,0)" },
                {
                  opacity: 0,
                  transform:
                    "translate(" + end + "px," + (-5 - i * 5) + "px) scale(.5)",
                },
              ],
              { delay: air + i * 42, duration: 260 },
            );
          });
        }
        buddy
          .querySelector(".eyes")!
          .animate(
            [
              { transform: "scaleY(1)" },
              { transform: "scaleY(.18)" },
              { transform: "scaleY(1)" },
            ],
            { delay: air + 50, duration: 125 },
          );
      }
      current = index;
    }
    function update(immediate = false) {
      const offset = -main.getBoundingClientRect().top;
      const middle = offset + innerHeight * 0.55;
      const end =
        scrollY + innerHeight >= document.documentElement.scrollHeight - 15;
      let i = 0;
      if (scrollY > 48 && work) i = 1;
      if (scrollY > 48)
        for (let n = work ? 2 : 1; n < stops.length; n++) {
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
        const narrow = innerWidth <= 740;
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
        stops.push({
          x: narrow ? 21 : box.width - 24,
          y: rows[0] - box.top,
        });
        rows.slice(1).forEach((y, i) =>
          stops.push({
            x: (i % 2 === 0) !== narrow ? 24 : box.width - 24,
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
      <span className="dust" />
      <span className="dust" />
      <span className="dust" />
      <svg viewBox="-3 0 20 11" shapeRendering="crispEdges">
        <path
          fill="#44b6a5"
          d="M4 0H10V1H12V3H13V5H14V9H12V11H9V9H5V11H2V9H0V5H1V3H2V1H4Z"
        />
        <path
          className="arms"
          fill="#44b6a5"
          d="M0 5H-2V6H-3V8H-1V7H0ZM14 5H16V6H17V8H15V7H14Z"
        />
        <path className="eyes" fill="#112e32" d="M3 4H5V7H3ZM9 4H11V7H9Z" />
      </svg>
    </div>
  );
}
