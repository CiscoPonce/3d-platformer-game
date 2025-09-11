import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function Collectible({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);

  // Rotate the collectible for a dynamic effect
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
      meshRef.current.rotation.x += delta * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <icosahedronGeometry args={[0.3, 0]} />
      <meshStandardMaterial 
        color="#ffdd59" 
        emissive="#ffdd59"
        emissiveIntensity={2}
        roughness={0.2}
        metalness={0.8}
      />
    </mesh>
  );
}
