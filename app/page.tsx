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
          <h1>{p.name}</h1>
          <p>
            I’m a high school student and researcher in {p.place}.{" "}
            {p.description}
          </p>
          <a className="textlink" href={sitePath("/about")}>
            About me
          </a>{" "}
          <a className="textlink" href={sitePath("/experience")}>
            Experience
          </a>
        </div>
        <Wheel />
      </section>
      <section id="work">
        <div className="workHeading">
          <h2>Selected projects</h2>
          <div>
            <a href={sitePath("/research")}>All research ↗</a>
            <a href={sitePath("/engineering")}>All engineering ↗</a>
          </div>
        </div>
        <Feed
          items={projects.filter((p) =>
            [
              "orbit",
              "monte-carlo-localization",
              "collision-prediction",
              "embodied-ai",
            ].includes(p.slug),
          )}
          home
        />
      </section>
    </>
  );
}
