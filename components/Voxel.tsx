// Orthographic blocks with a separate top and left face. The front face's
// right edge stays at x + w, so every contact can sit flush with the wall.
function Block({
  x,
  y,
  w,
  h,
  d = 4,
  shade = false,
  contact,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  d?: number;
  shade?: boolean;
  contact?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        fill={shade ? "#535bc9" : "#8994ff"}
        d={`M0 0l${-d} ${-d / 2}h${w}l${d} ${d / 2}Z`}
      />
      <path
        fill={shade ? "#303795" : "#404bc0"}
        d={`M0 0l${-d} ${-d / 2}v${h}l${d} ${d / 2}Z`}
      />
      <rect
        data-contact={contact}
        width={w}
        height={h}
        fill={shade ? "#454fc0" : "#616ff0"}
      />
    </g>
  );
}

function Body() {
  return (
    <>
      <Block x={13} y={22} w={27} h={14} d={8} />
      <Block x={17} y={18} w={19} h={4} d={8} />
      <Block x={21} y={15} w={11} h={3} d={8} />
      <g className="eyes" fill="#151839">
        <rect x={20} y={25} width={3.5} height={7} />
        <rect x={32} y={25} width={3.5} height={7} />
      </g>
    </>
  );
}

export default function Voxel() {
  return (
    <svg viewBox="0 0 48 40">
      <g className="normal">
        <g className="feet">
          <Block x={16} y={36} w={7} h={4} shade />
          <Block x={31} y={36} w={7} h={4} shade />
        </g>
        <g className="farArm">
          <Block x={41} y={32} w={7} h={6} shade />
        </g>
        <Body />
        <g className="nearArm">
          <Block x={4} y={34} w={7} h={6} />
          <Block x={9} y={31} w={4} h={6} />
        </g>
      </g>
      <g className="grip">
        {/* Stagger the far limbs so both hands and both feet read at 36px. */}
        <Block x={28} y={9} w={16} h={5} shade />
        <Block x={42} y={2} w={6} h={9} shade contact="far-hand" />
        <Block x={29} y={24} w={17} h={5} shade />
        <Block x={42} y={23} w={6} h={7} shade contact="far-foot" />
        <g transform="translate(-4.8 -8) scale(.96 1)">
          <Body />
        </g>
        <Block x={19} y={30} w={8} h={8} />
        <Block x={26} y={34} w={18} h={6} />
        <Block x={41} y={33} w={7} h={7} contact="near-foot" />
        <Block x={35} y={16} w={10} h={5} />
        <Block x={41} y={14} w={7} h={6} contact="near-hand" />
      </g>
    </svg>
  );
}
