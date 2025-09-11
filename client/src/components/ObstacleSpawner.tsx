import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGame, type ObstacleType } from '../lib/stores/useGame';
import Obstacle from './Obstacle';

export default function ObstacleSpawner() {
  const { gameState, obstacles, addObstacle, removeObstacle, gameSpeed, playerPosition } = useGame();
  const spawnTimerRef = useRef(0);
  const obstacleIdCounterRef = useRef(0);
  const initialSpawnRef = useRef(false);
  
  const BASE_SPAWN_INTERVAL = 2.0; // Base seconds between spawns - reduced for more frequent spawning
  const SPAWN_DISTANCE_AHEAD = 15; // How far ahead of player to spawn obstacles - reduced for closer spawning
  const GROUND_Y = -2.5; // Ground level for obstacles - adjusted for new ground position
  
  useFrame((state, delta) => {
    if (gameState !== 'playing') return;
    
    // Spawn initial obstacle immediately when game starts
    if (!initialSpawnRef.current) {
      const obstacleType: ObstacleType = 'hole'; // Start with a hole for testing
      const obstacleId = `obstacle_${obstacleIdCounterRef.current++}`;
      const spawnX = playerPosition.x + 8; // Closer for immediate visibility
      
      addObstacle({
        id: obstacleId,
        type: obstacleType,
        xPosition: spawnX,
        yPosition: GROUND_Y
      });
      
      console.log(`Initial spawn: ${obstacleType} obstacle at X:${spawnX}, Y:${GROUND_Y}, Player at X:${playerPosition.x}`);
      initialSpawnRef.current = true;
    }
    
    // Update spawn timer
    spawnTimerRef.current += delta;
    
    // Calculate dynamic spawn interval based on game speed
    const spawnInterval = BASE_SPAWN_INTERVAL / gameSpeed;
    
    // Spawn new obstacle when timer exceeds interval
    if (spawnTimerRef.current >= spawnInterval) {
      // Randomly choose obstacle type (hole or tunnel)
      const obstacleType: ObstacleType = Math.random() < 0.5 ? 'hole' : 'tunnel';
      const obstacleId = `obstacle_${obstacleIdCounterRef.current++}`;
      
      // Spawn obstacle ahead of the player's current position
      const spawnX = playerPosition.x + SPAWN_DISTANCE_AHEAD;
      
      addObstacle({
        id: obstacleId,
        type: obstacleType,
        xPosition: spawnX,
        yPosition: GROUND_Y
      });
      
      console.log(`Spawned ${obstacleType} obstacle at X:${spawnX}, Y:${GROUND_Y}, Player at X:${playerPosition.x}`);
      spawnTimerRef.current = 0;
    }
  });
  
  const handleObstacleDestroy = (id: string) => {
    removeObstacle(id);
  };
  
  return (
    <>
      {obstacles.map((obstacle) => {
        console.log(`Rendering obstacle ${obstacle.id} of type ${obstacle.type} at position [${obstacle.xPosition}, ${obstacle.yPosition}, 0]`);
        return (
          <Obstacle
            key={obstacle.id}
            id={obstacle.id}
            type={obstacle.type}
            position={[obstacle.xPosition, obstacle.yPosition, 0]}
            onDestroy={() => handleObstacleDestroy(obstacle.id)}
          />
        );
      })}
    </>
  );
}