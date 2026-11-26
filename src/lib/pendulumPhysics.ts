export interface PendulumState {
  // Vertical drop displacement from resting position (positive = raised above resting hang)
  dropOffset: number;
  dropVelocity: number;

  // Primary lanyard swing angle around top-right mount (positive = swung toward right)
  strapAngle: number;
  strapVelocity: number;

  // Secondary card hinge angle relative to strap clasp
  cardSwingAngle: number;
  cardSwingVelocity: number;

  // Torsional spin around vertical lanyard axis
  torsionAngle: number;
  torsionVelocity: number;

  // Cursor-driven tilt
  tiltX: number;
  tiltY: number;
  tiltVx: number;
  tiltVy: number;

  // Interactive click flip rotation (0 <-> PI)
  flipAngle: number;
  flipVelocity: number;
  targetFlip: number;

  time: number;
  settled: boolean;
  catchTriggered: boolean;
}

export function createInitialPendulumState(reducedMotion = false): PendulumState {
  if (reducedMotion) {
    return {
      dropOffset: 0,
      dropVelocity: 0,
      strapAngle: 0,
      strapVelocity: 0,
      cardSwingAngle: 0,
      cardSwingVelocity: 0,
      torsionAngle: 0,
      torsionVelocity: 0,
      tiltX: 0,
      tiltY: 0,
      tiltVx: 0,
      tiltVy: 0,
      flipAngle: 0,
      flipVelocity: 0,
      targetFlip: 0,
      time: 0,
      settled: true,
      catchTriggered: true,
    };
  }

  return {
    // Starts swung high at the right-top, then drops and swings smoothly left-right to settle
    dropOffset: 3.1,
    dropVelocity: -0.45,
    strapAngle: 0.48,
    strapVelocity: -0.82,
    cardSwingAngle: -0.22,
    cardSwingVelocity: 0.55,
    torsionAngle: -0.36,
    torsionVelocity: 0.85,
    tiltX: -0.14,
    tiltY: -0.22,
    tiltVx: 0,
    tiltVy: 0,
    flipAngle: 0,
    flipVelocity: 0,
    targetFlip: 0,
    time: 0,
    settled: false,
    catchTriggered: false,
  };
}

export interface StepInput {
  dt: number;
  pointerX: number;
  pointerY: number;
  isHovering: boolean;
  isDragging: boolean;
  reducedMotion: boolean;
  onDropCatch?: () => void;
}

export function stepPendulumPhysics(state: PendulumState, input: StepInput): void {
  const dt = Math.min(Math.max(input.dt, 0.001), 0.033);
  state.time += dt;

  if (input.reducedMotion) {
    state.dropOffset = 0;
    state.dropVelocity = 0;
    state.strapAngle = 0;
    state.strapVelocity = 0;
    state.cardSwingAngle = 0;
    state.cardSwingVelocity = 0;
    state.torsionAngle = 0;
    state.torsionVelocity = 0;
    state.tiltX += (0 - state.tiltX) * 0.2;
    state.tiltY += (0 - state.tiltY) * 0.2;
    state.flipAngle += (state.targetFlip - state.flipAngle) * 0.22;
    state.settled = true;
    return;
  }

  const subSteps = 2;
  const subDt = dt / subSteps;

  for (let i = 0; i < subSteps; i++) {
    // 1. Vertical drop spring with subtle overshoot
    const prevDrop = state.dropOffset;
    const dropStiffness = 62.0;
    const dropDamping = 9.8;
    const dropAccel = -dropStiffness * state.dropOffset - dropDamping * state.dropVelocity;
    state.dropVelocity += dropAccel * subDt;
    state.dropOffset += state.dropVelocity * subDt;

    if (!state.catchTriggered && prevDrop > 0 && state.dropOffset <= 0) {
      state.catchTriggered = true;
      input.onDropCatch?.();
    }

    const verticalImpulse = Math.abs(state.dropOffset) < 0.35 ? state.dropVelocity * 0.015 : 0;

    // 2. Primary lanyard pendulum (swings from right-top toward center, progressively decaying)
    const gravityOverL1 = 19.5;
    const strapDamping = 0.88;
    const pointerPull = input.isHovering && !input.isDragging ? input.pointerX * 0.048 : 0;
    const idleBreeze =
      Math.sin(state.time * 0.65) * 0.007 + Math.sin(state.time * 1.18 + 1.3) * 0.0035;

    const strapAccel =
      -gravityOverL1 * Math.sin(state.strapAngle - pointerPull - idleBreeze) -
      strapDamping * state.strapVelocity;

    state.strapVelocity += strapAccel * subDt;
    state.strapAngle += state.strapVelocity * subDt;

    // 3. Secondary card hinge around metal clasp
    const gravityOverL2 = 27.5;
    const cardDamping = 1.68;
    const inertialCoupling = -strapAccel * 0.45;
    const cardAccel =
      -gravityOverL2 * Math.sin(state.cardSwingAngle) -
      cardDamping * state.cardSwingVelocity +
      inertialCoupling +
      verticalImpulse;

    state.cardSwingVelocity += cardAccel * subDt;
    state.cardSwingAngle += state.cardSwingVelocity * subDt;

    // 4. Torsional elasticity
    const torsionStiffness = 12.0;
    const torsionDamping = 2.2;
    const torsionAccel =
      -torsionStiffness * state.torsionAngle - torsionDamping * state.torsionVelocity;
    state.torsionVelocity += torsionAccel * subDt;
    state.torsionAngle += state.torsionVelocity * subDt;

    state.strapAngle = Math.max(-0.75, Math.min(0.75, state.strapAngle));
    state.cardSwingAngle = Math.max(-0.55, Math.min(0.55, state.cardSwingAngle));

    // 5. Pointer tilt
    const targetTiltX = input.isHovering ? -input.pointerY * 0.22 : Math.sin(state.time * 0.52) * 0.015;
    const targetTiltY = input.isHovering ? input.pointerX * 0.28 : Math.cos(state.time * 0.43) * 0.022;
    const tiltStiffness = 56.0;
    const tiltDamping = 11.2;

    const ax = tiltStiffness * (targetTiltX - state.tiltX) - tiltDamping * state.tiltVx;
    const ay = tiltStiffness * (targetTiltY - state.tiltY) - tiltDamping * state.tiltVy;
    state.tiltVx += ax * subDt;
    state.tiltVy += ay * subDt;
    state.tiltX += state.tiltVx * subDt;
    state.tiltY += state.tiltVy * subDt;

    // 6. Click flip spring
    const flipStiffness = 78.0;
    const flipDamping = 13.8;
    const flipAccel =
      flipStiffness * (state.targetFlip - state.flipAngle) - flipDamping * state.flipVelocity;
    state.flipVelocity += flipAccel * subDt;
    state.flipAngle += state.flipVelocity * subDt;
  }

  if (
    !state.settled &&
    Math.abs(state.dropOffset) < 0.01 &&
    Math.abs(state.strapAngle) < 0.02 &&
    Math.abs(state.strapVelocity) < 0.02
  ) {
    state.settled = true;
  }
}

export function injectImpulse(state: PendulumState, dx: number, dy = 0): void {
  const clampedX = Math.max(-0.5, Math.min(0.5, dx));
  const clampedY = Math.max(-0.5, Math.min(0.5, dy));
  state.strapVelocity += clampedX * 2.5;
  state.cardSwingVelocity -= clampedX * 1.45;
  state.torsionVelocity += clampedX * 9.5;
  state.tiltVx += clampedY * 3.5;
}
