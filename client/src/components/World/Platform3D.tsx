import { RigidBody, CuboidCollider, RapierRigidBody } from '@react-three/rapier';
import { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../../lib/stores/useGame';

interface Platform3DProps {
  position: [number, number, number];
  size: [number, number, number];
  type?: 'static' | 'moving' | 'bouncy' | 'ice';
  color?: string;
  onMove?: (delta: number) => void;
}

export function Platform3D({ 
  position, 
  size, 
  type = 'static', 
  color = '#2a2a3a' 
}: Platform3DProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const material = useMemo(() => {
    switch (type) {
      case 'bouncy':
        return { color: '#ff6b9d', emissive: '#ff6b9d', emissiveIntensity: 0.3 };
      case 'ice':
        return { color: '#6bffff', emissive: '#6bffff', emissiveIntensity: 0.2, transparent: true, opacity: 0.8 };
      default:
        return { color: color, metalness: 0.1, roughness: 0.8 };
    }
  }, [type, color]);

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} />
      <mesh ref={meshRef} receiveShadow castShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial {...material} />
      </mesh>
      
      {type !== 'static' && (
        <pointLight
          position={[0, size[1] / 2 + 0.5, 0]}
          intensity={0.3}
          color={type === 'bouncy' ? '#ff6b9d' : '#6bffff'}
          distance={3}
        />
      )}
    </RigidBody>
  );
}

export function Ground3D() {
  return (
    <RigidBody type="fixed" colliders="cuboid" position={[0, -10, 0]}>
      <mesh receiveShadow>
        <boxGeometry args={[200, 1, 200]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
    </RigidBody>
  );
}

export function StartPlatform() {
  return (
    <group position={[0, 0, 0]}>
      <Platform3D position={[0, -0.5, 0]} size={[10, 1, 10]} color="#3a3a4a" />
      <pointLight position={[0, 2, 0]} intensity={0.5} color="#00ffff" distance={10} />
    </group>
  );
}

export function FloatingPlatform({ position, size = [4, 0.5, 4] }: { 
  position: [number, number, number]; 
  size?: [number, number, number] 
}) {
  return (
    <group position={position}>
      <Platform3D position={[0, 0, 0]} size={size} />
      <mesh position={[0, -size[1] / 2 - 0.3, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.6, 8]} />
        <meshStandardMaterial color="#1a1a2a" />
      </mesh>
    </group>
  );
}

export function MovingPlatform({ 
  position, 
  size = [4, 0.5, 4],
  range = 5,
  speed = 1
}: { 
  position: [number, number, number];
  size?: [number, number, number];
  range?: number;
  speed?: number;
}) {
  const ref = useRef<RapierRigidBody>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const startPos = useRef(new THREE.Vector3(...position));
  const timeOffset = useRef(Math.random() * Math.PI * 2);

  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.elapsedTime * speed + timeOffset.current;
      const newX = startPos.current.x + Math.sin(t) * range;
      ref.current.setNextKinematicTranslation({ 
        x: newX, 
        y: startPos.current.y, 
        z: startPos.current.z 
      });
    }
  });

  return (
    <RigidBody ref={ref} type="kinematicPosition" position={position} colliders={false}>
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} />
      <mesh ref={meshRef} receiveShadow castShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color="#4a6fa5" emissive="#4a6fa5" emissiveIntensity={0.2} />
      </mesh>
      <pointLight position={[0, size[1] / 2 + 0.5, 0]} intensity={0.3} color="#4a6fa5" distance={4} />
    </RigidBody>
  );
}

export function BouncyPlatform({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Platform3D position={[0, 0, 0]} size={[3, 0.5, 3]} type="bouncy" />
    </group>
  );
}

export default Platform3D;
