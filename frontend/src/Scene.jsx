import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Stars, PresentationControls } from '@react-three/drei';

export default function Scene() {
  const groupRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t / 4) / 4;
    groupRef.current.rotation.z = Math.cos(t / 4) / 4;
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} color="#3b82f6" />
      <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#8b5cf6" />
      
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <PresentationControls
        global
        config={{ mass: 2, tension: 500 }}
        snap={{ mass: 4, tension: 1500 }}
        rotation={[0, 0.3, 0]}
        polar={[-Math.PI / 3, Math.PI / 3]}
        azimuth={[-Math.PI / 1.4, Math.PI / 2]}
      >
        <Float speed={2} rotationIntensity={1} floatIntensity={2}>
          <group ref={groupRef} position={[2, 0, 0]}>
            {/* The Document / Card */}
            <mesh position={[0, 0, 0]} receiveShadow castShadow>
              <boxGeometry args={[3, 4, 0.1]} />
              <meshStandardMaterial color="#1e293b" roughness={0.1} metalness={0.8} />
            </mesh>
            
            {/* Some decorative text/lines on the "document" */}
            <mesh position={[0, 1.2, 0.06]}>
              <boxGeometry args={[2, 0.2, 0.02]} />
              <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.5} />
            </mesh>
            <mesh position={[0, 0.6, 0.06]}>
              <boxGeometry args={[2, 0.1, 0.02]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[0, 0.3, 0.06]}>
              <boxGeometry args={[1.5, 0.1, 0.02]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>

            {/* Glowing orb representing AI */}
            <mesh position={[1, -1, 0.5]}>
              <sphereGeometry args={[0.3, 32, 32]} />
              <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={2} toneMapped={false} />
            </mesh>
            
            {/* Floating particles around it */}
            {[...Array(5)].map((_, i) => (
              <mesh key={i} position={[(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 2]}>
                <octahedronGeometry args={[0.1]} />
                <meshStandardMaterial color="#3b82f6" wireframe />
              </mesh>
            ))}
          </group>
        </Float>
      </PresentationControls>
    </>
  );
}
