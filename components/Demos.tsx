"use client";
import { useState, useEffect, useRef, useEffectEvent, ReactNode } from "react";
import { Car, Field, Road } from "./Art";
import { Filter, Traffic, trajectory, turn } from "../lib/simulation";

/** One short illustration per visit. Pause outside the viewport and respect reduced motion. */
function Scene({
  children,
  label,
  advance,
  duration = 4.8,
}: {
  children: ReactNode;
  label: string;
  advance: (dt: number, time: number) => void;
  duration?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const step = useEffectEvent(advance);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      time = 0,
      last = 0;
    function tick(now: number) {
      if (motion.matches) return;
      if (!last) last = now;
      if (now - last >= 32) {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        time += dt;
        step(dt, time);
      }
      if (time < duration) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        last = 0;
        if (entry.isIntersecting && time < duration && !motion.matches)
          frame = requestAnimationFrame(tick);
      },
      { threshold: 0.45 },
    );
    observer.observe(ref.current!);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [duration]);
  return (
    <div className="lab" ref={ref}>
      <svg viewBox="0 0 640 400" role="img" aria-label={label}>
        {children}
      </svg>
    </div>
  );
}
export function Orbit() {
  const [world] = useState(() => new Traffic()),
    [, paint] = useState(0);
  return (
    <Scene
      label="A short signal hold on the west approach creates a gap in circulating traffic."
      advance={(dt) => {
        world.step(dt, 1, 0.5, true, 0.3);
        paint(world.time);
      }}
    >
      <Road />
      {[0, 1, 2, 3].map((a) => (
        <g key={a} transform={`rotate(${90 * a} 320 200)`}>
          <rect
            x="324"
            y="325"
            width="34"
            height="70"
            fill="#64c5ea33"
            stroke="#acf0ff"
            strokeDasharray="5"
          />
          <circle
            cx="374"
            cy="346"
            r="9"
            fill={world.red === a ? "#ff4327" : "#5ef3ae"}
            stroke="#23333a"
            strokeWidth="4"
          />
        </g>
      ))}
      {world.cars.map((c) => {
        const p = trajectory(c.d + 1, c.arm, c.exit);
        return (
          <g key={c.id}>
            <polyline
              points={Array.from({ length: 42 }, (_, i) => {
                const p = trajectory(c.d - 48 + 8 * i, c.arm, c.exit);
                return p.x.toFixed(1) + "," + p.y.toFixed(1);
              }).join(" ")}
              stroke="#ffd095"
              strokeWidth="2"
              strokeDasharray="5"
              fill="none"
            />
            <Car
              x={c.x}
              y={c.y}
              a={Math.round((Math.atan2(p.x - c.x, c.y - p.y) * 180) / Math.PI)}
              color={["#f86439", "#f4f0e3", "#85c1e5"][c.id % 3]}
            />
          </g>
        );
      })}
    </Scene>
  );
}
export function Collision() {
  const [t, T] = useState(0);
  const car = turn(48 * t),
    person = 155 + 18 * t;
  const path = Array.from({ length: 81 }, (_, i) => turn(48 * (t + i / 20)));
  return (
    <Scene
      duration={3.22}
      label="The projected paths of a turning car and a pedestrian overlap at the crosswalk."
      advance={(_, time) => T(time)}
    >
      <Road cross />
      <path
        d={`M385 ${person}v72`}
        stroke="#9beeff"
        strokeWidth="5"
        strokeDasharray="7"
      />
      <polyline
        points={path
          .map((p) => p.x.toFixed(2) + "," + p.y.toFixed(2))
          .join(" ")}
        fill="none"
        stroke="#ffab77"
        strokeWidth="5"
        strokeDasharray="8"
      />
      <circle cx="385" cy="222" r="26" stroke="#fff" fill="#ff4f30aa" />
      <Car {...car} />
      <circle
        cx="385"
        cy={person}
        r="9"
        stroke="#1b3447"
        strokeWidth="3"
        fill="#82eaff"
      />
    </Scene>
  );
}
export function Particles() {
  const [f] = useState(() => new Filter()),
    [, paint] = useState(0);
  const pts = f.points.length
    ? f.points
    : Array.from({ length: 500 }, (_, i) => ({
        x: 35 + ((i * 193) % 570),
        y: 35 + ((i * 119) % 330),
      }));
  return (
    <Scene
      label="Orange location guesses converge around the moving white robot. A green ring shows its estimated location."
      advance={(_, t) => {
        if (t < 0.52 + f.tick * 0.14) return;
        if (!f.points.length) f.reset(500);
        f.step(
          8,
          5 * Math.sin(f.tick / 6),
          Math.max(23, 125 - 10 * f.tick),
          0.05,
        );
        paint(f.tick);
      }}
    >
      <Field />
      {pts.map(({ x, y }, i) => (
        <circle key={i} cx={x} cy={y} r="2.2" opacity=".78" fill="#ff975f" />
      ))}
      <path
        d={`M20 ${f.robot.y}h${f.measured.x - 20}M${f.robot.x} 20v${f.measured.y - 20}`}
        stroke="#83dfeb"
        strokeWidth="3"
        strokeDasharray="5"
      />
      <rect
        x={f.robot.x - 11}
        y={f.robot.y - 11}
        width="22"
        height="22"
        fill="white"
      />
      {f.tick > 0 && (
        <circle
          cx={f.estimate.x}
          cy={f.estimate.y}
          r="19"
          stroke="#aaff97"
          strokeWidth="3"
          fill="none"
        />
      )}
    </Scene>
  );
}
