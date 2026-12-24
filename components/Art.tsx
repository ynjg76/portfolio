import { sitePath } from "../lib/path";
const arms = [0, 90, 180, 270];
export function Car({
  x = 0,
  y = 0,
  a = 0,
  color = "#f35d36",
}: {
  x?: number;
  y?: number;
  a?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect x="-7" y="-13" width="17" height="31" rx="5" fill="#0004" />
      <rect x="-8" y="-15" width="16" height="30" rx="4" fill={color} />
      <path d="M-6-9H6L5-4H-5ZM-6 10H6L5 6H-5Z" fill="#283338" />
      <path d="M-6-13h3m6 0h3" stroke="white" />
    </g>
  );
}
export function Road({ cross = false }: { cross?: boolean }) {
  return (
    <>
      <rect width="640" height="400" fill="#ccd4bc" />
      {Array.from({ length: 90 }, (_, i) => {
        const x = (i * 277) % 640,
          y = (i * i * 43) % 400;
        if (
          Math.abs(x - 320) < 70 ||
          Math.abs(y - 200) < 70 ||
          (!cross && Math.hypot(x - 320, y - 200) < 162)
        )
          return null;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={14 + (i % 13)} cx="4" cy="6" fill="#566b5144" />
            <circle
              r={14 + (i % 13)}
              fill={["#97ad88", "#779679", "#a8b993"][i % 3]}
            />
            <circle r={10 + (i % 11)} cx="-3" cy="-4" fill="#fff1" />
          </g>
        );
      })}
      {[106, 88, 78].map((w, i) => (
        <g
          key={w}
          stroke={["#ebe7da", "#f9f8ec", "#515962"][i]}
          strokeWidth={w}
          fill="none"
        >
          <path d="M0 200H640M320 0V400" />
          {!cross && <circle cx="320" cy="200" r="100" strokeWidth={w - 42} />}
          {arms.map((a) => (
            <path
              key={a}
              transform={`rotate(${a} 320 200)`}
              d={
                cross
                  ? "M340 290Q340 220 410 220"
                  : "M340 365Q340 300 398 268Q422 220 488 220"
              }
              strokeWidth={w - 38}
            />
          ))}
        </g>
      ))}
      {arms.map((a) => (
        <g key={a} transform={`rotate(${a} 320 200)`}>
          <path
            d={cross ? "M320 282V530" : "M320 363V530"}
            stroke="#f6ce80"
            strokeWidth="2"
            strokeDasharray="12 5"
          />
          {cross ? (
            <path
              d="M285 265H355"
              stroke="#f8f6ec"
              strokeWidth="26"
              strokeDasharray="5 5"
            />
          ) : (
            <>
              <path d="M320 365L309 328Q320 322 331 328Z" fill="#ede8d4" />
              <path
                d="M331 326L366 340"
                stroke="white"
                strokeDasharray="4 3"
                strokeWidth="3"
              />
            </>
          )}
        </g>
      ))}
      {!cross && (
        <>
          <circle cx="320" cy="200" r="54" fill="#a0b48b" />
          <circle
            cx="320"
            cy="200"
            r="42"
            stroke="#f1f3db"
            fill="none"
            strokeDasharray="2 5"
          />
        </>
      )}
    </>
  );
}
export function Field() {
  return (
    <>
      <rect width="640" height="400" fill="#26343c" />
      {Array.from({ length: 17 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 40} 0v400M0 ${i * 40}h640`}
          stroke="#ffffff18"
        />
      ))}
      <rect
        x="20"
        y="20"
        width="600"
        height="360"
        stroke="#b4bfc1"
        strokeWidth="4"
        fill="none"
      />
      <path
        d="M22 126L126 22M22 274L126 378"
        stroke="#ed7153"
        strokeWidth="6"
      />
      <path
        d="M514 22L618 126M514 378L618 274"
        stroke="#6db2df"
        strokeWidth="6"
      />
    </>
  );
}
export function Art({ slug }: { slug: string }) {
  if (slug === "odometry-wheel")
    return (
      <img
        src={sitePath("/split.webp")}
        alt="Exploded omniwheel illustration"
      />
    );
  return (
    <svg viewBox="0 0 640 400" aria-hidden>
      {slug === "orbit" ? (
        <>
          <Road />
          <path
            d="M340 400V365Q340 300 376 283A100 100 0 0 0 237 144Q206 180 155 180H0"
            stroke="#ff8157"
            strokeWidth="4"
            strokeDasharray="9 5"
            fill="none"
          />
          {[
            [340, 364, 0],
            [404, 254, -33],
            [418, 179, -103],
            [177, 220, 90],
            [135, 220, 90],
            [300, 28, 180],
            [561, 180, -90],
            [270, 287, 61],
            [85, 180, -90],
          ].map(([x, y, a], i) => (
            <Car
              key={x}
              x={x}
              y={y}
              a={a}
              color={["#ff6334", "#eeeade", "#91c5e1"][i % 3]}
            />
          ))}
        </>
      ) : slug === "collision-prediction" ? (
        <>
          <Road cross />
          <path
            d="M340 400V300Q340 220 413 220H640M385 80V320"
            stroke="#ffaf73"
            strokeWidth="4"
            strokeDasharray="8"
            fill="none"
          />
          <Car x={340} y={307} />
          <circle cx="385" cy="220" r="26" fill="#f9543244" stroke="#fa6944" />
          <circle cx="385" cy="144" r="9" fill="#51e5fc" />
        </>
      ) : slug === "monte-carlo-localization" ? (
        <>
          <Field />
          {Array.from({ length: 400 }, (_, i) => (
            <circle
              key={i}
              cx={Math.round(355 + i * 0.67 * Math.sin(i * 57))}
              cy={Math.round(182 + i * 0.43 * Math.cos(i * 34))}
              r="2.6"
              fill="#ff9663"
              opacity={1 - i / 600}
            />
          ))}
          <path
            d="M20 182H355V20"
            stroke="#b3efed"
            strokeDasharray="6 5"
            fill="none"
          />
          <rect
            x="336"
            y="163"
            width="38"
            height="38"
            fill="#fff"
            transform="rotate(32 355 182)"
          />
        </>
      ) : (
        <Mechanism slug={slug} />
      )}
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
