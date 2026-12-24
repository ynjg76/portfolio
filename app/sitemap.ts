import { sitePath } from "../lib/path";
export const dynamic = "force-static";
import { projects, route } from "../content/projects";
export default function sitemap() {
  const url = process.env.SITE_URL;
  return url
    ? [
        "/",
        "/research",
        "/engineering",
        "/experience",
        "/about",
        "/contact",
        ...projects.map(route),
      ].map((path) => ({ url: new URL(sitePath(path), url).href }))
    : [];
}
