import type { PieceState } from "@/lib/chainPhysics";

interface ChainPieceProps {
  piece: PieceState;
  index: number;
  active: boolean;
}

const BODY = "#141312";
const BODY_LIGHT = "#26241f";
const RIM = "oklch(0.72 0.13 62)";

/**
 * One chain piece drawn as an SVG group centred on its body position.
 * The buckle is a flat rotating plate; the teardrops are open links.
 */
export function ChainPiece({ piece, index, active }: ChainPieceProps) {
  const { kind, halfHeight, halfWidth } = piece;
  const w = halfWidth * 2;
  const h = halfHeight * 2;

  return (
    <g
      transform={`translate(${piece.x} ${piece.y}) rotate(${(piece.angle * 180) / Math.PI})`}
      style={{
        filter: active
          ? "drop-shadow(0 0 14px rgba(214,150,70,0.35))"
          : undefined,
      }}
    >
      <defs>
        <linearGradient id={`body-${index}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={BODY_LIGHT} />
          <stop offset="45%" stopColor={BODY} />
          <stop offset="100%" stopColor="#0b0a09" />
        </linearGradient>
      </defs>

      {kind === "buckle" ? (
        <BuckleBody w={w} h={h} fill={`url(#body-${index})`} />
      ) : (
        <TeardropBody w={w} h={h} fill={`url(#body-${index})`} />
      )}

      {/* Amber rim-light tracing the silhouette */}
      <g
        fill="none"
        stroke={RIM}
        strokeOpacity={active ? 0.85 : 0.4}
        strokeWidth={1.4}
      >
        {kind === "buckle" ? (
          <BuckleOutline w={w} h={h} />
        ) : (
          <TeardropOutline w={w} h={h} />
        )}
      </g>
    </g>
  );
}

function BuckleBody({ w, h, fill }: { w: number; h: number; fill: string }) {
  const hw = w / 2;
  const hh = h / 2;
  return (
    <g>
      {/* outer frame */}
      <path
        d={`M ${-hw} ${-hh + 14} Q ${-hw} ${-hh} ${-hw + 14} ${-hh} L ${hw - 14} ${-hh} Q ${hw} ${-hh} ${hw} ${-hh + 14} L ${hw} ${hh - 14} Q ${hw} ${hh} ${hw - 14} ${hh} L ${-hw + 14} ${hh} Q ${-hw} ${hh} ${-hw} ${hh - 14} Z`}
        fill={fill}
      />
      {/* inner plate */}
      <rect
        x={-hw + 12}
        y={-hh + 12}
        width={w - 24}
        height={h - 24}
        rx={10}
        fill="#1b1917"
      />
      {/* slot */}
      <rect
        x={-hw + 26}
        y={hh - 34}
        width={w - 52}
        height={9}
        rx={4.5}
        fill="#070606"
      />
      {/* top bar highlight */}
      <rect
        x={-hw + 16}
        y={-hh + 16}
        width={w - 32}
        height={6}
        rx={3}
        fill="#3a352c"
        opacity={0.7}
      />
    </g>
  );
}

function BuckleOutline({ w, h }: { w: number; h: number }) {
  const hw = w / 2;
  const hh = h / 2;
  return (
    <path
      d={`M ${-hw} ${-hh + 14} Q ${-hw} ${-hh} ${-hw + 14} ${-hh} L ${hw - 14} ${-hh} Q ${hw} ${-hh} ${hw} ${-hh + 14} L ${hw} ${hh - 14} Q ${hw} ${hh} ${hw - 14} ${hh} L ${-hw + 14} ${hh} Q ${-hw} ${hh} ${-hw} ${hh - 14} Z`}
    />
  );
}

function TeardropBody({ w, h, fill }: { w: number; h: number; fill: string }) {
  const hw = w / 2;
  const hh = h / 2;
  const outer = teardropPath(hw, hh);
  const inner = teardropPath(hw - 15, hh - 15);
  return (
    <g>
      <path d={outer} fill={fill} fillRule="evenodd" />
      <path d={inner} fill="#0d0c0b" />
      {/* top collar where the joint sits */}
      <rect x={-13} y={-hh - 4} width={26} height={16} rx={5} fill="#1d1b18" />
    </g>
  );
}

function TeardropOutline({ w, h }: { w: number; h: number }) {
  return <path d={teardropPath(w / 2, h / 2)} />;
}

/** Rounded teardrop: narrow at the top, wide and round at the bottom. */
function teardropPath(hw: number, hh: number): string {
  const top = -hh;
  const bottom = hh;
  const neck = hw * 0.42;
  return [
    `M 0 ${top}`,
    `C ${neck} ${top} ${hw} ${top + hh * 0.55} ${hw} ${bottom - hw * 0.9}`,
    `A ${hw} ${hw} 0 0 1 ${-hw} ${bottom - hw * 0.9}`,
    `C ${-hw} ${top + hh * 0.55} ${-neck} ${top} 0 ${top}`,
    "Z",
  ].join(" ");
}
