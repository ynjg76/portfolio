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
      <div className={home ? "feed showcase" : "feed"}>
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
              <div className="projectInfo">
                {home && (
                  <div className="projectField">
                    {p.slug === "embodied-ai" ? "Proposed research" : p.area}{" "}
                    <span>/</span> {p.fields[0]}
                  </div>
                )}
                <h3>
                  {p.short} <span aria-hidden>↗</span>
                </h3>
                <p>{p.subtitle}</p>
                {!home && (
                  <small>
                    {p.status} {p.year}
                  </small>
                )}
              </div>
            </a>
          ))}
      </div>
    </>
  );
}
