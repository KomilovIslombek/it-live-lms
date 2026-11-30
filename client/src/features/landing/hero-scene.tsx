import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { HERO_VIEW_HEIGHT, heroTiles, type HeroTile } from "./hero-tiles";

export interface HeroSceneProps {
  progress: { current: number };
  onReady: () => void;
}

function drawGlyph(canvas: HTMLCanvasElement, glyph: string) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const size = canvas.width;
  context.clearRect(0, 0, size, size);
  const fontSize = glyph.length > 2 ? size * 0.34 : size * 0.44;
  context.font = `700 ${fontSize}px "Inter Variable", "Geist Variable", system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#ffffff";
  context.shadowColor = "rgba(0, 0, 0, 0.18)";
  context.shadowBlur = size * 0.03;
  context.shadowOffsetY = size * 0.015;
  context.fillText(glyph, size / 2, size / 2 + fontSize * 0.04);
}

function useGlyphTexture(glyph: string) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    drawGlyph(canvas, glyph);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    result.anisotropy = 4;
    return result;
  }, [glyph]);

  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      drawGlyph(texture.image as HTMLCanvasElement, glyph);
      texture.needsUpdate = true;
    });
    return () => {
      alive = false;
      texture.dispose();
    };
  }, [texture, glyph]);

  return texture;
}

function Tile({ tile, index }: { tile: HeroTile; index: number }) {
  const group = useRef<THREE.Group>(null);
  const texture = useGlyphTexture(tile.glyph);
  const geometry = useMemo(
    () => new RoundedBoxGeometry(1, 1, 0.42, 5, 0.16),
    [],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const phase = index * 1.7;

  useFrame((state) => {
    const node = group.current;
    if (!node) return;
    const time = state.clock.elapsedTime * tile.speed + phase;
    node.position.y = tile.position[1] + Math.sin(time) * 0.12;
    node.rotation.x = tile.tilt[0] + Math.sin(time * 0.8) * 0.08;
    node.rotation.y = tile.tilt[1] + Math.cos(time * 0.6) * 0.12;
  });

  return (
    <group
      ref={group}
      position={tile.position}
      rotation={tile.tilt}
      scale={tile.size}
    >
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color={tile.color}
          roughness={0.34}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.12}
        />
      </mesh>
      <mesh position={[0, 0, 0.215]}>
        <planeGeometry args={[0.86, 0.86]} />
        <meshBasicMaterial
          map={texture}
          transparent
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function Lighting() {
  const gl = useThree((state) => state.gl);
  const environment = useMemo(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    room.dispose();
    generator.dispose();
    return target;
  }, [gl]);
  useEffect(() => () => environment.dispose(), [environment]);

  return (
    <>
      <primitive object={environment.texture} attach="environment" />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 5, 6]} intensity={1.3} />
      <directionalLight
        position={[-4, -2, 3]}
        intensity={0.5}
        color="#c7d7ff"
      />
    </>
  );
}

function Cluster({ progress }: { progress: { current: number } }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const size = useThree((state) => state.size);
  const viewportHeight = useThree((state) => state.viewport.height);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const fit =
    Math.min(1, viewportHeight / HERO_VIEW_HEIGHT) *
    Math.min(1, size.width / Math.max(size.height, 1));

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;
    const scroll = progress.current;
    const ease = 1 - Math.exp(-delta * 4);
    const targetY = pointer.current.x * 0.35 + scroll * 1.6;
    const targetX = pointer.current.y * 0.2 - scroll * 0.35;
    node.rotation.y += (targetY - node.rotation.y) * ease;
    node.rotation.x += (targetX - node.rotation.x) * ease;
    node.position.y = scroll * 1.2;
    const breathe = 1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.015;
    node.scale.setScalar(fit * breathe * (1 - scroll * 0.18));
  });

  return (
    <group ref={group}>
      {heroTiles.map((tile, index) => (
        <Tile key={tile.glyph} tile={tile} index={index} />
      ))}
    </group>
  );
}

export default function HeroScene({ progress, onReady }: HeroSceneProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = wrapper.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setVisible(entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapper} className="absolute inset-0" aria-hidden>
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 9], fov: 38 }}
        flat
        scene={{ environmentIntensity: 0.45 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={() => requestAnimationFrame(onReady)}
      >
        <Lighting />
        <Cluster progress={progress} />
      </Canvas>
    </div>
  );
}
