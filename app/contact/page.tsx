import { sitePath } from "../../lib/path";
import { Heading } from "../../components/Projects";
import { profile } from "../../content/profile";
import { meta } from "../../lib/meta";
export const metadata = meta(
  "Contact",
  "Questions about robotics, computer vision and student research.",
  "/contact",
);
export default function Contact() {
  return (
    <section className="prose">
      <Heading title="Contact" tag={profile.place} />
      <p>
        I’m especially interested in conversations about robotics, computer
        vision and student research.
      </p>
      {Object.values(profile.links).some(Boolean) ? (
        Object.entries(profile.links).map(
          ([k, url]) =>
            url && (
              <p key={k}>
                <a className="contactLink" href={sitePath(url)}>
                  {k === "Email" ? url.slice(7) : k} ↗
                </a>
              </p>
            ),
        )
      ) : (
        <p>I’m keeping my contact details private for now.</p>
      )}
      <div className="next">
        <a href={sitePath("/research")}>Research →</a>
        <a href={sitePath("/engineering")}>Engineering →</a>
      </div>
    </section>
  );
}
