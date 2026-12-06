import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';

function Globe({ skills }) {
  const g = useRef();
  const pts = useMemo(() => skills.map((s, i) => {
    const n = skills.length, phi = Math.acos(1 - (2 * (i + 0.5)) / n), th = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5), r = 2.5;
    return [r * Math.cos(th) * Math.sin(phi), r * Math.sin(th) * Math.sin(phi), r * Math.cos(phi)];
  }), [skills]);
  useFrame((s, d) => { g.current.rotation.y += d * 0.22; });
  return (
    <group ref={g}>
      <mesh><icosahedronGeometry args={[2.5, 2]} /><meshBasicMaterial color="#a78bfa" wireframe transparent opacity={0.22} /></mesh>
      <mesh><sphereGeometry args={[1.2, 32, 32]} /><meshBasicMaterial color="#22d3ee" transparent opacity={0.12} /></mesh>
      {skills.map((s, i) => (
        <group key={s.id} position={pts[i]}>
          <mesh><sphereGeometry args={[0.05, 12, 12]} /><meshBasicMaterial color="#22d3ee" /></mesh>
          <Html center distanceFactor={7} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}><div className="gtag">{s.name}</div></Html>
        </group>
      ))}
    </group>
  );
}

export default function SkillGlobe({ skills }) {
  if (!skills.length) return null;
  return (
    <div className="globe">
      <Canvas camera={{ position: [0, 0, 7.5], fov: 50 }} dpr={[1, 1.5]}>
        <Globe skills={skills} />
        <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.6} />
      </Canvas>
      <p className="muted small globe-hint">Drag to rotate</p>
    </div>
  );
}
