import { Study } from "../../../components/Projects";
import { projects, route } from "../../../content/projects";
import { meta } from "../../../lib/meta";
import { notFound } from "next/navigation";
import "katex/dist/katex.min.css";
type Props = { params: Promise<{ area: string; slug: string }> };
export function generateStaticParams() {
  return [...projects.map(({ area, slug }) => ({ area, slug }))];
}
async function get({ params }: Props) {
  const { slug, area } = await params;
  return projects.find((p) => p.slug === slug && p.area === area) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await get(props);
  return meta(p.title, p.summary, route(p));
}
export default async function Page(props: Props) {
  const p = await get(props);
  return <Study p={p} />;
}
