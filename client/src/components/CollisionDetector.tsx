import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../lib/stores/useGame';

export default function CollisionDetector() {
  const { 
    gameState, 
    playerState, 
    playerPosition, 
    obstacles, 
    gameOver 
  } = useGame();
  
  const COLLISION_THRESHOLD_X = 1.5; // Distance threshold for X-axis collision
  const PLAYER_WIDTH = 0.8;
  const PLAYER_HEIGHT = 1.2;
  const OBSTACLE_WIDTH = 2.0;
  
  useFrame(() => {
    if (gameState !== 'playing') return;
    
    // Check collisions with obstacles on X-axis
    obstacles.forEach((obstacle) => {
      const obstacleX = obstacle.xPosition;
      const obstacleType = obstacle.type;
      
      // Check if obstacle is within collision range on X-axis
      const distanceX = Math.abs(obstacleX - playerPosition.x);
      
      if (distanceX < COLLISION_THRESHOLD_X) {
        // State-dependent collision logic
        let collision = false;
        
        if (obstacleType === 'hole') {
          // Hole obstacles require jumping to avoid
          // Collision occurs if player is not jumping (i.e., on ground level)
          if (playerState !== 'jumping') {
            collision = true;
          }
        } else if (obstacleType === 'tunnel') {
          // Tunnel obstacles require crawling to pass through
          // Collision occurs if player is not crawling (i.e., standing or jumping)
          if (playerState !== 'crawling') {
            collision = true;
          }
        }
        
        if (collision) {
          console.log(`Collision detected! Player state: ${playerState}, Obstacle type: ${obstacleType}, X distance: ${distanceX}`);
          gameOver();
          return;
        }
      }
    });
  });
  
  return null;
}