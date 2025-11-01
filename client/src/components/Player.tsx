import { useRef, useEffect } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { KeyboardControls, useKeyboardControls } from '@react-three/drei';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { useGame } from '../lib/stores/useGame';

// Helper function to find the ground level below the player
const PLAYER_GROUND_OFFSET = 1.2; // Lift feet above platform so legs don't clip
const PLAYER_YAW = -Math.PI / 10; // Face a bit more toward the camera (~-18°)
type PlatformType = { id: string; position: [number, number, number]; width: number; height: number; depth: number };

const getGroundY = (platforms: PlatformType[], playerX: number) => {
  const platform = platforms.find((p: PlatformType) => {
    const halfWidth = p.width / 2;
    return playerX >= p.position[0] - halfWidth && playerX <= p.position[0] + halfWidth;
  });
  return platform ? platform.position[1] + platform.height / 2 + PLAYER_GROUND_OFFSET : -100; // Return platform top or a low value
};

export default function Player() {
  const groupRef = useRef<THREE.Group>(null);
  const obj = useLoader(OBJLoader, "/models/papagallo.obj");
  const {
    gameState,
    playerState,
    playerPosition,
    playerVelocity,
    platforms,
    setPlayerPosition,
    setPlayerVelocity,
    setPlayerState,
    jump,
    crawl,
    stopCrawl,
    gameOver,
  } = useGame();
  const [, get] = useKeyboardControls<any>();

  const GRAVITY = -15;
  const FORWARD_SPEED = 6;

  useEffect(() => {
    const unsub = useGame.subscribe(
      (state) => state.phase,
      (phase) => {
        if (phase === 'ready') {
          // Reset player position and state on ready
          setPlayerPosition({ x: -12, y: -1.2, z: 0 });
          setPlayerVelocity({ x: 0, y: 0, z: 0 });
          setPlayerState('running');
        }
      }
    );
    return unsub;
  }, [setPlayerPosition, setPlayerVelocity, setPlayerState]);

  useFrame((state, delta) => {
    if (!groupRef.current || gameState !== 'playing') {
        if (groupRef.current) {
            groupRef.current.position.set(playerPosition.x, playerPosition.y, playerPosition.z);
        }
        return;
    }

    let newVelocity = { ...playerVelocity };
    let newPosition = { ...playerPosition };

    // Determine ground level
    const groundY = getGroundY(platforms, newPosition.x);

    // Constant forward movement
    newPosition.x += FORWARD_SPEED * delta;

    // State-based physics
    switch (playerState) {
      case 'running':
        if (groundY < -10) {
          setPlayerState('falling');
        } else {
          newPosition.y = groundY;
          newVelocity.y = 0;
        }
        break;

      case 'jumping':
        newVelocity.y += GRAVITY * delta;
        newPosition.y += newVelocity.y * delta;

        if (newPosition.y <= groundY) {
          newPosition.y = groundY;
          newVelocity.y = 0;
          setPlayerState('running');
        }
        break;

      case 'falling':
        newVelocity.y += GRAVITY * delta;
        newPosition.y += newVelocity.y * delta;
        break;
        
      case 'crawling':
        if (groundY < -10) {
            setPlayerState('falling');
        } else {
            newPosition.y = groundY;
            newVelocity.y = 0;
        }
        break;
    }

    // Check for game over from falling
    if (newPosition.y < -20) {
      gameOver();
    }

    // Update store and mesh
    setPlayerPosition(newPosition);
    setPlayerVelocity(newVelocity);
    groupRef.current.position.set(newPosition.x, newPosition.y, newPosition.z);
    
    // Handle keyboard inputs for jump/crawl
    const { up, down } = get();
    if (up && playerState === 'running') {
        jump();
    } else if (down && playerState === 'running') {
        crawl();
    } else if (!down && playerState === 'crawling') {
        stopCrawl();
    }

    // Maintain slight yaw so model faces the camera/right consistently
    groupRef.current.rotation.y = PLAYER_YAW;

    // Scale for crawling
    groupRef.current.scale.set(1.0, playerState === 'crawling' ? 0.5 : 1.0, 1.0);
  });

  return (
    <group ref={groupRef}>
      <primitive object={obj} scale={0.92} />
    </group>
  );
}

// Wrapper with keyboard controls
export function PlayerWithControls() {
  const keyMap = [
    { name: 'up', keys: ['ArrowUp', 'KeyW', 'Space'] },
    { name: 'down', keys: ['ArrowDown', 'KeyS'] },
  ];

  return (
    <KeyboardControls map={keyMap}>
      <Player />
    </KeyboardControls>
  );
}