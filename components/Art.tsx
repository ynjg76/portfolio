import { sitePath } from "../lib/path";
import { Demo } from "./Demos";
import { hasScene } from "../lib/scenes";
export function Art({ slug }: { slug: string }) {
  if (hasScene(slug)) return <Demo slug={slug} />;
  if (slug === "odometry-wheel")
    return (
      <img
        src={sitePath("/split.webp")}
        alt="Exploded omniwheel illustration"
      />
    );
  return (
    <svg viewBox="0 0 640 400" aria-hidden>
      <Mechanism slug={slug} />
    </svg>
  );
}
function Mechanism({ slug }: { slug: string }) {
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
      {slug === "pneumatic-claw" ? (
        <g transform="translate(320 198)">
          <rect x="-45" y="-145" width="90" height="143" />
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`}>
              <path d="M0 -66L158 0Q178 117 70 153L59 122Q135 87 116 25L0 -10Z" />
              <circle cx="86" r="14" />
              <path
                d="M125 44Q126 95 65 135"
                stroke="#da5030"
                strokeWidth="16"
                fill="none"
              />
            </g>
          ))}
        </g>
      ) : slug === "vex-robot" ? (
        <g transform="translate(0 -14)">
          <path d="M151 322L404 70H466L219 322ZM410 322L163 70H218L474 322Z" />
          <rect x="122" y="279" width="408" height="52" fill="#df613d" />
          {[175, 320, 465].map((x) => (
            <g key={x}>
              <circle cx={x} cy="325" r="51" fill="#384550" />
              <circle cx={x} cy="325" r="30" />
            </g>
          ))}
        </g>
      ) : (
        <>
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
          <path
            d="M450 203V228M418 259V228H482V259"
            fill="none"
            strokeWidth="11"
          />
          <rect x="427" y="286" width="48" height="48" fill="#e66340" />
        </>
      )}
    </g>
  );
}
