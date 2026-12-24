"use client";
import { sitePath } from "../lib/path";
import { useState } from "react";
import { Project, route } from "../content/projects";
import { Art } from "./Art";
export function Feed({
  items,
  filters = false,
  home = false,
}: {
  items: Project[];
  filters?: boolean;
  home?: boolean;
}) {
  const [filter, set] = useState("All");
  return (
    <>
      {filters && (
        <div className="filters">
          {["All", ...new Set(items.flatMap((p) => p.fields))].map((s) => (
            <button key={s} aria-pressed={filter === s} onClick={() => set(s)}>
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="feed">
        {items
          .filter((p) => filter === "All" || p.fields.includes(filter))
          .map((p) => (
            <a className="entry" key={p.slug} href={sitePath(route(p))}>
              <div className="thumb" style={{ viewTransitionName: p.slug }}>
                {p.image ? (
                  <img alt={p.short} src={p.image} />
                ) : (
                  <Art slug={p.slug} />
                )}
              </div>
              <div>
                <small>
                  {home
                    ? p.slug === "embodied-ai"
                      ? "Proposed research"
                      : p.fields.slice(0, 2).join(" · ")
                    : p.status}{" "}
                  {p.year}
                </small>
                <h3>{p.short}</h3>
                <p>{p.summary}</p>
              </div>
            </a>
          ))}
      </div>
    </>
  );
}
