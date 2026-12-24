import { sitePath } from "../lib/path";
import { Feed } from "../components/Feed";
import { projects } from "../content/projects";
import Wheel from "../components/Wheel";
import { profile as p } from "../content/profile";
import { meta } from "../lib/meta";
export const metadata = meta(
  "Student researcher and roboticist",
  p.description,
  "/",
);
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="intro">
          <h1>Hi, I’m Yoon.</h1>
          <p>
            I’m a high school student and researcher in {p.place}.{" "}
            {p.description}
          </p>
          <p>{p.lead}</p>
          <a className="textlink" href={sitePath("/about")}>
            More about me
          </a>
        </div>
        <Wheel />
      </section>
      <section id="work">
        <h2>Selected work</h2>
        <Feed items={projects.slice(0, 4)} home />
      </section>
      <section className="block">
        <h2>Currently exploring</h2>
        {p.interests.map(([t, q]) => (
          <div key={t} className="row">
            <h3>{t}</h3>
            <p>{q}</p>
          </div>
        ))}
      </section>
    </>
  );
}
