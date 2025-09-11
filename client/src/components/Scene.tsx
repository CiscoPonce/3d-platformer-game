import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import Lights from "./Lights";
import Ground from "./Ground";
import Background from "./Background";
import { PlayerWithControls } from "./Player";
import CollectibleSpawner from "./CollectibleSpawner";
import { useGame } from "../lib/stores/useGame";

export default function Scene() {
  const sceneRef = useRef<THREE.Group>(null);
  const { gameState, incrementScore, playerPosition } = useGame();
  const scoreTimerRef = useRef(0);
  const { camera } = useThree();

  useFrame((state, delta) => {
    // Automatic scoring during gameplay
    if (gameState === 'playing') {
      scoreTimerRef.current += delta;
      if (scoreTimerRef.current >= 1) { // Award 1 point every second survived
        incrementScore();
        scoreTimerRef.current = 0;
      }
      
      // Camera follows player for side-scrolling effect
      // Keep camera centered on player's X position but maintain fixed Y and Z
      const targetX = playerPosition.x;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 3 * delta);
      camera.position.y = 4; // Fixed height
      camera.position.z = 12; // Fixed distance behind for good view
      camera.lookAt(targetX, 0, 0); // Look at center level for better view
    } else {
      scoreTimerRef.current = 0;
      // Reset camera position when not playing
      camera.position.set(-12, 4, 12);
      camera.lookAt(-12, 0, 0);
    }
  });

  return (
    <group ref={sceneRef}>
      {/* Cyberpunk background cityscape */}
      <Background />
      
      {/* Lighting setup */}
      <Lights />
      
      {/* Ground plane for the endless runner */}
      <Ground />
      
      
      {/* Player character */}
      <PlayerWithControls />
      
      {/* Collectible spawning system */}
      <CollectibleSpawner />
    </group>
  );
}
