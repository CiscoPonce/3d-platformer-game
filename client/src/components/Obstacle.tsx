import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame, type ObstacleType } from '../lib/stores/useGame';

interface ObstacleProps {
  position: [number, number, number];
  onDestroy: () => void;
  id: string;
  type: ObstacleType;
}

export default function Obstacle({ position, onDestroy, id, type }: ObstacleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { gameState, playerPosition } = useGame();
  const hasPassedPlayer = useRef(false);
  
  // Initialize position
  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(position[0], position[1], position[2]);
    }
  }, [position]);
  
  useFrame((state, delta) => {
    if (groupRef.current && gameState === 'playing') {
      // Obstacles are static - player moves towards them
      // Check if player has passed this obstacle
      if (playerPosition.x > groupRef.current.position.x + 2 && !hasPassedPlayer.current) {
        hasPassedPlayer.current = true;
      }
      
      // Destroy obstacle when it's far behind the player
      if (playerPosition.x > groupRef.current.position.x + 15) {
        onDestroy();
      }
    }
  });
  
  // Render different obstacle types
  const renderObstacle = () => {
    if (type === 'hole') {
      // Ground-level obstacle that requires jumping over
      return (
        <mesh 
          position={[0, 0.6, 0]} // Relative to group position which is already at ground level
          castShadow
          userData={{ obstacleId: id, type: 'hole' }}
        >
          <boxGeometry args={[2, 1.2, 1]} />
          <meshStandardMaterial 
            color='#e74c3c' 
            roughness={0.6}
            metalness={0.2}
          />
        </mesh>
      );
    } else if (type === 'tunnel') {
      // High obstacle with opening at bottom for crawling
      return (
        <>
          {/* Top part of tunnel */}
          <mesh 
            position={[0, 2.5, 0]} // High above ground level
            castShadow
            userData={{ obstacleId: id, type: 'tunnel' }}
          >
            <boxGeometry args={[2, 2, 1]} />
            <meshStandardMaterial 
              color='#9b59b6' 
              roughness={0.6}
              metalness={0.2}
            />
          </mesh>
          {/* Visual indication of tunnel opening */}
          <mesh 
            position={[0, 0.1, 0]} // Just above ground level
            receiveShadow
          >
            <boxGeometry args={[1.8, 0.2, 0.8]} />
            <meshStandardMaterial 
              color='#2c3e50' 
              roughness={0.8}
              metalness={0.1}
            />
          </mesh>
        </>
      );
    }
    return null;
  };

  return (
    <group 
      ref={groupRef} 
      position={position}
    >
      {renderObstacle()}
    </group>
  );
}