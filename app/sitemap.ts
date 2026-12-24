import { sitePath } from "../lib/path";
export const dynamic = "force-static";
import { projects, route } from "../content/projects";
import { articles } from "../content/articles";
export default function sitemap() {
  const url = process.env.SITE_URL;
  return url
    ? [
        "/",
        "/research",
        "/engineering",
        "/experience",
        "/writing",
        "/about",
        "/contact",
        ...projects.map(route),
        ...articles.map((a) => "/writing/" + a.slug),
      ].map((path) => ({ url: new URL(sitePath(path), url).href }))
    : [];
}
