"use client";

/**
 * The 3D view. Loaded only on the client through next/dynamic, so three.js
 * never ships in the first page load.
 *
 * Rendering is on demand (frameloop="demand"): a frame is drawn only when the
 * design, the camera or the canvas size changes, so an idle configurator
 * costs nothing on a phone.
 */
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { MeshStandardMaterial, NeutralToneMapping, Object3D, PerspectiveCamera, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import { resolveDimensions } from "./defaults";
import { createMaterials, disposeMaterials } from "./materials";
import { buildKitchen } from "./plan";
import type { KitchenPlan, MatKey } from "./plan";
import { floorTexture } from "./textures";
import type { KitchenConfiguratorConfig, KitchenState, LayoutId } from "./types";

export interface KitchenCanvasHandle {
  /** Renders the current view at up to 2x and returns it on a 2D canvas. */
  snapshot: () => HTMLCanvasElement | null;
  resetView: () => void;
}

export interface KitchenCanvasProps {
  state: KitchenState;
  config: KitchenConfiguratorConfig;
  /** "preview": fixed height, horizontal drag only, no zoom, page keeps scrolling. */
  mode?: "full" | "preview";
  lowPower?: boolean;
  reducedMotion?: boolean;
  onReady?: () => void;
  handleRef?: RefObject<KitchenCanvasHandle | null>;
}

const BG = "#ebe9e4";
const UP = new Vector3(0, 1, 0);

interface View {
  az: number;
  polar: number;
  azRange: [number, number];
}

const VIEWS: Record<LayoutId, View> = {
  I: { az: 0.22, polar: 1.16, azRange: [-1.05, 1.05] },
  L: { az: 0.55, polar: 1.12, azRange: [-0.3, 1.35] },
  U: { az: 0.12, polar: 1.04, azRange: [-0.85, 0.85] },
};

export default function KitchenCanvas(props: KitchenCanvasProps) {
  const { mode = "full", lowPower = false } = props;
  return (
    <Canvas
      frameloop="demand"
      shadows={lowPower ? false : "percentage"}
      dpr={lowPower ? 1 : [1, 1.5]}
      gl={{ antialias: true, preserveDrawingBuffer: mode === "full", powerPreference: "default" }}
      camera={{ fov: mode === "preview" ? 30 : 36, near: 0.1, far: 80, position: [4, 3, 7] }}
      onCreated={({ gl }) => {
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = 1;
      }}
    >
      <Scene {...props} mode={mode} lowPower={lowPower} />
    </Canvas>
  );
}

function Scene({ state, config, mode = "full", lowPower, reducedMotion, onReady, handleRef }: KitchenCanvasProps) {
  const invalidate = useThree((s) => s.invalidate);
  const dims = useMemo(() => resolveDimensions(config), [config]);
  const [w0, w1, w2] = state.walls;

  const plan = useMemo(
    () => buildKitchen({ ...state, walls: [w0, w1, w2] }, dims),
    // Only geometry-relevant fields; colours never rebuild geometry.
    [state.layout, w0, w1, w2, state.island, state.door, state.handle, dims],
  );
  useEffect(() => {
    invalidate();
    return () => {
      for (const g of Object.values(plan.geometries)) g?.dispose();
    };
  }, [plan, invalidate]);

  const finish = config.finishes.find((f) => f.id === state.finish);
  const worktop = config.worktops.find((w) => w.id === state.worktop);
  const handleColor = config.handleColors.find((h) => h.id === state.handleColor);
  const materials = useMemo(() => createMaterials(finish, worktop, handleColor), [finish, worktop, handleColor]);
  useEffect(() => {
    invalidate();
    return () => disposeMaterials(materials);
  }, [materials, invalidate]);

  // Furniture bounds in metres. Keyed by value so a door or colour change
  // (same footprint) does not move the camera.
  const boundsKey = [...plan.bounds.min, ...plan.bounds.max].join(",");
  const [min, max] = useMemo(() => {
    const n = boundsKey.split(",").map(Number);
    return [new Vector3(n[0], n[1], n[2]).multiplyScalar(0.01), new Vector3(n[3], n[4], n[5]).multiplyScalar(0.01)];
  }, [boundsKey]);
  const cx = (min.x + max.x) / 2;
  const cz = (min.z + max.z) / 2;

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const lightTarget = useMemo(() => new Object3D(), []);
  const span = Math.max(max.x - min.x, max.z - min.z) / 2 + 1.6;
  const [resetToken, setResetToken] = useState(0);
  const onReset = useCallback(() => setResetToken((t) => t + 1), []);
  const view = VIEWS[state.layout];
  const preview = mode === "preview";

  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 14, 30]} />
      <hemisphereLight args={["#ffffff", "#c9c0b3", 0.95]} />
      <primitive object={lightTarget} position={[cx, 0, cz]} />
      {/* Key light from the front right, the only shadow caster. */}
      <directionalLight
        position={[cx + 3.6, 5.2, cz + 2.6]}
        target={lightTarget}
        intensity={1.9}
        color="#fff3e3"
        castShadow={!lowPower}
        shadow-mapSize={[preview ? 1024 : 2048, preview ? 1024 : 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
      />
      <directionalLight position={[cx - 5, 3, cz + 3]} intensity={0.3} color="#e8eef5" />
      <Environment resolution={64} frames={1} environmentIntensity={0.55}>
        <color attach="background" args={["#a9a39a"]} />
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer form="rect" intensity={1.3} position={[0, 2.5, 8]} rotation-y={Math.PI} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={0.6} position={[-8, 2.5, 0]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
      </Environment>

      <group scale={0.01}>
        <Room plan={plan} cx={cx * 100} cz={cz * 100} />
        {(Object.keys(plan.geometries) as MatKey[]).map((key) => (
          <mesh key={key} geometry={plan.geometries[key]} material={materials[key]} castShadow receiveShadow />
        ))}
      </group>

      <ContactShadows
        key={`${state.layout}-${w0}-${w1}-${w2}-${state.island}`}
        frames={1}
        position={[cx, 0.002, cz]}
        scale={[max.x - min.x + 1.2, max.z - min.z + 1.2]}
        resolution={lowPower ? 256 : 512}
        blur={2.4}
        far={2.4}
        opacity={0.5}
        color="#2a231b"
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableZoom={!preview}
        enableDamping
        dampingFactor={0.12}
        rotateSpeed={preview ? 0.5 : 0.7}
        zoomSpeed={0.8}
        minPolarAngle={preview ? view.polar : 0.38}
        maxPolarAngle={preview ? view.polar : Math.PI / 2 - 0.1}
        minAzimuthAngle={preview ? view.az - 0.5 : view.azRange[0]}
        maxAzimuthAngle={preview ? view.az + 0.5 : view.azRange[1]}
      />
      {preview && <PreviewTouch controlsRef={controlsRef} />}
      <Rig
        controlsRef={controlsRef}
        min={min}
        max={max}
        layout={state.layout}
        preview={preview}
        reducedMotion={!!reducedMotion}
        resetToken={resetToken}
      />
      <Ready onReady={onReady} />
      {handleRef && <Api handleRef={handleRef} onReset={onReset} />}
    </>
  );
}

function Room({ plan, cx, cz }: { plan: KitchenPlan; cx: number; cz: number }) {
  const size = 4000;
  const floor = useMemo(
    () => new MeshStandardMaterial({ map: floorTexture(size), roughness: 0.5 }),
    [],
  );
  const wall = useMemo(() => new MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.95 }), []);
  useEffect(
    () => () => {
      floor.dispose();
      wall.dispose();
    },
    [floor, wall],
  );
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0, cz]} material={floor} receiveShadow>
        <planeGeometry args={[size, size]} />
      </mesh>
      {plan.walls.map((w, i) => (
        <mesh key={i} position={w.position} rotation-y={w.rotationY} material={wall} receiveShadow>
          <planeGeometry args={[w.width, w.height]} />
        </mesh>
      ))}
    </>
  );
}

