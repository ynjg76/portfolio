import { Study } from "../../../components/Projects";
import Post from "../../../components/Post";
import { projects, route } from "../../../content/projects";
import { articles } from "../../../content/articles";
import { meta } from "../../../lib/meta";
import { notFound } from "next/navigation";
import "katex/dist/katex.min.css";
type Props = { params: Promise<{ area: string; slug: string }> };
export function generateStaticParams() {
  return [
    ...projects.map(({ area, slug }) => ({ area, slug })),
    ...articles.map(({ slug }) => ({ area: "writing", slug })),
  ];
}
async function get({ params }: Props) {
  const { slug, area } = await params;
  if (area === "writing")
    return articles.find((a) => a.slug === slug) ?? notFound();
  return projects.find((p) => p.slug === slug && p.area === area) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await get(props);
  return "body" in p
    ? meta(p.title, p.description, "/writing/" + p.slug)
    : meta(p.title, p.summary, route(p));
}
export default async function Page(props: Props) {
  const p = await get(props);
  return "body" in p ? <Post a={p} /> : <Study p={p} />;
}
