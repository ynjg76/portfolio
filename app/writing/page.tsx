import { sitePath } from "../../lib/path";
import { Heading } from "../../components/Projects";
import { articles } from "../../content/articles";
import { proposals } from "../../content/background";
import { meta } from "../../lib/meta";
export const metadata = meta(
  "Writing",
  "Technical notes and essay ideas about robotics, research and uncertainty.",
  "/writing",
);
export default function Writing() {
  return (
    <section className="block">
      <Heading
        title="Writing"
        sub="Technical notes, research questions and personal essays."
      />
      {articles.map((a) => (
        <a key={a.slug} className="entry" href={sitePath("/writing/" + a.slug)}>
          <small>{a.date}</small>
          <h3>{a.title}</h3>
        </a>
      ))}
      <h2>Essay ideas</h2>
      <p className="ideas">These are working titles for future pieces.</p>
      {proposals
        .filter(([, t]) => !articles.some((a) => a.title === t))
        .map(([cat, t]) => (
          <div className="entry" key={t}>
            <small>{cat}</small>
            <h3>{t}</h3>
          </div>
        ))}
    </section>
  );
}
