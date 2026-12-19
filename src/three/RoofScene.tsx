import { MutableRefObject, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import Sun from './Sun';
import SolarPanelMesh from './SolarPanelMesh';
import {
  HOUSE,
  PANEL_D,
  PANEL_W,
  ROOF_PITCH,
  ROOF_POS,
  ROOF_RISE,
  SLOTS,
  TREE,
  irradiance,
  isShaded,
  sunDirection,
} from './roofModel';
import { lowPower } from './store';

const { damp, lerp } = THREE.MathUtils;

type Props = {
  filled: boolean[];
  onToggle: (i: number) => void;
  hour: MutableRefObject<number>;
  yaw: MutableRefObject<number>;
  active: boolean;
};

const NIGHT = new THREE.Color('#020a18');
const DAY = new THREE.Color('#0b2b57');
const WARM = new THREE.Color('#ffb15c');
const WHITE = new THREE.Color('#fff6e0');

/* ---------- sun, light and sky follow the chosen hour ---------- */
function SunRig({ hour }: { hour: MutableRefObject<number> }) {
  const sun = useRef<THREE.Group>(null);
  const light = useRef<THREE.DirectionalLight>(null);
  const bright = useRef(1);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const { scene } = useThree();

  useFrame(() => {
    sunDirection(hour.current, dir);
    const elev = Math.max(0, dir.y);
    if (sun.current) sun.current.position.copy(dir).multiplyScalar(16).add(new THREE.Vector3(0, 1, 0));
    bright.current = 0.35 + Math.min(1, elev * 1.4) * 0.75;
    if (light.current) {
      light.current.position.copy(dir).multiplyScalar(12);
      light.current.intensity = 0.3 + Math.min(1, elev * 1.6) * 2.4;
      light.current.color.copy(WARM).lerp(WHITE, Math.min(1, elev * 1.8));
    }
    if (scene.background instanceof THREE.Color) scene.background.copy(NIGHT).lerp(DAY, Math.min(1, elev * 1.3));
  });

  return (
    <>
      <group ref={sun} scale={0.32}>
        <Sun bright={bright} light={false} />
      </group>
      <directionalLight
        ref={light}
        castShadow
        shadow-mapSize={lowPower() ? [512, 512] : [1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0006}
      />
    </>
  );
}

/* ---------- house ---------- */
function House({ hour }: { hour: MutableRefObject<number> }) {
  const windowMat = useRef<THREE.MeshStandardMaterial>(null);
  const gable = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-HOUSE.d / 2, 0);
    s.lineTo(HOUSE.d / 2, 0);
    s.lineTo(0, ROOF_RISE);
    s.closePath();
    return s;
  }, []);
  const slope = HOUSE.d / 2 / Math.cos(ROOF_PITCH) + 0.25;

  useFrame(() => {
    // windows glow warmer at dawn and dusk
    const elev = Math.max(0, sunDirection(hour.current).y);
    if (windowMat.current) windowMat.current.emissiveIntensity = lerp(1.6, 0.15, Math.min(1, elev * 2.2));
  });

  return (
    <group>
      <mesh position={[0, HOUSE.h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[HOUSE.w, HOUSE.h, HOUSE.d]} />
        <meshStandardMaterial color="#e8eef6" roughness={0.85} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[(side * HOUSE.w) / 2, HOUSE.h, 0]} rotation-y={Math.PI / 2} castShadow>
          <shapeGeometry args={[gable]} />
          <meshStandardMaterial color="#dfe7f1" roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* south slope (panels go here) and north slope */}
      <mesh position={ROOF_POS} rotation-x={ROOF_PITCH} castShadow receiveShadow>
        <boxGeometry args={[HOUSE.w + 0.5, 0.08, slope]} />
        <meshStandardMaterial color="#27313d" roughness={0.7} />
      </mesh>
      <mesh position={[0, ROOF_POS.y, -ROOF_POS.z]} rotation-x={-ROOF_PITCH} castShadow receiveShadow>
        <boxGeometry args={[HOUSE.w + 0.5, 0.08, slope]} />
        <meshStandardMaterial color="#27313d" roughness={0.7} />
      </mesh>
      {/* door + windows */}
      <mesh position={[0.9, 0.6, HOUSE.d / 2 + 0.01]}>
        <planeGeometry args={[0.7, 1.2]} />
        <meshStandardMaterial color="#046cc0" roughness={0.5} />
      </mesh>
      {[-1.1, -0.1].map((x) => (
        <mesh key={x} position={[x, 1.15, HOUSE.d / 2 + 0.01]}>
          <planeGeometry args={[0.7, 0.55]} />
          <meshStandardMaterial ref={x === -1.1 ? windowMat : undefined} color="#1b2a40" emissive="#ffec3d" emissiveIntensity={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function Tree() {
  return (
    <group>
      <mesh position={[TREE.center.x, TREE.trunk / 2, TREE.center.z]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, TREE.trunk, 8]} />
        <meshStandardMaterial color="#5a4433" roughness={0.9} />
      </mesh>
      <mesh position={TREE.center} castShadow>
        <icosahedronGeometry args={[TREE.radius, 1]} />
        <meshStandardMaterial color="#0a9a52" roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[11, 64]} />
        <meshStandardMaterial color="#0c1d38" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.005}>
        <ringGeometry args={[6.4, 6.43, 128]} />
        <meshBasicMaterial color="#4d96d2" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

/* ---------- one panel slot on the roof ---------- */
function PanelSlot({
  index,
  filled,
  onToggle,
  hour,
}: {
  index: number;
  filled: boolean;
  onToggle: (i: number) => void;
  hour: MutableRefObject<number>;
}) {
  const slot = SLOTS[index];
  const panel = useRef<THREE.Group>(null);
  const hint = useRef<THREE.MeshBasicMaterial>(null);
  const shade = useRef<THREE.MeshBasicMaterial>(null);
  const glow = useRef(0);
  const scale = useRef(filled ? 1 : 0);
  const [hover, setHover] = useState(false);
  const dir = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    sunDirection(hour.current, dir);
    const irr = irradiance(dir);
    const shaded = isShaded(slot, dir) && irr > 0;
    glow.current = damp(glow.current, filled && !shaded ? irr : 0, 4, dt);
    scale.current = damp(scale.current, filled ? 1 : 0, 9, dt);
    if (panel.current) {
      const s = Math.max(0.0001, scale.current);
      panel.current.scale.setScalar(s);
      panel.current.position.y = 0.07 + (1 - scale.current) * 0.6; // drops into place
      panel.current.visible = scale.current > 0.01;
    }
    if (hint.current) {
      const pulse = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 3 + index * 0.5);
      hint.current.opacity = filled ? 0 : (hover ? 0.45 : 0.1 + pulse * 0.14);
    }
    if (shade.current) shade.current.opacity = damp(shade.current.opacity, filled && shaded ? 0.6 : 0, 6, dt);
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 8) return; // it was a drag, not a tap
    onToggle(index);
  };

  return (
    <group position={[slot.x, 0, slot.z]}>
      {/* hit area + empty-slot hint */}
      <mesh
        rotation-x={-Math.PI / 2}
        position-y={0.05}
        onClick={click}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = '';
        }}
      >
        <planeGeometry args={[PANEL_W, PANEL_D]} />
        <meshBasicMaterial ref={hint} color="#ffec3d" transparent opacity={0.15} depthWrite={false} />
        {!filled && <Edges color="#ffec3d" threshold={15} />}
      </mesh>
      <group ref={panel}>
        <SolarPanelMesh width={PANEL_W - 0.04} height={PANEL_D - 0.04} cols={4} rows={6} glow={glow} rotation-x={-Math.PI / 2} />
        <mesh rotation-x={-Math.PI / 2} position-y={0.03}>
          <planeGeometry args={[PANEL_W - 0.02, PANEL_D - 0.02]} />
          <meshBasicMaterial ref={shade} color="#020a18" transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

