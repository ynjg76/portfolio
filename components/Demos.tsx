"use client";
import { useRef, useEffect } from "react";
import { sitePath } from "../lib/path";

import { descriptions, type SceneSlug } from "../lib/scenes";
export function Demo({ slug }: { slug: SceneSlug }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function update() {
      if (!visible || motion.matches) {
        video.pause();
        if (motion.matches || video.ended) video.currentTime = 0;
        return;
      }
      if (!video.src) video.src = sitePath("/scenes/" + slug + ".mp4");
      video.muted = true;
      void video.play().catch(() => {
        /* Keep the rendered still when autoplay is unavailable. */
      });
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.35;
        update();
      },
      { threshold: [0, 0.35] },
    );
    observer.observe(video);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      video.pause();
      motion.removeEventListener("change", update);
    };
  }, [slug]);
  return (
    <video
      className="scene"
      ref={ref}
      width="960"
      height="600"
      muted
      playsInline
      disablePictureInPicture
      preload="none"
      poster={sitePath("/scenes/" + slug + ".webp")}
      aria-label={descriptions[slug]}
    />
  );
}
