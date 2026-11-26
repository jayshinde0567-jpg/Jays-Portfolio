import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { JayProfile } from '../data/profile';
import {
  createFrontCardTexture,
  createBackCardTexture,
  createLanyardFabricTextures,
} from '../lib/cardTextures';
import { createStudioEnvironment } from '../lib/studioEnv';
import { studioSound } from '../lib/studioSound';
import {
  createInitialPendulumState,
  injectImpulse,
  PendulumState,
  stepPendulumPhysics,
} from '../lib/pendulumPhysics';

interface HangingIdStageProps {
  profile: JayProfile;
  replaySignal: number;
  flipSignal: number;
  scrollProgress: number;
  reducedMotion: boolean;
  onFlipChange?: (isBack: boolean) => void;
  onWebGLError?: () => void;
}

interface SceneContentProps {
  profile: JayProfile;
  replaySignal: number;
  flipSignal: number;
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number; hovering: boolean }>;
  dragRef: React.MutableRefObject<{ dragging: boolean; lastX: number; lastY: number; moved: boolean }>;
  physicsRef: React.MutableRefObject<PendulumState>;
  onCardClick: () => void;
}

const CARD_W = 1.66;
const CARD_H = 2.49;
const CARD_DEPTH = 0.038;
const CARD_RADIUS = 0.088;
const SLOT_Y = CARD_H / 2 - 0.14;

function createSlotHolePath(): THREE.Path {
  const hole = new THREE.Path();
  const hw = 0.105;
  const hh = 0.026;
  hole.moveTo(-hw + hh, SLOT_Y - hh);
  hole.lineTo(hw - hh, SLOT_Y - hh);
  hole.absarc(hw - hh, SLOT_Y, hh, -Math.PI / 2, Math.PI / 2, false);
  hole.lineTo(-hw + hh, SLOT_Y + hh);
  hole.absarc(-hw + hh, SLOT_Y, hh, Math.PI / 2, (Math.PI * 3) / 2, false);
  return hole;
}

function createRoundedCardShape(w: number, h: number, r: number, withSlot = true): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  if (withSlot) {
    shape.holes.push(createSlotHolePath());
  }
  return shape;
}