function CameraRig({ yaw }: { yaw: MutableRefObject<number> }) {
  const { camera, size } = useThree();
  const az = useRef(0.55);
  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const radius = THREE.MathUtils.clamp(5.6 / (tanHalf * Math.min(aspect, 1.6)), 11, 24);
    az.current = damp(az.current, 0.55 + yaw.current, 5, dt);
    cam.position.set(Math.sin(az.current) * radius, radius * 0.42, Math.cos(az.current) * radius);
    cam.lookAt(0.3, 1.5, 0);
  });
  return null;
}

export default function RoofScene({ filled, onToggle, hour, yaw, active }: Props) {
  const low = lowPower();
  return (
    <Canvas
      shadows
      frameloop={active ? 'always' : 'never'}
      dpr={[1, low ? 1.25 : 1.75]}
      camera={{ position: [6, 5, 11], fov: 32 }}
      gl={{ antialias: !low, alpha: false }}
    >
      <color attach="background" args={['#0b2b57']} />
      <ambientLight intensity={0.45} color="#9cc4ff" />
      <hemisphereLight args={['#80b4de', '#0c1d38', 0.35]} />
      <SunRig hour={hour} />
      <CameraRig yaw={yaw} />
      <Ground />
      <House hour={hour} />
      <Tree />
      <group position={ROOF_POS} rotation-x={ROOF_PITCH}>
        {SLOTS.map((s) => (
          <PanelSlot key={s.i} index={s.i} filled={filled[s.i]} onToggle={onToggle} hour={hour} />
        ))}
      </group>
      {!low && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.7} luminanceThreshold={0.8} luminanceSmoothing={0.2} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
