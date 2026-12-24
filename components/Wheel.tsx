"use client";
import { sitePath } from "../lib/path";
import { useEffect, useRef, useState } from "react";

/** A short, silent illustration. The still is also the server-rendered fallback. */
export default function Wheel({ url }: { url?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let dead = false,
      dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!url && (innerWidth < 760 || motion.matches)) return;
        if (
          !window.WebGL2RenderingContext ||
          !el.getContext("webgl2", {
            alpha: true,
            antialias: true,
            preserveDrawingBuffer: true,
          })
        )
          return;
        import("../lib/wheel")
          .then(({ mount }) => {
            if (dead) return;
            dispose = mount(
              el,
              url,
              () => {
                if (!dead) setReady(true);
              },
              motion,
            );
          })
          .catch(() => {
            /* The pre-rendered assembly stays visible without WebGL. */
          });
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => {
      dead = true;
      observer.disconnect();
      dispose?.();
    };
  }, [url]);
  return (
    <div
      className="wheel"
      role="img"
      aria-label="Illustration of a seven-roller odometry wheel with its two hubs, through shaft and three fasteners"
    >
      {!ready && (
        <img fetchPriority="high" src={sitePath("/split.webp")} alt="" />
      )}
      <canvas aria-hidden ref={canvas} style={{ opacity: +ready }} />
    </div>
  );
}
