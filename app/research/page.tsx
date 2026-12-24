import { Archive, archiveMeta } from "../../components/Projects";
export const metadata = archiveMeta("research");
export default function Page() {
  return <Archive area="research" />;
}
