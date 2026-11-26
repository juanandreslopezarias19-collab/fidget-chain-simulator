/**
 * Tiny verlet chain simulation for the fidget stage.
 *
 * Three rigid pieces hang from a fixed anchor at the top. Each piece is a
 * body with a centre position, a velocity and an angle. Joints are elastic
 * distance constraints solved with a few relaxation iterations per frame,
 * which gives the chain its soft, springy, foldable feel.
 */

export type Vec = { x: number; y: number };

export type PieceKind = "buckle" | "teardrop";

export interface PieceSpec {
  kind: PieceKind;
  /** Half-height of the piece in stage units. */
  halfHeight: number;
  /** Half-width of the piece in stage units. */
  halfWidth: number;
}

export interface PieceState {
  kind: PieceKind;
  x: number;
  y: number;
  angle: number;
  halfHeight: number;
  halfWidth: number;
}

interface Body {
  x: number;
  y: number;
  px: number;
  py: number;
  angle: number;
  pAngle: number;
  halfHeight: number;
  halfWidth: number;
  kind: PieceKind;
}

export interface ChainOptions {
  anchor: Vec;
  specs: PieceSpec[];
  /** Distance between consecutive piece centres. */
  spacing: number;
}

const GRAVITY = 0.55;
const DAMPING = 0.985;
const ANGULAR_DAMPING = 0.94;
const ITERATIONS = 6;
const MAX_SPEED = 60;

export class ChainSim {
  private bodies: Body[] = [];
  private anchor: Vec;
  private spacing: number;
  private grabbed: number | null = null;
  private grabTarget: Vec = { x: 0, y: 0 };
  private grabAngleTarget: number | null = null;
  private grabStiffness = 0.35;
  private spinVelocity = 0;

  constructor(options: ChainOptions) {
    this.anchor = { ...options.anchor };
    this.spacing = options.spacing;
    let y = this.anchor.y;
    for (const spec of options.specs) {
      y += options.spacing;
      this.bodies.push({
        x: this.anchor.x,
        y,
        px: this.anchor.x,
        py: y,
        angle: 0,
        pAngle: 0,
        halfHeight: spec.halfHeight,
        halfWidth: spec.halfWidth,
        kind: spec.kind,
      });
    }
  }

  /** Re-anchor the chain (e.g. after a resize) and settle it vertically. */
  reset(anchor: Vec, spacing: number) {
    this.anchor = { ...anchor };
    this.spacing = spacing;
    this.grabbed = null;
    this.grabAngleTarget = null;
    this.spinVelocity = 0;
    let y = anchor.y;
    for (const body of this.bodies) {
      y += spacing;
      body.x = anchor.x;
      body.y = y;
      body.px = anchor.x;
      body.py = y;
      body.angle = 0;
      body.pAngle = 0;
    }
  }

  get count() {
    return this.bodies.length;
  }

  /** Hit-test a stage-space point against every piece, topmost first. */
  pick(point: Vec): number | null {
    for (let i = this.bodies.length - 1; i >= 0; i -= 1) {
      const body = this.bodies[i];
      const dx = point.x - body.x;
      const dy = point.y - body.y;
      const cos = Math.cos(-body.angle);
      const sin = Math.sin(-body.angle);
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;
      const pad = 10;
      if (
        Math.abs(lx) <= body.halfWidth + pad &&
        Math.abs(ly) <= body.halfHeight + pad
      ) {
        return i;
      }
    }
    return null;
  }

  grab(index: number, point: Vec) {
    this.grabbed = index;
    this.grabTarget = { ...point };
    this.grabAngleTarget = null;
    this.spinVelocity = 0;
  }

  /** Move the grabbed piece toward the pointer. */
  drag(point: Vec, dt: number) {
    if (this.grabbed === null) return;
    const body = this.bodies[this.grabbed];
    const dx = point.x - body.x;
    const dy = point.y - body.y;
    const dist = Math.hypot(dx, dy);
    // Fast gestures follow harder; slow ones stay soft and elastic.
    const speed = dist / Math.max(dt, 1 / 120);
    const stiffness = Math.min(0.85, 0.28 + speed / 2600);
    this.grabStiffness = stiffness;
    this.grabTarget = { ...point };
  }

