import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PhysicsWorld } from './3D/PhysicsWorld';
import { PlayerWithControls3D } from './3D/PlayerController';
import { CameraController } from './3D/CameraController';
import { WorldManager } from './World/WorldManager';
import { PreludeWorld } from './World/PreludeWorld';
import { Platform3D } from './World/Platform3D';
import Lights from './Lights';
import { useGame } from '../lib/stores/useGame';
import { useWorld } from '../lib/stores/useWorld';

function GameScene() {
  const { gameState, incrementScore } = useGame();
  const { currentPhase } = useWorld();
  const scoreTimerRef = useRef(0);

  useFrame((_, delta) => {
    if (gameState === 'playing') {
      scoreTimerRef.current += delta;
      if (scoreTimerRef.current >= 0.5) {
        incrementScore();
        scoreTimerRef.current = 0;
      }
    } else {
      scoreTimerRef.current = 0;
    }
  });

  return (
    <PhysicsWorld gravity={[0, -25, 0]}>
      {/* Background is now handled in PreludeWorld for prelude phase */}
      {currentPhase !== 'prelude' && <Background />}
      
      <Lights />
      
      {/* Render world based on current phase */}
      {currentPhase === 'prelude' && <PreludeWorld />}
      {currentPhase === 'climbing' && <WorldManager />}
      {currentPhase === 'summit' && <SummitScene />}
      
      <PlayerWithControls3D />
      <CameraController 
        distance={currentPhase === 'prelude' ? 14 : 10} 
        height={currentPhase === 'prelude' ? 8 : 5} 
        smoothing={0.08} 
      />
    </PhysicsWorld>
  );
}

function Background() {
  return (
    <>
      {/* Sky sphere */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[500, 32, 32]} />
        <meshBasicMaterial color="#0a0a20" side={THREE.BackSide} />
      </mesh>
      
      {/* Stars */}
      <Stars />
      
      {/* Distant mountains silhouette */}
      <group position={[0, 0, -200]}>
        <mesh position={[-100, 20, 0]}>
          <coneGeometry args={[60, 80, 8]} />
          <meshBasicMaterial color="#1a1a2e" />
        </mesh>
        <mesh position={[0, 30, -20]}>
          <coneGeometry args={[80, 100, 8]} />
          <meshBasicMaterial color="#0f0f1e" />
        </mesh>
        <mesh position={[100, 15, 0]}>
          <coneGeometry args={[50, 70, 8]} />
          <meshBasicMaterial color="#1a1a2e" />
        </mesh>
      </group>
    </>
  );
}

function Stars() {
  const starCount = 1000;
  const positions = new Float32Array(starCount * 3);
  
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    const radius = 400 + Math.random() * 50;
    
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={starCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={1.5}
        color="#ffffff"
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

function SummitScene() {
  return (
    <group name="summit-scene">
      {/* Victory platform */}
      <Platform3D position={[0, 205, 0]} size={[15, 1, 15]} color="#ffdd59" />
      
      {/* Flag pole */}
      <mesh position={[0, 210, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 10]} />
        <meshStandardMaterial 
          color="#ffdd59"
          emissive="#ffdd59"
          emissiveIntensity={1}
        />
      </mesh>
      
      {/* Flag */}
      <mesh position={[0, 213, 1]} rotation={[0, 0, 0]}>
        <planeGeometry args={[3, 2]} />
        <meshStandardMaterial 
          color="#ff0080"
          emissive="#ff0080"
          emissiveIntensity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Victory lights */}
      <pointLight position={[0, 210, 0]} intensity={3} color="#ffdd59" distance={30} />
      <pointLight position={[5, 208, 5]} intensity={1.5} color="#00ffff" distance={20} />
      <pointLight position={[-5, 208, -5]} intensity={1.5} color="#ff0080" distance={20} />
    </group>
  );
}

function WaitingScene() {
  return (
    <PhysicsWorld>
      <Lights />
      <Platform3D position={[0, -0.5, 0]} size={[10, 1, 10]} color="#3a3a4a" />
    </PhysicsWorld>
  );
}

export default function Scene() {
  const { gameState } = useGame();

  return gameState === 'playing' ? <GameScene /> : <WaitingScene />;
}
