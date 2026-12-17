"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface CoffeeCup3DProps {
  activeStage: number; // 0..4
  logoUrl: string;
  autoRotate?: boolean;
  animationSpeed?: number;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function CupLogoDecal({ logoUrl }: { logoUrl: string }) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      logoUrl || "/media/logo-transparent.png",
      (loaded) => {
        if (!active) return;
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = 8;
        loaded.needsUpdate = true;
        setTexture(loaded);
      },
      undefined,
      () => {
        if (!active) return;
        loader.load("/media/logo-transparent.png", (fallbackTex) => {
          if (!active) return;
          fallbackTex.colorSpace = THREE.SRGBColorSpace;
          setTexture(fallbackTex);
        });
      }
    );
    return () => {
      active = false;
    };
  }, [logoUrl]);

  const decalGeo = useMemo(() => {
    // Matches the outer cup wall taper between y=-0.26 (r=0.785) and y=0.38 (r=0.905)
    const thetaLength = 1.38;
    const thetaStart = -thetaLength / 2;
    return new THREE.CylinderGeometry(
      0.908,
      0.786,
      0.56,
      48,
      1,
      true,
      thetaStart,
      thetaLength
    );
  }, []);

  useEffect(() => {
    return () => decalGeo.dispose();
  }, [decalGeo]);

  if (!texture) return null;

  return (
    <mesh geometry={decalGeo} position={[0, 0.06, 0]}>
      <meshStandardMaterial
        map={texture}
        transparent
        alphaTest={0.04}
        roughness={0.28}
        metalness={0.06}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  );
}

function OrbitingCoffeeBeans({
  activeStage,
  speed,
}: {
  activeStage: number;
  speed: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const beanGeo = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.11, 18, 14);
    geo.scale(1.28, 0.72, 0.92);
    return geo;
  }, []);

  useEffect(() => {
    return () => beanGeo.dispose();
  }, [beanGeo]);

  const beans = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const radius = 1.68 + (i % 3) * 0.24;
        const yOffset = -0.35 + ((i * 0.29) % 1.45);
        return {
          angle,
          radius,
          yOffset,
          phase: i * 0.85,
          scale: 0.72 + (i % 4) * 0.14,
        };
      }),
    []
  );

  // Color shifts from raw green (stage 0) -> warm caramelized roast (stage 1) -> rich espresso (stages 2..4)
  const beanColor = useMemo(() => {
    if (activeStage === 0) return new THREE.Color("#6F8F54");
    if (activeStage === 1) return new THREE.Color("#7B4A26");
    return new THREE.Color("#3D2114");
  }, [activeStage]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.28 * speed;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, idx) => {
      const b = beans[idx];
      if (!b) return;
      child.position.y = b.yOffset + Math.sin(t * 1.4 + b.phase) * 0.12;
      child.rotation.x += delta * 0.5 * speed;
      child.rotation.z += delta * 0.35 * speed;
    });
  });

  const visibleScale = activeStage === 2 ? 0.55 : activeStage >= 3 ? 0.78 : 1;

  return (
    <group ref={groupRef}>
      {beans.map((b, i) => (
        <mesh
          key={i}
          geometry={beanGeo}
          position={[
            Math.cos(b.angle) * b.radius,
            b.yOffset,
            Math.sin(b.angle) * b.radius,
          ]}
          scale={b.scale * visibleScale}
          castShadow
        >
          <meshStandardMaterial
            color={beanColor}
            roughness={activeStage === 0 ? 0.65 : 0.36}
            metalness={0.05}
          />
        </mesh>
      ))}
    </group>
  );
}

