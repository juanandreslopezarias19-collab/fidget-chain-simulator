import { ChainPiece } from "@/components/fidget/ChainPiece";
import {
  ChainSim,
  type PieceSpec,
  type PieceState,
  type Vec,
} from "@/lib/chainPhysics";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface FidgetStageProps {
  soundEnabled: boolean;
  onGesture: () => void;
}

const SPECS: PieceSpec[] = [
  { kind: "buckle", halfHeight: 62, halfWidth: 46 },
  { kind: "teardrop", halfHeight: 70, halfWidth: 44 },
  { kind: "teardrop", halfHeight: 70, halfWidth: 44 },
];

const SPACING = 118;

export function FidgetStage({ soundEnabled, onGesture }: FidgetStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const simRef = useRef<ChainSim | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const pointerRef = useRef<Vec | null>(null);
  const lastPointerRef = useRef<Vec | null>(null);
  const lastAngleRef = useRef<number | null>(null);
  const gestureCountedRef = useRef(false);
  const soundRef = useRef(soundEnabled);
  const onGestureRef = useRef(onGesture);

  const [pieces, setPieces] = useState<PieceState[]>([]);
  const [joints, setJoints] = useState<Vec[]>([]);
  const [grabbed, setGrabbed] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  soundRef.current = soundEnabled;
  onGestureRef.current = onGesture;

  const anchor = useMemo<Vec>(
    () => ({ x: size.width / 2, y: Math.max(72, size.height * 0.14) }),
    [size.width, size.height],
  );

  // Keep the simulation in sync with the stage size.
  useEffect(() => {
    if (size.width === 0 || size.height === 0) return;
    if (!simRef.current) {
      simRef.current = new ChainSim({ anchor, specs: SPECS, spacing: SPACING });
    } else {
      simRef.current.reset(anchor, SPACING);
    }
    setPieces(simRef.current.snapshot());
    setJoints(simRef.current.joints());
  }, [anchor, size.width, size.height]);

  // Animation loop.
  useEffect(() => {
    const tick = (time: number) => {
      const sim = simRef.current;
      if (sim) {
        const dt = lastTimeRef.current
          ? Math.min(0.05, (time - lastTimeRef.current) / 1000)
          : 1 / 60;
        lastTimeRef.current = time;
        sim.step(dt);
        setPieces(sim.snapshot());
        setJoints(sim.joints());
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTimeRef.current = 0;
    };
  }, []);

  const toStage = useCallback((clientX: number, clientY: number): Vec => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: clientX, y: clientY };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      const sim = simRef.current;
      if (!sim) return;
      const point = toStage(event.clientX, event.clientY);
      const index = sim.pick(point);
      if (index === null) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      sim.grab(index, point);
      setGrabbed(index);
      pointerRef.current = point;
      lastPointerRef.current = point;
      lastAngleRef.current = null;
      gestureCountedRef.current = false;
      if (soundRef.current) {
        onGestureRef.current();
      }
    },
    [toStage],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      const sim = simRef.current;
      if (!sim || sim.grabbedIndex === null) return;
      const point = toStage(event.clientX, event.clientY);
      const now = performance.now();
      const dt = Math.max(1 / 240, (now - (lastTimeRef.current || now)) / 1000);
      sim.drag(point, dt);

      const previous = lastPointerRef.current;
      if (previous) {
        const dx = point.x - previous.x;
        const dy = point.y - previous.y;
        if (Math.hypot(dx, dy) > 2) {
          const angle = Math.atan2(dy, dx);
          if (lastAngleRef.current !== null) {
            let delta = angle - lastAngleRef.current;
            if (delta > Math.PI) delta -= Math.PI * 2;
            if (delta < -Math.PI) delta += Math.PI * 2;
            sim.spin(delta);
          }
          lastAngleRef.current = angle;
        }
      }
      lastPointerRef.current = point;
      pointerRef.current = point;

      if (!gestureCountedRef.current) {
        gestureCountedRef.current = true;
        onGestureRef.current();
      }
    },
    [toStage],
  );

  const endGesture = useCallback((event: React.PointerEvent<SVGSVGElement>) => {
    const sim = simRef.current;
    if (!sim) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    sim.release();
    setGrabbed(null);
    pointerRef.current = null;
    lastPointerRef.current = null;
    lastAngleRef.current = null;
  }, []);

  // Track the stage size.
  useEffect(() => {
    const element = svgRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svgRef}
      className="fidget-surface absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endGesture}
      onPointerCancel={endGesture}
      onPointerLeave={(event) => {
        if (event.buttons === 0) endGesture(event);
      }}
      data-ocid="fidget.canvas_target"
      aria-label="Cadena articulada interactiva"
    >
      <title>Cadena articulada interactiva</title>
      <desc>
        Arrastra cualquier pieza para doblar, balancear y girar la cadena.
      </desc>
      <defs>
        <radialGradient id="stage-glow" cx="50%" cy="34%" r="52%">
          <stop
            offset="0%"
            stopColor="oklch(0.72 0.13 62)"
            stopOpacity="0.16"
          />
          <stop
            offset="55%"
            stopColor="oklch(0.72 0.13 62)"
            stopOpacity="0.04"
          />
          <stop offset="100%" stopColor="oklch(0.72 0.13 62)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="100%" height="100%" fill="url(#stage-glow)" />

      {/* anchor ring */}
      <g>
        <circle
          cx={anchor.x}
          cy={anchor.y}
          r={9}
          fill="none"
          stroke="oklch(0.72 0.13 62)"
          strokeOpacity={0.55}
          strokeWidth={2}
        />
        <circle cx={anchor.x} cy={anchor.y} r={3} fill="oklch(0.72 0.13 62)" />
      </g>

      {/* joints */}
      {joints.slice(1).map((joint) => (
        <g key={`joint-${joint.x.toFixed(1)}-${joint.y.toFixed(1)}`}>
          <circle
            cx={joint.x}
            cy={joint.y}
            r={7}
            fill="#0b0a09"
            stroke="oklch(0.72 0.13 62)"
            strokeOpacity={0.6}
            strokeWidth={1.6}
          />
          <circle
            cx={joint.x}
            cy={joint.y}
            r={2.4}
            fill="oklch(0.72 0.13 62)"
          />
        </g>
      ))}

      {pieces.map((piece, index) => (
        <ChainPiece
          key={`piece-${piece.kind}-${index}`}
          piece={piece}
          index={index}
          active={grabbed === index}
        />
      ))}
    </svg>
  );
}
