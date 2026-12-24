import { sitePath } from "../../lib/path";
import { Heading } from "../../components/Projects";
import { experience } from "../../content/background";
import { profile } from "../../content/profile";
import { meta } from "../../lib/meta";
export const metadata = meta(
  "Experience",
  "Education, research, robotics, leadership and competitive debate.",
  "/experience",
);
export default function Experience() {
  return (
    <section className="block">
      <Heading
        title="Experience"
        sub="Education, research, robotics and life outside the workshop."
      />
      {profile.resume && (
        <a className="textlink" href={sitePath(profile.resume)} download>
          Download résumé
        </a>
      )}
      {experience.map(([date, title, text]) => (
        <div className="entry" key={title}>
          <small>{date}</small>
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
