"use client";
import { useState } from "react";
export function Comparison({ images }: { images: [string, string] }) {
  const [x, set] = useState(50);
  return (
    <figure>
      <div className="compare">
        <img src={images[1]} alt="Revised design" />
        <img
          src={images[0]}
          alt="Earlier design"
          style={{ clipPath: "inset(0 " + (100 - x) + "% 0 0)" }}
        />
      </div>
      <input
        style={{ width: "100%" }}
        aria-label="Reveal earlier design"
        type="range"
        value={x}
        onChange={(e) => set(+e.target.value)}
      />
      <figcaption>Earlier design / Revised design</figcaption>
    </figure>
  );
}
