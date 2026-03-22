import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGame } from '../../lib/stores/useGame';
import { useAudio } from '../../lib/stores/useAudio';

interface CollectibleProps {
  position: [number, number, number];
  type?: 'coin' | 'gem' | 'health';
  onCollect?: () => void;
}

export function Collectible3D({ position, type = 'coin', onCollect }: CollectibleProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [collected, setCollected] = useState(false);
  const { incrementCollectibles, heal } = useGame();
  const { play } = useAudio();

  const colors = {
    coin: { main: '#ffdd59', emissive: '#ffdd59', emissiveIntensity: 0.5 },
    gem: { main: '#00ffff', emissive: '#00ffff', emissiveIntensity: 0.8 },
    health: { main: '#ff6b6b', emissive: '#ff6b6b', emissiveIntensity: 0.6 },
  };

  useFrame((state) => {
    if (meshRef.current && !collected) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 2;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 3) * 0.1 + 0.5;
    }
  });

  if (collected) return null;

  return (
    <RigidBody 
      position={position} 
      type="fixed"
      colliders={false}
      sensor
      onIntersectionEnter={(e) => {
        if (e.other.rigidBodyObject?.name === 'player') {
          setCollected(true);
          incrementCollectibles();
          play('collect', type === 'gem' ? 0.5 : 0.4);
          if (type === 'health') heal(25);
          onCollect?.();
        }
      }}
    >
      <CuboidCollider args={[0.5, 0.5, 0.5]} sensor />
      <mesh 
        ref={meshRef} 
        position={[0, 0.5, 0]} 
        castShadow
        userData={{ type: 'collectible', collectibleType: type }}
      >
        <octahedronGeometry args={[type === 'gem' ? 0.35 : 0.25, 0]} />
        <meshStandardMaterial
          color={colors[type].main}
          emissive={colors[type].emissive}
          emissiveIntensity={colors[type].emissiveIntensity}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      <pointLight
        position={[0, 0.5, 0]}
        intensity={0.3}
        color={colors[type].main}
        distance={3}
        decay={2}
      />
    </RigidBody>
  );
}

export function CollectiblesManager({ collectibles }: { collectibles: { position: [number, number, number]; type: 'coin' | 'gem' | 'health' }[] }) {
  return (
    <group>
      {collectibles.map((c, i) => (
        <Collectible3D key={i} position={c.position} type={c.type} />
      ))}
    </group>
  );
}

export default Collectible3D;
