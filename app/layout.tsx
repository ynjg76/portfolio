import { sitePath } from "../lib/path";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "@fontsource-variable/newsreader/index.css";
import "./style.css";
import { Nav } from "../components/Nav";
import { profile as p } from "../content/profile";
import { ArrowUp } from "lucide-react";
const domain = process.env.SITE_URL;
export const metadata = {
  metadataBase: new URL(domain || "http://localhost:3000"),
  title: {
    default: "Yoon Jang — Student researcher & roboticist",
    template: "%s — Yoon Jang",
  },
  description: p.description,
};
function Social() {
  return Object.entries(p.links).map(
    ([k, v]) =>
      v && (
        <a key={k} href={sitePath(v)}>
          {k} ↗
        </a>
      ),
  );
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.classList.toggle('dark',localStorage.theme==='dark')}catch{}",
          }}
        />
      </head>
      <body id="top">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: p.name,
              description: p.bio,
              url: domain,
            }),
          }}
        />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav />
        <main className="wrap" id="main">
          {children}
        </main>
        <footer>
          <div className="wrap">
            <div>
              <strong>{p.name}</strong>
              <br />
              {p.place}
            </div>
            <div>
              {[
                "Research",
                "Engineering",
                "Writing",
                "Experience",
                "Contact",
              ].map((s) => (
                <a key={s} href={sitePath("/" + s.toLowerCase())}>
                  {s}
                </a>
              ))}
              <Social />
            </div>
            <div>
              <a href="#top">
                Back to top <ArrowUp size={16} />
              </a>
              <small>Updated {new Date().toISOString().slice(0, 10)}</small>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
