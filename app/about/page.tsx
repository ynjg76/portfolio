import { sitePath } from "../../lib/path";
import { Heading } from "../../components/Projects";
import { profile as p } from "../../content/profile";
import { questions } from "../../content/background";
import { meta } from "../../lib/meta";
export const metadata = meta("About", p.bio, "/about");
export default function About() {
  return (
    <article className="prose">
      <Heading title="Hi, I’m Yoon" />
      {p.portrait && <img src={p.portrait} alt="Yoon Jang" />}
      <p>{p.bio}</p>
      <p>
        Building competition robots gave me a way to ask a surprisingly
        difficult question. When a robot ends up in the wrong place, did it move
        differently than I expected, or did it misunderstand where it was to
        begin with?
      </p>
      <p>
        I keep coming back to that question in{" "}
        <a href={sitePath("/research")}>my research</a>. I’m interested in what
        a camera can tell us about a busy intersection and how a robot could use
        the room around it to make sense of a request. I’d like to understand
        when an autonomous system can be useful to someone who needs help with a
        physical task.
      </p>
      <p>
        I also mentor younger robotics teams and students working on research
        projects. Explaining why a mechanism works is a good way to find the
        parts I still have questions about.
      </p>
      <p>{p.outside}</p>
      <h2>Things I’m curious about.</h2>
      <ul>
        {questions.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
      <div className="next">
        <a href={sitePath("/experience")}>Experience and leadership →</a>
        <a href={sitePath("/contact")}>Contact →</a>
      </div>
    </article>
  );
}