function SteamPlumes({ visible }: { visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  const plumes = useMemo(
    () =>
      Array.from({ length: 9 }).map((_, i) => ({
        x: (Math.sin(i * 1.7) * 0.32),
        z: (Math.cos(i * 1.3) * 0.32),
        speed: 0.45 + (i % 3) * 0.16,
        phase: i * 0.7,
      })),
    []
  );

  useFrame((state) => {
    if (!groupRef.current || !visible) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((mesh, idx) => {
      const p = plumes[idx];
      if (!p) return;
      const cycle = ((t * p.speed + p.phase) % 1);
      mesh.position.y = 0.75 + cycle * 1.35;
      mesh.position.x = p.x + Math.sin(t * 1.8 + p.phase) * 0.08;
      mesh.position.z = p.z + Math.cos(t * 1.5 + p.phase) * 0.08;
      const s = 0.45 + cycle * 0.85;
      mesh.scale.set(s, s * 1.4, s);
      const mat = (mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * 0.24;
    });
  });

  if (!visible) return null;

  return (
    <group ref={groupRef}>
      {plumes.map((_, i) => (
        <mesh key={i} position={[0, 0.9, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshBasicMaterial
            color="#F5EFE6"
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function CupAssembly({
  activeStage,
  logoUrl,
  autoRotate,
  animationSpeed,
  dragRotationY,
  dragTiltX,
}: {
  activeStage: number;
  logoUrl: string;
  autoRotate: boolean;
  animationSpeed: number;
  dragRotationY: React.MutableRefObject<number>;
  dragTiltX: React.MutableRefObject<number>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const liquidRef = useRef<THREE.Mesh>(null);
  const streamRef = useRef<THREE.Mesh>(null);

  // Responsive camera adjustment
  const { size, camera } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (size.width < 460) {
      cam.fov = 44;
      cam.position.set(0, 1.35, 5.2);
    } else {
      cam.fov = 38;
      cam.position.set(0, 1.25, 4.75);
    }
    cam.updateProjectionMatrix();
  }, [size.width, camera]);

  // Porcelain cup lathe silhouette (points reversed so outer normals face outward)
  const cupGeo = useMemo(() => {
    const points = [
      new THREE.Vector2(0.0, -0.64),
      new THREE.Vector2(0.56, -0.62),
      new THREE.Vector2(0.68, -0.35),
      new THREE.Vector2(0.81, 0.18),
      new THREE.Vector2(0.89, 0.73),
      new THREE.Vector2(0.94, 0.78),
      new THREE.Vector2(0.99, 0.74),
      new THREE.Vector2(0.96, 0.65),
      new THREE.Vector2(0.87, 0.15),
      new THREE.Vector2(0.75, -0.35),
      new THREE.Vector2(0.64, -0.68),
      new THREE.Vector2(0.56, -0.78),
      new THREE.Vector2(0.0, -0.78),
    ];
    return new THREE.LatheGeometry(points, 64);
  }, []);

  // Matching porcelain saucer (outer normals facing outward)
  const saucerGeo = useMemo(() => {
    const points = [
      new THREE.Vector2(0.0, -0.86),
      new THREE.Vector2(0.68, -0.86),
      new THREE.Vector2(1.18, -0.83),
      new THREE.Vector2(1.46, -0.72),
      new THREE.Vector2(1.51, -0.74),
      new THREE.Vector2(1.48, -0.78),
      new THREE.Vector2(1.22, -0.89),
      new THREE.Vector2(0.75, -0.94),
      new THREE.Vector2(0.0, -0.94),
    ];
    return new THREE.LatheGeometry(points, 64);
  }, []);

  // Sculpted ceramic handle
  const handleGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.88, 0.44, 0),
      new THREE.Vector3(1.26, 0.42, 0),
      new THREE.Vector3(1.36, 0.08, 0),
      new THREE.Vector3(1.2, -0.28, 0),
      new THREE.Vector3(0.74, -0.36, 0),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.085, 16, false);
  }, []);

  useEffect(() => {
    return () => {
      cupGeo.dispose();
      saucerGeo.dispose();
      handleGeo.dispose();
    };
  }, [cupGeo, saucerGeo, handleGeo]);

  // Target coffee level inside cup depending on stage
  const targetLiquidY = useMemo(() => {
    if (activeStage <= 1) return -0.62;
    if (activeStage === 2) return -0.45;
    if (activeStage === 3) return 0.18;
    return 0.52;
  }, [activeStage]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (rootRef.current) {
      if (autoRotate) {
        dragRotationY.current += delta * 0.24 * animationSpeed;
      }
      // Subtle floating levitation + smooth pointer/touch orientation
      rootRef.current.position.y = Math.sin(t * 1.1) * 0.045;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        dragRotationY.current,
        0.12
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        dragTiltX.current,
        0.12
      );
    }

    if (liquidRef.current) {
      liquidRef.current.position.y = THREE.MathUtils.lerp(
        liquidRef.current.position.y,
        targetLiquidY,
        0.08
      );
      const y = liquidRef.current.position.y;
      // Exact inner wall radius interpolation from cup lathe profile (with 0.03 clearance)
      let innerR = 0.52;
      if (y <= -0.35) {
        const tY = THREE.MathUtils.clamp((y + 0.62) / 0.27, 0, 1);
        innerR = THREE.MathUtils.lerp(0.53, 0.64, tY);
      } else if (y <= 0.18) {
        const tY = THREE.MathUtils.clamp((y + 0.35) / 0.53, 0, 1);
        innerR = THREE.MathUtils.lerp(0.64, 0.77, tY);
      } else {
        const tY = THREE.MathUtils.clamp((y - 0.18) / 0.55, 0, 1);
        innerR = THREE.MathUtils.lerp(0.77, 0.85, tY);
      }
      // circleGeometry lies in local XY plane (mesh is rotated -PI/2 around X), so scale X and Y!
      liquidRef.current.scale.set(innerR, innerR, 1);
      liquidRef.current.visible = activeStage >= 2;
    }

    if (streamRef.current) {
      const pouring = activeStage === 3 || activeStage === 4;
      streamRef.current.visible = pouring;
      if (pouring) {
        const pulse = 0.88 + Math.sin(t * 12) * 0.12;
        streamRef.current.scale.set(pulse, 1, pulse);
      }
    }
  });

  const porcelainMaterialProps = {
    color: "#FAF7F2",
    roughness: 0.13,
    metalness: 0.02,
    clearcoat: 0.96,
    clearcoatRoughness: 0.07,
    side: THREE.DoubleSide,
  };

  return (
    <group ref={rootRef}>
      {/* Porcelain Cup */}
      <mesh geometry={cupGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...porcelainMaterialProps} />
      </mesh>

      {/* Handle */}
      <mesh geometry={handleGeo} castShadow receiveShadow>
        <meshPhysicalMaterial {...porcelainMaterialProps} />
      </mesh>

      {/* Matching Porcelain Saucer */}
      <mesh geometry={saucerGeo} receiveShadow>
        <meshPhysicalMaterial {...porcelainMaterialProps} />
      </mesh>

      {/* Subtle Brushed Gold Saucer Rim Accent */}
      <mesh position={[0, -0.73, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.485, 0.012, 12, 64]} />
        <meshStandardMaterial color="#C89B54" metalness={0.82} roughness={0.22} />
      </mesh>

      {/* Kiln-Fired Transparent LD Coffee Works Logo Wrapped on Front Surface */}
      <CupLogoDecal logoUrl={logoUrl} />

      {/* Dynamic Espresso & Crema Surface */}
      <mesh ref={liquidRef} position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial
          color={activeStage >= 4 ? "#B97A3D" : "#3E1F10"}
          roughness={0.24}
          metalness={0.08}
        />
      </mesh>

      {/* Espresso Pour Stream (Stages 3 & 4) */}
      <mesh ref={streamRef} position={[0, 1.35, 0]} visible={false}>
        <cylinderGeometry args={[0.026, 0.042, 1.9, 16]} />
        <meshStandardMaterial
          color="#C27D38"
          emissive="#5E2D0C"
          emissiveIntensity={0.4}
          roughness={0.2}
        />
      </mesh>

      {/* Rising Aromatic Steam (Stages 3 & 4) */}
      <SteamPlumes visible={activeStage >= 3} />

      {/* Orbiting Coffee Beans */}
      <OrbitingCoffeeBeans activeStage={activeStage} speed={animationSpeed} />
    </group>
  );
}

function Cup2DFallback({
  logoUrl,
  activeStage,
}: {
  logoUrl: string;
  activeStage: number;
}) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center p-6">
      <div className="relative flex flex-col items-center">
        {activeStage >= 3 && (
          <div className="mb-2 flex gap-3">
            <span className="animate-steam-1 h-10 w-3 rounded-full bg-white/30 blur-sm" />
            <span className="animate-steam-2 h-12 w-3.5 rounded-full bg-white/35 blur-sm" />
            <span className="animate-steam-3 h-9 w-3 rounded-full bg-white/25 blur-sm" />
          </div>
        )}
        <div className="relative flex h-44 w-48 items-center justify-center rounded-b-[4.5rem] rounded-t-2xl border border-white/60 bg-gradient-to-br from-[#FFFFFF] via-[#F7F3EC] to-[#E6DDD0] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl || "/media/logo-transparent.png"}
            alt="LD Coffee Works"
            className="w-36 object-contain drop-shadow-sm"
          />
          <div className="absolute -right-8 top-8 h-20 w-10 rounded-r-full border-[10px] border-l-0 border-[#F2ECE2] shadow-md" />
        </div>
        <div className="-mt-2 h-4 w-64 rounded-full bg-gradient-to-r from-[#D5CAB9] via-[#FAF7F2] to-[#C8B9A4] shadow-xl" />
      </div>
    </div>
  );
}

