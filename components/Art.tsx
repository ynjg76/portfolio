import { Demo } from "./Demos";
import { hasScene } from "../lib/scenes";
export function Art({ slug }: { slug: string }) {
  if (hasScene(slug)) return <Demo slug={slug} />;
  return (
    <svg viewBox="0 0 640 400" aria-hidden>
      <Mechanism />
    </svg>
  );
}
function Mechanism() {
  return (
    <g stroke="#344856" strokeWidth="4" strokeLinejoin="round" fill="#fcf9f2">
      <rect width="640" height="400" stroke="none" fill="#dee6e9" />
      {Array.from({ length: 33 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 20} 0v400M0 ${i * 20}h640`}
          opacity=".09"
          strokeWidth="1"
        />
      ))}
      <path d="M71 335H555M119 335L151 272H250L276 335ZM174 278L246 70L291 83L229 286Z" />
      <path d="M275 58L457 145L440 184L244 106Z" />
      {[
        [202, 271],
        [265, 84],
        [450, 165],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="38" />
          <circle cx={x} cy={y} r="19" fill="#e66340" />
        </g>
      ))}
      <path d="M450 203V228M418 259V228H482V259" fill="none" strokeWidth="11" />
      <rect x="427" y="286" width="48" height="48" fill="#e66340" />
    </g>
  );
}
