// One continuous stepped shell, with separate pivots for the feet and flippers.
export default function Voxel() {
  return (
    <svg viewBox="0 0 48 32">
      <defs>
        <linearGradient id="shell" x2="0" y2="1">
          <stop stopColor="#808aff" />
          <stop offset="1" stopColor="#5260df" />
        </linearGradient>
      </defs>
      <ellipse
        className="shadow"
        cx="24"
        cy="31"
        rx="17"
        ry="1.5"
        fill="#353887"
        opacity=".18"
      />
      <g className="puppet">
        <path className="backFoot" fill="#3945ac" d="M27 24h7v3h2v5h-9z" />
        <path className="frontFoot" fill="#4654cf" d="M13 24h7v3h2v5h-9z" />
        <g className="torso">
          <path
            className="backArm"
            fill="#424fc9"
            d="M35 17h6v3h4v7h-6v-3h-4z"
          />
          <path fill="#424ebc" d="M7 24V12h4V7h5V3h12l6 3-20 21z" />
          <path
            fill="#a0abff"
            d="M16 3h12l6 3H22zM11 7h5l6 3h-5zM7 12h4l6 3h-4z"
          />
          <path fill="url(#shell)" d="M13 27V15h4v-5h5V6h12v4h4v5h3v12z" />
          <g className="look">
            <path
              className="eyes"
              fill="#141838"
              d="M20 16h4v7h-4zm12 0h4v7h-4z"
            />
          </g>
          <g className="frontArm">
            <path fill="#5360dc" d="M3 23h4v-4h6v7H9v4H3z" />
            <path fill="#8492ff" d="M3 23l4-4h6l-4 4z" />
          </g>
        </g>
      </g>
    </svg>
  );
}
