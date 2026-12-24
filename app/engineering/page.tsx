import { Archive, archiveMeta } from "../../components/Projects";
export const metadata = archiveMeta("engineering");
export default function Page() {
  return <Archive area="engineering" />;
}
