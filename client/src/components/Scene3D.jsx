import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

const VS = `varying vec3 vN; varying vec3 vV;
void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const FS = `uniform vec3 uColor; uniform float uPow; uniform float uI; varying vec3 vN; varying vec3 vV;
void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), uPow) * uI; gl_FragColor = vec4(uColor * f, f); }`;

function Fresnel({ color = '#22d3ee', power = 2.4, intensity = 1.6 }) {
  const u = useMemo(() => ({ uColor: { value: new THREE.Color(color) }, uPow: { value: power }, uI: { value: intensity } }), [color, power, intensity]);
  return <shaderMaterial uniforms={u} vertexShader={VS} fragmentShader={FS} transparent depthWrite={false} blending={THREE.AdditiveBlending} />;
}

function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
}

function Glow({ color, scale, opacity = 1 }) {
  const tex = useGlowTexture();
  return <sprite scale={[scale, scale, 1]}><spriteMaterial map={tex} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>;
}

function OrbitRing({ radius, tilt, speed, color, sat }) {
  const spin = useRef();
  useFrame((s, d) => { spin.current.rotation.z += d * speed; });
  return (
    <group rotation={tilt}>
      <group ref={spin}>
        <mesh><torusGeometry args={[radius, 0.014, 12, 180]} /><meshBasicMaterial color={color} transparent opacity={0.7} /></mesh>
        <group position={[radius, 0, 0]}>
          <mesh><sphereGeometry args={[sat, 20, 20]} /><meshBasicMaterial color="#ffffff" /></mesh>
          <Glow color={color} scale={sat * 9} />
        </group>
      </group>
    </group>
  );
}

function Orb() {
  const g = useRef(), wire = useRef(), core = useRef();
  const { size } = useThree();
  const sc = useRef({ last: 0, v: 0 });
  useFrame((state, d) => {
    const max = Math.max(1, document.body.scrollHeight - window.innerHeight);
    const p = window.scrollY / max;
    sc.current.v = THREE.MathUtils.lerp(sc.current.v, Math.min(Math.abs(p - sc.current.last) * 120, 3), 0.1);
    sc.current.last = p;
    const narrow = size.width < 800;
    const tx = narrow ? 0 : 2.7 * Math.cos(p * Math.PI * 4);
    const ty = narrow ? 1.8 : Math.sin(p * Math.PI * 3) * 0.9;
    const ts = (narrow ? 0.62 : 1) * (1 - 0.3 * Math.min(1, p * 3));
    const o = g.current;
    o.position.x = THREE.MathUtils.lerp(o.position.x, tx, 0.05);
    o.position.y = THREE.MathUtils.lerp(o.position.y, ty, 0.05);
    o.scale.setScalar(THREE.MathUtils.lerp(o.scale.x, ts, 0.05));
    o.rotation.y += d * (0.3 + sc.current.v * 2.5);
    o.rotation.x = THREE.MathUtils.lerp(o.rotation.x, -state.pointer.y * 0.5, 0.05);
    o.rotation.z = THREE.MathUtils.lerp(o.rotation.z, state.pointer.x * 0.25, 0.05);
    wire.current.rotation.y -= d * 0.25; wire.current.rotation.x += d * 0.12;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.06;
    core.current.scale.setScalar(pulse);
  });
  return (
    <group ref={g} position={[2.7, 0, 0]}>
      <mesh>
        <icosahedronGeometry args={[1.35, 2]} />
        <meshStandardMaterial color="#1e1b6b" emissive="#4c1d95" emissiveIntensity={0.7} metalness={0.9} roughness={0.25} flatShading />
      </mesh>
      <mesh ref={wire}>
        <icosahedronGeometry args={[1.62, 1]} />
        <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.55} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh scale={1.06}><sphereGeometry args={[1.35, 48, 48]} /><Fresnel color="#22d3ee" power={2.2} intensity={1.8} /></mesh>
      <mesh scale={1.5}><sphereGeometry args={[1.35, 48, 48]} /><Fresnel color="#8b5cf6" power={4} intensity={1.3} /></mesh>
      <group ref={core}><Glow color="#67e8f9" scale={2.2} opacity={0.9} /></group>
      <Glow color="#7c3aed" scale={9} opacity={0.45} />
      <OrbitRing radius={2.5} tilt={[1.2, 0.3, 0]} speed={0.9} color="#a78bfa" sat={0.09} />
      <OrbitRing radius={3.1} tilt={[0.4, 0.9, 0.5]} speed={-0.6} color="#22d3ee" sat={0.07} />
      <OrbitRing radius={3.7} tilt={[1.8, -0.5, 0.2]} speed={0.4} color="#f472b6" sat={0.08} />
    </group>
  );
}

const SHAPES = [
  ['oct', [-5.5, 2.5, -3], 0.7, '#22d3ee'], ['box', [-6.5, -2, -2], 0.6, '#a78bfa'], ['tor', [5.5, 3.6, -4], 0.55, '#f472b6'],
  ['ico', [6.5, -3, -3], 0.8, '#22d3ee'], ['oct', [3.5, -5, -4], 0.6, '#34d399'],
  ['box', [0, 5.5, -6], 0.7, '#22d3ee'], ['tet', [-7.5, 5, -7], 0.8, '#a78bfa']
];
function Shape({ kind, pos, s, color }) {
  const r = useRef();
  useFrame((st, d) => { r.current.rotation.x += d * 0.3; r.current.rotation.y += d * 0.4; });
  const geo = { oct: <octahedronGeometry args={[1]} />, box: <boxGeometry args={[1.4, 1.4, 1.4]} />, tor: <torusGeometry args={[1, 0.35, 10, 24]} />, ico: <icosahedronGeometry args={[1, 0]} />, knot: <torusKnotGeometry args={[1, 0.3, 80, 10]} />, tet: <tetrahedronGeometry args={[1.1]} /> }[kind];
  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1.5} position={pos}>
      <mesh ref={r} scale={s}>{geo}<meshBasicMaterial color={color} wireframe transparent opacity={0.6} blending={THREE.AdditiveBlending} /></mesh>
    </Float>
  );
}

function Particles({ count = 1600 }) {
  const ref = useRef();
  const tex = useGlowTexture();
  const { pos, col } = useMemo(() => {
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
    const palette = [new THREE.Color('#22d3ee'), new THREE.Color('#a78bfa'), new THREE.Color('#ffffff'), new THREE.Color('#f472b6')];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 50; pos[i * 3 + 1] = (Math.random() - 0.5) * 40; pos[i * 3 + 2] = (Math.random() - 0.5) * 40 - 6;
      const c = palette[Math.floor(Math.random() * palette.length)]; col.set([c.r, c.g, c.b], i * 3);
    }
    return { pos, col };
  }, [count]);
  useFrame((s, d) => { ref.current.rotation.y += d * 0.02; ref.current.rotation.x = Math.sin(s.clock.elapsedTime * 0.1) * 0.05; });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={pos} count={count} itemSize={3} />
        <bufferAttribute attach="attributes-color" array={col} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.28} map={tex} vertexColors transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

 

function Rig() {
  useFrame((state) => {
    const { camera, pointer } = state;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.9, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.6, 0.04);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function Scene3D() {
  return (
    <div className="scene" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 9], fov: 55 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
        <fog attach="fog" args={['#07071a', 14, 42]} />
        <ambientLight intensity={0.6} />
        <pointLight position={[6, 5, 6]} intensity={90} color="#22d3ee" />
        <pointLight position={[-6, -4, 4]} intensity={70} color="#8b5cf6" />
        <Orb />
        {SHAPES.map(([kind, pos, s, color], i) => <Shape key={i} kind={kind} pos={pos} s={s} color={color} />)}
        <Particles /><Rig />
      </Canvas>
    </div>
  );
}