  /** Spin the grabbed buckle around its own axis. */
  spin(deltaAngle: number) {
    if (this.grabbed === null) return;
    const body = this.bodies[this.grabbed];
    if (body.kind !== "buckle") return;
    this.spinVelocity += deltaAngle * 0.9;
  }

  release() {
    if (this.grabbed === null) return;
    const body = this.bodies[this.grabbed];
    // Carry the pointer's momentum into the piece so flicks throw it.
    body.px = body.x - (body.x - body.px) * 1.4;
    body.py = body.y - (body.y - body.py) * 1.4;
    body.pAngle = body.angle - this.spinVelocity;
    this.grabbed = null;
    this.grabAngleTarget = null;
    this.spinVelocity = 0;
  }

  get grabbedIndex() {
    return this.grabbed;
  }

  step(dt: number) {
    const dtScale = Math.min(2, Math.max(0.5, dt * 60));
    const bodies = this.bodies;

    for (let i = 0; i < bodies.length; i += 1) {
      const body = bodies[i];
      if (i === this.grabbed) {
        // Elastic follow toward the pointer.
        const k = this.grabStiffness;
        const nx = body.x + (this.grabTarget.x - body.x) * k;
        const ny = body.y + (this.grabTarget.y - body.y) * k;
        body.px = body.x;
        body.py = body.y;
        body.x = nx;
        body.y = ny;
        if (body.kind === "buckle") {
          body.pAngle = body.angle;
          body.angle += this.spinVelocity;
          this.spinVelocity *= 0.9;
        }
        continue;
      }

      const vx = (body.x - body.px) * DAMPING;
      const vy = (body.y - body.py) * DAMPING;
      body.px = body.x;
      body.py = body.y;
      const clampedVx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, vx));
      const clampedVy = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, vy));
      body.x += clampedVx;
      body.y += clampedVy + GRAVITY * dtScale;

      const av = (body.angle - body.pAngle) * ANGULAR_DAMPING;
      body.pAngle = body.angle;
      body.angle += av;
    }

    for (let iter = 0; iter < ITERATIONS; iter += 1) {
      this.solveJoints();
    }
  }

  private solveJoints() {
    const bodies = this.bodies;
    for (let i = 0; i < bodies.length; i += 1) {
      const upper = i === 0 ? null : bodies[i - 1];
      const lower = bodies[i];
      const anchorPoint = upper
        ? { x: upper.x, y: upper.y }
        : { x: this.anchor.x, y: this.anchor.y };
      const rest = this.spacing;
      const dx = lower.x - anchorPoint.x;
      const dy = lower.y - anchorPoint.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const diff = (dist - rest) / dist;
      const stiffness = 0.5;
      const ox = dx * diff * stiffness;
      const oy = dy * diff * stiffness;

      const lowerFixed = i === this.grabbed;
      const upperFixed = upper !== null && i - 1 === this.grabbed;

      if (lowerFixed && upperFixed) continue;
      if (lowerFixed) {
        if (upper) {
          upper.x += ox * 2;
          upper.y += oy * 2;
        }
        continue;
      }
      if (upperFixed) {
        lower.x -= ox * 2;
        lower.y -= oy * 2;
        continue;
      }
      lower.x -= ox;
      lower.y -= oy;
      if (upper) {
        upper.x += ox;
        upper.y += oy;
      }
    }
  }

  /** Read-only snapshot for rendering. */
  snapshot(): PieceState[] {
    return this.bodies.map((body) => ({
      kind: body.kind,
      x: body.x,
      y: body.y,
      angle: body.angle,
      halfHeight: body.halfHeight,
      halfWidth: body.halfWidth,
    }));
  }

  /** Joint positions between pieces (and the anchor) for drawing pivots. */
  joints(): Vec[] {
    const points: Vec[] = [{ ...this.anchor }];
    for (const body of this.bodies) {
      points.push({ x: body.x, y: body.y });
    }
    return points;
  }
}