export function CoffeeCup3D({
  activeStage,
  logoUrl,
  autoRotate = true,
  animationSpeed = 1,
}: CoffeeCup3DProps) {
  const [webglReady, setWebglReady] = useState(true);
  const dragRotationY = useRef(-0.18);
  const dragTiltX = useRef(0.16);
  const pointerState = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }
  }, []);

  if (!webglReady) {
    return <Cup2DFallback logoUrl={logoUrl} activeStage={activeStage} />;
  }

  return (
    <WebGLErrorBoundary
      fallback={<Cup2DFallback logoUrl={logoUrl} activeStage={activeStage} />}
    >
      <div
        className="relative h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={(e) => {
          pointerState.current = { active: true, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!pointerState.current.active) return;
          const dx = e.clientX - pointerState.current.x;
          const dy = e.clientY - pointerState.current.y;
          dragRotationY.current += dx * 0.011;
          dragTiltX.current = THREE.MathUtils.clamp(
            dragTiltX.current + dy * 0.005,
            -0.12,
            0.48
          );
          pointerState.current.x = e.clientX;
          pointerState.current.y = e.clientY;
        }}
        onPointerUp={() => {
          pointerState.current.active = false;
        }}
        onPointerLeave={() => {
          pointerState.current.active = false;
        }}
        aria-label="Interactive 3D White Coffee Cup with LD Coffee Works Logo"
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 1.25, 4.75], fov: 38 }}
        >
          {/* Studio Three-Point Lighting Rig (zero external HDR CDN required) */}
          <ambientLight intensity={0.75} color="#FFF8EE" />
          <hemisphereLight args={["#FFF5E4", "#362216", 0.9]} />
          <directionalLight
            position={[4, 6, 5]}
            intensity={2.1}
            color="#FFFBF2"
            castShadow
          />
          <directionalLight
            position={[-5, 3, -3]}
            intensity={0.95}
            color="#D4A853"
          />
          <pointLight
            position={[0, -1.6, 2.5]}
            intensity={activeStage === 1 ? 2.4 : 0.85}
            color={activeStage === 1 ? "#FF8A2B" : "#C89B54"}
          />

          <CupAssembly
            activeStage={activeStage}
            logoUrl={logoUrl}
            autoRotate={autoRotate}
            animationSpeed={animationSpeed}
            dragRotationY={dragRotationY}
            dragTiltX={dragTiltX}
          />
        </Canvas>

        {/* Subtle interaction cue */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#EDD1BD]/25 bg-[#2B1B14]/75 px-3 py-1 text-[10px] font-semibold tracking-widest text-[#EDD1BD] uppercase backdrop-blur-md">
          Drag to Rotate 3D Cup
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