function createRoundedFaceGeometry(w: number, h: number, r: number): THREE.ShapeGeometry {
  const shape = createRoundedCardShape(w, h, r, true);
  const geo = new THREE.ShapeGeometry(shape, 28);
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + w / 2) / w;
    uvs[i * 2 + 1] = (y + h / 2) / h;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(2, 7, 6, 0.72)');
  grad.addColorStop(0.5, 'rgba(2, 7, 6, 0.28)');
  grad.addColorStop(1, 'rgba(2, 7, 6, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const STRAP_SEGMENTS = 28;
const STRAP_HALF_W = 0.098;
const STRAP_HALF_T = 0.011;

function createStrapGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const ringVerts = 4;
  const positions = new Float32Array((STRAP_SEGMENTS + 1) * ringVerts * 3);
  const uvs = new Float32Array((STRAP_SEGMENTS + 1) * ringVerts * 2);
  const indices: number[] = [];

  for (let i = 0; i <= STRAP_SEGMENTS; i++) {
    const v = i / STRAP_SEGMENTS;
    const base = i * ringVerts;
    uvs[base * 2] = 0;
    uvs[base * 2 + 1] = v;
    uvs[(base + 1) * 2] = 1;
    uvs[(base + 1) * 2 + 1] = v;
    uvs[(base + 2) * 2] = 1;
    uvs[(base + 2) * 2 + 1] = v;
    uvs[(base + 3) * 2] = 0;
    uvs[(base + 3) * 2 + 1] = v;

    if (i < STRAP_SEGMENTS) {
      const a = base;
      const b = base + ringVerts;
      for (let k = 0; k < ringVerts; k++) {
        const kn = (k + 1) % ringVerts;
        indices.push(a + k, b + k, a + kn, a + kn, b + k, b + kn);
      }
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

const SceneContent: React.FC<SceneContentProps> = ({
  profile,
  replaySignal,
  flipSignal,
  scrollProgressRef,
  reducedMotion,
  pointerRef,
  dragRef,
  physicsRef,
  onCardClick,
}) => {
  const { viewport, gl, scene, camera } = useThree();
  const isMobile = viewport.width < 4.6;

  // Bake studio reflections safely (created & disposed cleanly per mount)
  useEffect(() => {
    const envTex = createStudioEnvironment(gl);
    scene.environment = envTex;
    scene.environmentIntensity = 1.05;
    return () => {
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene]);

  const layout = useMemo(() => {
    if (isMobile) {
      return {
        anchorX: 0.36,
        anchorY: 2.15,
        strapLen: 1.48,
        scale: 0.72,
      };
    }
    return {
      anchorX: viewport.width * 0.14,
      anchorY: 2.18,
      strapLen: 1.66,
      scale: 0.85,
    };
  }, [isMobile, viewport.width]);

  const strapMeshRef = useRef<THREE.Mesh>(null);
  const claspGroupRef = useRef<THREE.Group>(null);
  const cardPivotRef = useRef<THREE.Group>(null);
  const frontFaceRef = useRef<THREE.Mesh>(null);
  const backFaceRef = useRef<THREE.Mesh>(null);
  const spineRef = useRef<THREE.Mesh>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  const [frontTex, setFrontTex] = useState<THREE.CanvasTexture | null>(null);
  const [backTex, setBackTex] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([createFrontCardTexture(profile), createBackCardTexture(profile)]).then(
      ([f, b]) => {
        if (!active) {
          f.dispose();
          b.dispose();
          return;
        }
        setFrontTex((prev) => {
          prev?.dispose();
          return f;
        });
        setBackTex((prev) => {
          prev?.dispose();
          return b;
        });
      }
    );
    return () => {
      active = false;
    };
  }, [profile]);

  // Note: No StrictMode disposal on useMemo geometries/textures so remount keeps GPU resources intact
  const fabricTextures = useMemo(() => createLanyardFabricTextures(), []);
  const shadowTex = useMemo(() => createSoftShadowTexture(), []);

  const cardBodyGeo = useMemo(() => {
    const shape = createRoundedCardShape(CARD_W, CARD_H, CARD_RADIUS, true);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: CARD_DEPTH,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.009,
      bevelThickness: 0.009,
      curveSegments: 28,
    });
    geo.translate(0, 0, -CARD_DEPTH / 2);
    return geo;
  }, []);

  const frontFaceGeo = useMemo(
    () => createRoundedFaceGeometry(CARD_W - 0.006, CARD_H - 0.006, CARD_RADIUS - 0.004),
    []
  );

  const strapGeo = useMemo(() => createStrapGeometry(), []);

  useEffect(() => {
    if (replaySignal > 0) {
      physicsRef.current = createInitialPendulumState(reducedMotion);
    }
  }, [replaySignal, reducedMotion, physicsRef]);

  useEffect(() => {
    if (flipSignal > 0) {
      const s = physicsRef.current;
      s.targetFlip = s.targetFlip === 0 ? Math.PI : 0;
      injectImpulse(s, s.targetFlip > 0 ? 0.065 : -0.065);
    }
  }, [flipSignal, physicsRef]);

  const smoothScrollRef = useRef(0);

  useFrame((_, delta) => {
    const state = physicsRef.current;
    stepPendulumPhysics(state, {
      dt: delta,
      pointerX: pointerRef.current.x,
      pointerY: pointerRef.current.y,
      isHovering: pointerRef.current.hovering,
      isDragging: dragRef.current.dragging,
      reducedMotion,
      onDropCatch: () => studioSound.playDropCatch(),
    });

    const targetScroll = scrollProgressRef.current;
    smoothScrollRef.current += (targetScroll - smoothScrollRef.current) * Math.min(1, delta * 7.5);
    const sp = smoothScrollRef.current;

    const smoothstep = (e0: number, e1: number, x: number) => {
      const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    const explode = smoothstep(0.22, 0.52, sp) * (1 - smoothstep(0.88, 1.0, sp));
    const scrollFlip = smoothstep(0.08, 0.75, sp) * Math.PI;

    if (!isMobile) {
      const inspectEase = smoothstep(0.12, 0.55, sp);
      const camX = THREE.MathUtils.lerp(0, layout.anchorX * 0.7 - 0.55, inspectEase);
      const camY = THREE.MathUtils.lerp(0, -0.32, inspectEase);
      const camZ = THREE.MathUtils.lerp(7.35, 5.75, inspectEase);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(
        THREE.MathUtils.lerp(0, layout.anchorX * 0.7, inspectEase),
        THREE.MathUtils.lerp(0, -0.42, inspectEase),
        0
      );
    }

    const L = layout.strapLen;
    const sinA = Math.sin(state.strapAngle);
    const cosA = Math.cos(state.strapAngle);

    const claspX = layout.anchorX + sinA * L;
    const claspY = layout.anchorY - cosA * L + state.dropOffset;
    const claspZ = state.tiltX * -0.14;

    const strapTopY = Math.max(layout.anchorY + 0.18, claspY + L * 0.95);
    const strapTopX = layout.anchorX + 0.1;

    if (strapMeshRef.current) {
      const posAttr = strapGeo.attributes.position as THREE.BufferAttribute;
      const bowX =
        (strapTopX + claspX) * 0.5 - state.strapVelocity * 0.085 - state.strapAngle * 0.06;
      const bowY = (strapTopY + claspY) * 0.5;
      const bowZ = claspZ * 0.35 + 0.03;

      const twistTotal =
        state.torsionAngle * 0.82 + state.tiltY * 0.25 + Math.sin(state.flipAngle) * 0.2;

      for (let i = 0; i <= STRAP_SEGMENTS; i++) {
        const t = i / STRAP_SEGMENTS;
        const inv = 1 - t;

        const cx = inv * inv * strapTopX + 2 * inv * t * bowX + t * t * claspX;
        const cy = inv * inv * strapTopY + 2 * inv * t * bowY + t * t * claspY;
        const cz = inv * inv * -0.02 + 2 * inv * t * bowZ + t * t * claspZ;

        const tx = 2 * inv * (bowX - strapTopX) + 2 * t * (claspX - bowX);
        const ty = 2 * inv * (bowY - strapTopY) + 2 * t * (claspY - bowY);
        const len = Math.hypot(tx, ty) || 1;
        const nx = ty / len;
        const ny = -tx / len;

        const twist = twistTotal * t;
        const cosT = Math.cos(twist);
        const sinT = Math.sin(twist);

        const hw = STRAP_HALF_W * layout.scale;
        const ht = STRAP_HALF_T * layout.scale;

        const wx = nx * cosT * hw;
        const wy = ny * cosT * hw;
        const wz = sinT * hw;

        const thX = -nx * sinT * ht;
        const thY = -ny * sinT * ht;
        const thZ = cosT * ht;

        const base = i * 4;
        posAttr.setXYZ(base, cx - wx + thX, cy - wy + thY, cz - wz + thZ);
        posAttr.setXYZ(base + 1, cx + wx + thX, cy + wy + thY, cz + wz + thZ);
        posAttr.setXYZ(base + 2, cx + wx - thX, cy + wy - thY, cz + wz - thZ);
        posAttr.setXYZ(base + 3, cx - wx - thX, cy - wy - thY, cz - wz - thZ);
      }
      posAttr.needsUpdate = true;
      strapGeo.computeVertexNormals();
      strapGeo.computeBoundingSphere();
    }

    if (claspGroupRef.current) {
      claspGroupRef.current.position.set(claspX, claspY, claspZ);
      claspGroupRef.current.rotation.set(
        state.tiltX * 0.42,
        state.torsionAngle * 0.85 + state.tiltY * 0.45 + state.flipAngle * 0.1,
        state.strapAngle * 0.92
      );
      claspGroupRef.current.scale.setScalar(layout.scale);
    }

    if (cardPivotRef.current) {
      const scrollYaw = isMobile ? scrollFlip * 0.85 : scrollFlip + explode * 0.28;
      cardPivotRef.current.rotation.set(
        state.tiltX,
        state.tiltY + state.flipAngle + state.torsionAngle * 0.28 + scrollYaw,
        state.cardSwingAngle
      );
    }

    const baseOffset = CARD_DEPTH / 2 + 0.0092;
    if (frontFaceRef.current) {
      frontFaceRef.current.position.z = baseOffset + explode * 0.24;
    }
    if (backFaceRef.current) {
      backFaceRef.current.position.z = -baseOffset - explode * 0.24;
    }
    if (spineRef.current) {
      spineRef.current.position.z = baseOffset + 0.002 + explode * 0.38;
      spineRef.current.position.x = -CARD_W / 2 + 0.018 - explode * 0.09;
    }

    if (shadowRef.current) {
      const shadowX = claspX + state.tiltY * 0.24 + 0.18;
      const shadowY = claspY - (CARD_H * layout.scale) * 0.52 - 0.14;
      shadowRef.current.position.set(shadowX, shadowY, -1.15);
      const visibility = THREE.MathUtils.clamp(1 - state.dropOffset * 0.45, 0, 1);
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.62 * visibility;
      shadowRef.current.scale.set(
        (2.55 + Math.abs(Math.sin(state.flipAngle)) * 0.25) * layout.scale,
        3.35 * layout.scale,
        1
      );
    }

    if (keyLightRef.current) {
      keyLightRef.current.position.set(
        -2.8 + state.tiltY * 2.5,
        3.8 - state.tiltX * 1.8,
        5.5
      );
    }
  });

  const faceOffset = CARD_DEPTH / 2 + 0.0092;

  return (
    <>
      <ambientLight intensity={0.42} color="#e8e1d3" />
      <directionalLight
        ref={keyLightRef}
        position={[-2.8, 3.8, 5.5]}
        intensity={1.65}
        color="#fff8ec"
      />
      <directionalLight position={[4.2, -1.5, -2.2]} intensity={1.15} color="#2f9a94" />
      <pointLight position={[-2.6, -2.4, 2.8]} intensity={0.85} color="#c87842" />

      <mesh ref={shadowRef} position={[layout.anchorX, -0.4, -1.15]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.6} depthWrite={false} />
      </mesh>

      {/* Thick 3D woven burnt-orange fabric lanyard */}
      <mesh ref={strapMeshRef} geometry={strapGeo} frustumCulled={false}>
        <meshStandardMaterial
          map={fabricTextures.map}
          bumpMap={fabricTextures.bumpMap}
          bumpScale={0.024}
          roughness={0.74}
          metalness={0.04}
          emissive="#4a210a"
          emissiveIntensity={0.28}
          side={THREE.DoubleSide}
        />
      </mesh>

      <group ref={claspGroupRef}>
        <mesh position={[0, 0.065, 0]}>
          <boxGeometry args={[0.19, 0.08, 0.048]} />
          <meshStandardMaterial color="#13251d" roughness={0.68} metalness={0.08} />
        </mesh>

        <mesh position={[0, 0.005, 0]}>
          <boxGeometry args={[0.195, 0.065, 0.05]} />
          <meshStandardMaterial color="#3c4340" metalness={0.92} roughness={0.22} />
        </mesh>

        <mesh position={[0, 0.005, 0.026]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.017, 0.017, 0.012, 6]} />
          <meshStandardMaterial color="#c87842" metalness={0.94} roughness={0.18} />
        </mesh>

        <mesh position={[0, -0.048, 0]}>
          <cylinderGeometry args={[0.024, 0.028, 0.044, 18]} />
          <meshStandardMaterial color="#6e7470" metalness={0.95} roughness={0.18} />
        </mesh>

        <mesh position={[0, -0.095, 0]}>
          <torusGeometry args={[0.048, 0.011, 16, 32]} />
          <meshStandardMaterial color="#9fa5a0" metalness={0.96} roughness={0.16} />
        </mesh>

        <mesh position={[0, -0.155, 0]}>
          <torusGeometry args={[0.036, 0.01, 12, 24, Math.PI * 1.55]} />
          <meshStandardMaterial color="#878d88" metalness={0.95} roughness={0.18} />
        </mesh>

        <group
          ref={cardPivotRef}
          position={[0, -0.175, 0]}
          onClick={(e) => {
            e.stopPropagation();
            if (!dragRef.current.moved) {
              onCardClick();
            }
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'grab';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <group position={[0, -SLOT_Y, 0]}>
            <mesh geometry={cardBodyGeo}>
              <meshPhysicalMaterial
                color="#0f3d3e"
                roughness={0.34}
                metalness={0.12}
                clearcoat={0.55}
                clearcoatRoughness={0.22}
              />
            </mesh>

            {/* key forces shader recompilation with USE_MAP as soon as texture loads */}
            <mesh ref={frontFaceRef} geometry={frontFaceGeo} position={[0, 0, faceOffset]}>
              <meshPhysicalMaterial
                key={frontTex ? frontTex.uuid : 'front-pending'}
                map={frontTex}
                color={frontTex ? '#ffffff' : '#f3efe6'}
                roughness={0.32}
                metalness={0.04}
                clearcoat={0.55}
                clearcoatRoughness={0.2}
              />
            </mesh>

            <mesh
              ref={backFaceRef}
              geometry={frontFaceGeo}
              position={[0, 0, -faceOffset]}
              rotation={[0, Math.PI, 0]}
            >
              <meshPhysicalMaterial
                key={backTex ? backTex.uuid : 'back-pending'}
                map={backTex}
                color={backTex ? '#ffffff' : '#1e3a2e'}
                roughness={0.38}
                metalness={0.08}
                clearcoat={0.48}
                clearcoatRoughness={0.22}
              />
            </mesh>

            <mesh ref={spineRef} position={[-CARD_W / 2 + 0.018, 0, faceOffset + 0.002]}>
              <boxGeometry args={[0.022, CARD_H - 0.16, 0.004]} />
              <meshStandardMaterial color="#c87842" metalness={0.9} roughness={0.2} />
            </mesh>

            <mesh position={[0, SLOT_Y + 0.036, 0]}>
              <boxGeometry args={[0.22, 0.014, CARD_DEPTH + 0.022]} />
              <meshStandardMaterial color="#4e5551" metalness={0.92} roughness={0.22} />
            </mesh>
            <mesh position={[0, SLOT_Y - 0.036, 0]}>
              <boxGeometry args={[0.22, 0.014, CARD_DEPTH + 0.022]} />
              <meshStandardMaterial color="#4e5551" metalness={0.92} roughness={0.22} />
            </mesh>
          </group>
        </group>
      </group>
    </>
  );
};

export const HangingIdStage: React.FC<HangingIdStageProps> = ({
  profile,
  replaySignal,
  flipSignal,
  scrollProgress,
  reducedMotion,
  onFlipChange,
  onWebGLError,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, hovering: false });
  const dragRef = useRef({ dragging: false, lastX: 0, lastY: 0, moved: false });
  const physicsRef = useRef<PendulumState>(createInitialPendulumState(reducedMotion));
  const scrollProgressRef = useRef(scrollProgress);
  scrollProgressRef.current = scrollProgress;

  const handleCardFlip = () => {
    studioSound.startOnFirstGesture();
    const s = physicsRef.current;
    s.targetFlip = s.targetFlip === 0 ? Math.PI : 0;
    injectImpulse(s, s.targetFlip > 0 ? 0.065 : -0.065);
    studioSound.playClaspFlip();
    onFlipChange?.(s.targetFlip > 0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
    pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    pointerRef.current.hovering = true;

    if (dragRef.current.dragging) {
      const dx = (e.clientX - dragRef.current.lastX) / rect.width;
      const dy = (e.clientY - dragRef.current.lastY) / rect.height;
      if (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002) {
        dragRef.current.moved = true;
        injectImpulse(physicsRef.current, dx * 2.8, dy * 2.0);
      }
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    studioSound.startOnFirstGesture();
    dragRef.current.dragging = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.moved = false;
    if (document.body.style.cursor === 'grab') {
      document.body.style.cursor = 'grabbing';
    }
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
    if (document.body.style.cursor === 'grabbing') {
      document.body.style.cursor = 'grab';
    }
    setTimeout(() => {
      dragRef.current.moved = false;
    }, 30);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        pointerRef.current.hovering = false;
        dragRef.current.dragging = false;
        document.body.style.cursor = 'auto';
      }}
      className="relative h-full w-full touch-pan-y select-none"
      aria-label="Interactive 3D suspended credential card for Jay Shinde"
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 7.35], fov: 34, near: 0.1, far: 30 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.12;
        }}
        onError={() => onWebGLError?.()}
      >
        <SceneContent
          profile={profile}
          replaySignal={replaySignal}
          flipSignal={flipSignal}
          scrollProgressRef={scrollProgressRef}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          dragRef={dragRef}
          physicsRef={physicsRef}
          onCardClick={handleCardFlip}
        />
      </Canvas>
    </div>
  );
};
