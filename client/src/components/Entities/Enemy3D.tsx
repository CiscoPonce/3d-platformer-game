import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EnemyProps {
  position: [number, number, number];
  patrolRange?: number;
  speed?: number;
  color?: string;
}

export function Enemy3D({ 
  position, 
  patrolRange = 5, 
  speed = 2,
  color = '#ff4444'
}: EnemyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const startPos = useRef(new THREE.Vector3(...position));
  const direction = useRef(1);
  const timeOffset = useRef(Math.random() * Math.PI * 2);

  useFrame((state) => {
    if (!groupRef.current) return;

    const t = state.clock.elapsedTime * speed + timeOffset.current;
    const newX = startPos.current.x + Math.sin(t) * patrolRange;
    
    // Update group position directly
    groupRef.current.position.x = newX;
    groupRef.current.position.y = startPos.current.y;
    groupRef.current.position.z = startPos.current.z;

    const vel = Math.cos(t);
    if (Math.abs(vel) > 0.01) {
      direction.current = vel > 0 ? 1 : -1;
    }
    groupRef.current.rotation.y = direction.current > 0 ? 0 : Math.PI;
  });

  return (
    <group ref={groupRef} position={position} userData={{ type: 'enemy' }}>
      <mesh castShadow position={[0, 0.5, 0]} userData={{ type: 'enemy' }}>
        <capsuleGeometry args={[0.3, 0.6, 4, 8]} />
        <meshStandardMaterial 
          color={color} 
          emissive={color}
          emissiveIntensity={0.3}
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>
      
      <mesh position={[0.15, 0.7, 0.2]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#ff0000" emissiveIntensity={1} />
      </mesh>
      <mesh position={[-0.15, 0.7, 0.2]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#ff0000" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

export function Spikes({ position, size = [1, 0.5, 1] }: {
  position: [number, number, number];
  size?: [number, number, number];
}) {
  return (
    <group position={position}>
      {useMemo(() => {
        const spikes = [];
        const count = Math.floor(size[0] * size[2] * 2);
        for (let i = 0; i < count; i++) {
          const x = (Math.random() - 0.5) * size[0] * 0.8;
          const z = (Math.random() - 0.5) * size[2] * 0.8;
          const h = 0.3 + Math.random() * 0.4;
          spikes.push(
            <mesh key={i} position={[x, h / 2, z]} castShadow>
              <coneGeometry args={[0.1, h, 4]} />
              <meshStandardMaterial color="#888888" metalness={0.8} roughness={0.3} />
            </mesh>
          );
        }
        return spikes;
      }, [size])}
    </group>
  );
}

export function LaserBeam({ position, length = 5, active = true }: {
  position: [number, number, number];
  length?: number;
  active?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const pulse = Math.sin(state.clock.elapsedTime * 10) * 0.1;
      meshRef.current.scale.y = active ? 0.1 + pulse : 0.01;
      (meshRef.current.material as THREE.MeshBasicMaterial).opacity = active ? 0.8 : 0.1;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.05, 0.05, length, 8]} />
      <meshBasicMaterial 
        color="#ff0000" 
        transparent 
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export default Enemy3D;