/** In the hero preview, vertical swipes must keep scrolling the page. */
function PreviewTouch({ controlsRef }: { controlsRef: RefObject<OrbitControlsImpl | null> }) {
  useEffect(() => {
    const el = controlsRef.current?.domElement as HTMLElement | undefined;
    if (el) el.style.touchAction = "pan-y";
  });
  return null;
}

/** Distance at which every corner of the box fits in the frustum. */
function fitDistance(min: Vector3, max: Vector3, target: Vector3, dir: Vector3, fov: number, aspect: number, margin: number) {
  const f = dir.clone().negate();
  const right = new Vector3().crossVectors(f, UP).normalize();
  const up = new Vector3().crossVectors(right, f).normalize();
  const tanV = Math.tan((fov * Math.PI) / 360) * margin;
  const tanH = tanV * aspect;
  let d = 0;
  const p = new Vector3();
  for (const x of [min.x, max.x])
    for (const y of [min.y, max.y])
      for (const z of [min.z, max.z]) {
        p.set(x, y, z).sub(target);
        const depth = p.dot(f);
        d = Math.max(d, Math.abs(p.dot(right)) / tanH - depth, Math.abs(p.dot(up)) / tanV - depth);
      }
  return d;
}

function direction(az: number, polar: number) {
  return new Vector3(Math.sin(polar) * Math.sin(az), Math.cos(polar), Math.sin(polar) * Math.cos(az));
}

