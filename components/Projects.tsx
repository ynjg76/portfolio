import { sitePath } from "../lib/path";
import { Project, projects, route } from "../content/projects";
import { meta } from "../lib/meta";
import { ReactNode } from "react";
import { Feed } from "./Feed";
import Wheel from "./Wheel";
import { hasScene } from "../lib/scenes";
import { Art } from "./Art";
import { Comparison } from "./Comparison";
import katex from "katex";
export function Heading({
  title,
  sub,
  tag,
}: {
  title: string;
  sub?: string;
  tag?: ReactNode;
}) {
  return (
    <div className="pageHead">
      {tag && <small>{tag}</small>}
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}
const archives = {
  research: [
    "Research",
    "Exploring how intelligent systems perceive, predict, and interact with their environments.",
  ],
  engineering: [
    "Engineering",
    "I design mechanisms and write autonomous code for VEX competition robots.",
  ],
};
export function archiveMeta(area: Project["area"]) {
  const [title, sub] = archives[area];
  return meta(title, sub, "/" + area);
}
export function Archive({ area }: { area: Project["area"] }) {
  const [title, sub] = archives[area];
  return (
    <>
      <Heading title={title} sub={sub} />
      <Feed items={projects.filter((p) => p.area === area)}>
        {area === "engineering" && (
          <section className="honors">
            <h2>
              VEX Robotics <span>2026</span>
            </h2>
            <ul>
              <li>Mississippi State Tournament Champion</li>
              <li>SCORE Showdown Skills Champion</li>
              <li>World Championship Qualifier</li>
            </ul>
          </section>
        )}
      </Feed>
    </>
  );
}
function Architecture() {
  return (
    <div className="architecture">
      {[
        "User instruction + Camera observation",
        "Vision-language interpretation",
        "Instruction reconstruction",
        "Robot policy",
        "Physical action",
        "Feedback to camera observation ↺",
      ].map((s) => (
        <div key={s}>{s}</div>
      ))}
    </div>
  );
}
export function Figure({
  slug,
  glb,
  image,
  short,
}: {
  slug: string;
  glb?: string;
  image?: string;
  short?: string;
}) {
  const figures: Record<string, ReactNode> = {
    "embodied-ai": <Architecture />,
  };
  return (
    <figure style={{ viewTransitionName: slug }}>
      {glb ? (
        <Wheel url={glb} />
      ) : (
        figures[slug] ||
        (image ? <img src={image} alt={short} /> : <Art slug={slug} />)
      )}
      <figcaption>
        {glb || image
          ? short
          : slug === "embodied-ai"
            ? "Proposed architecture"
            : !hasScene(slug)
              ? "Concept illustration · Not to scale"
              : "3D illustration · No experimental data"}
      </figcaption>
    </figure>
  );
}
function Publication({ data }: { data: NonNullable<Project["publication"]> }) {
  return (
    <aside>
      <h2>Manuscript</h2>
      <p>{data.text}</p>
      {data.citation && <cite>{data.citation}</cite>}
    </aside>
  );
}
export function Study({ p }: { p: Project }) {
  const next =
    projects[
      (projects.findIndex((v) => v.slug === p.slug) + 1) % projects.length
    ];
  return (
    <article className="study">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: p.title,
            description: p.summary,
            author: { "@type": "Person", name: "Yoon Jang" },
          }),
        }}
      />
      <div className="projectOverview">
        <div className="pageHead">
          <small>
            <a href={sitePath("/" + p.area)}>{p.area}</a> / {p.status}
          </small>
          <h1>{p.title}</h1>
          <p>{p.subtitle}</p>
          <p className="summary">{p.summary}</p>
          <div className="meta">{p.fields.join(" · ")}</div>
        </div>
        <Figure {...p} />
      </div>
      <div className="prose">
        {p.sections.map(([title, ...body]) => (
          <section key={title}>
            <h2>{title}</h2>
            <div>
              {body.map((s) => (
                <p key={s}>{s}</p>
              ))}
              {title === "What the walls tell us" && (
                <div
                  className="equation"
                  dangerouslySetInnerHTML={{
                    __html: katex.renderToString(
                      String.raw`w_i \propto \exp\left(-\frac{\|z-\hat z_i\|^2}{2\sigma^2}\right)`,
                      { displayMode: true },
                    ),
                  }}
                />
              )}
            </div>
          </section>
        ))}
        {p.publication && <Publication data={p.publication} />}
        {p.comparison && <Comparison images={p.comparison} />}
        {p.gallery?.map(([src, caption]) => (
          <figure key={src}>
            <img src={src} alt={caption} />
            <figcaption>{caption}</figcaption>
          </figure>
        ))}
        {p.video && <video src={p.video} controls />}
        {p.code && (
          <pre>
            <code>{p.code}</code>
          </pre>
        )}
        {p.resources?.map(([title, url]) => (
          <p key={url}>
            <a href={sitePath(url)}>{title} ↗</a>
          </p>
        ))}
        <div className="next">
          <a href={sitePath("/" + p.area)}>← All {p.area}</a>
          <a href={sitePath(route(next))}>Next · {next.short} →</a>
        </div>
      </div>
    </article>
  );
}
