import { sitePath } from "../lib/path";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import math from "remark-math";
import katex from "rehype-katex";
import highlight from "rehype-highlight";
import "katex/dist/katex.min.css";
import { articles, type Article } from "../content/articles";
import { Figure } from "../components/Projects";
export default function Post({ a }: { a: Article }) {
  const toc = Array.from(a.body.matchAll(/^## (.+)$/gm), (m) => m[1]),
    related = articles.filter(
      (v) => v.slug !== a.slug && v.category === a.category,
    );
  const id = (s: string) => s.toLowerCase().replace(/\W+/g, "-");
  return (
    <article className="prose">
      <div className="pageHead">
        <small>
          {a.date} / {a.category} /{" "}
          {Math.ceil(a.body.split(/\s+/).length / 220)} min read
        </small>
        <h1>{a.title}</h1>
      </div>
      {toc.length > 3 && (
        <ol>
          {toc.map((t) => (
            <li key={t}>
              <a href={"#" + id(t)}>{t}</a>
            </li>
          ))}
        </ol>
      )}
      <Markdown
        remarkPlugins={[gfm, math]}
        rehypePlugins={[katex, highlight]}
        components={{
          h2: ({ children }) => <h2 id={id(String(children))}>{children}</h2>,
          img: ({ src, alt, title }) => (
            <span>
              <img src={src} alt={alt} />
              <span className="caption">{title}</span>
            </span>
          ),
        }}
      >
        {a.body}
      </Markdown>
      {a.figure && <Figure slug={a.figure} />}
      {related.length > 0 && <h2>Related writing</h2>}
      {related.map((v) => (
        <p key={v.slug}>
          <a href={sitePath("/writing/" + v.slug)}>{v.title}</a>
        </p>
      ))}
    </article>
  );
}