interface RigProps {
  controlsRef: RefObject<OrbitControlsImpl | null>;
  min: Vector3;
  max: Vector3;
  layout: LayoutId;
  preview: boolean;
  reducedMotion: boolean;
  resetToken: number;
}

/** Frames the kitchen: on load, on layout change and on "reset view". */
function Rig({ controlsRef, min, max, layout, preview, reducedMotion, resetToken }: RigProps) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const invalidate = useThree((s) => s.invalidate);
  const anim = useRef<{ p0: Vector3; p1: Vector3; t0: Vector3; t1: Vector3; t: number } | null>(null);
  const last = useRef<{ layout: LayoutId; reset: number; min: Vector3 } | null>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || width === 0 || height === 0) return;
    const prev = last.current;
    const first = prev === null;
    const angleReset = first || prev.layout !== layout || prev.reset !== resetToken;
    const boundsChanged = !first && prev.min !== min;
    last.current = { layout, reset: resetToken, min };

    const v = VIEWS[layout];
    const az = angleReset ? v.az : controls.getAzimuthalAngle();
    const polar = angleReset ? v.polar : controls.getPolarAngle();
    const target = new Vector3((min.x + max.x) / 2, preview ? 0.95 : 0.9, (min.z + max.z) / 2);
    const dir = direction(az, polar);
    const aspect = width / height;
    const dist = fitDistance(min, max, target, dir, camera.fov, aspect, preview ? 0.96 : 0.86);
    controls.minDistance = preview ? dist : Math.min(1.5, dist * 0.6);
    controls.maxDistance = preview ? dist : Math.max(dist * 1.7, 4);
    const pos = target.clone().addScaledVector(dir, dist);

    const animate = !first && !reducedMotion && (angleReset || boundsChanged);
    if (animate) {
      anim.current = { p0: camera.position.clone(), p1: pos, t0: controls.target.clone(), t1: target, t: 0 };
    } else {
      anim.current = null;
      camera.position.copy(pos);
      controls.target.copy(target);
      controls.update();
    }
    invalidate();
  }, [controlsRef, camera, min, max, layout, preview, reducedMotion, resetToken, width, height, invalidate]);

  useFrame((_, delta) => {
    const a = anim.current;
    const controls = controlsRef.current;
    if (!a || !controls) return;
    a.t = Math.min(1, a.t + delta / 0.6);
    const e = 1 - Math.pow(1 - a.t, 3);
    camera.position.lerpVectors(a.p0, a.p1, e);
    controls.target.lerpVectors(a.t0, a.t1, e);
    controls.update();
    if (a.t < 1) invalidate();
    else anim.current = null;
  });
  return null;
}

function Ready({ onReady }: { onReady?: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    // Let this frame reach the screen before announcing it.
    if (onReady) requestAnimationFrame(() => onReady());
  });
  return null;
}

function Api({ handleRef, onReset }: { handleRef: RefObject<KitchenCanvasHandle | null>; onReset: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    handleRef.current = {
      snapshot: () => {
        const prev = gl.getPixelRatio();
        const ratio = Math.min(2, 2400 / Math.max(size.width, size.height));
        gl.setPixelRatio(Math.max(prev, ratio));
        gl.render(scene, camera);
        const out = document.createElement("canvas");
        out.width = gl.domElement.width;
        out.height = gl.domElement.height;
        out.getContext("2d")?.drawImage(gl.domElement, 0, 0);
        gl.setPixelRatio(prev);
        invalidate();
        return out;
      },
      resetView: onReset,
    };
    return () => {
      handleRef.current = null;
    };
  }, [handleRef, gl, scene, camera, size, invalidate, onReset]);
  return null;
}
