import { useRef, useEffect, useMemo, Suspense } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { KeyboardControls, useKeyboardControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useGame } from '../../lib/stores/useGame';
import { useWorld } from '../../lib/stores/useWorld';
import { useAudio } from '../../lib/stores/useAudio';

const PLAYER_SPEED = 8;
const PLAYER_JUMP_FORCE = 8;
const PLAYER_SCALE = 2.0;
const MODEL_OFFSET_Y = 0.3;

function PlayerModel3D() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene: threeScene, camera } = useThree();
  
  // Using original static model (no animation)
  const { scene, animations } = useGLTF('/models/papagayo_10.glb');

  const {
    gameState,
    start: startGame,
    playerState,
    setPlayerState,
    setPlayerPosition,
    takeDamage,
    incrementCollectibles,
    heal,
    setPlayerRotation,
  } = useGame();
  
  const { currentPhase, updateHeight, reachSummit } = useWorld();
  const { play } = useAudio();

  const [, getKeys] = useKeyboardControls<any>();

  const canJump = useRef(true);
  const facingDirection = useRef(0);
  const invincibleTimer = useRef(0);
  const velocityY = useRef(0);
  const isGrounded = useRef(true);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.SkinnedMesh || child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false;
        if (child.material) {
          const mat = child.material as THREE.MeshStandardMaterial;
          mat.side = THREE.DoubleSide;
        }
      }
    });
    return clone;
  }, [scene]);

  // Create animation mixer
  const mixer = useMemo(() => new THREE.AnimationMixer(clonedScene), [clonedScene]);
  
  // Store animation actions
  const actions = useMemo(() => {
    const acts: { [key: string]: THREE.AnimationAction } = {};
    animations.forEach((clip) => {
      acts[clip.name] = mixer.clipAction(clip);
    });
    return acts;
  }, [animations, mixer]);

  useEffect(() => {
    if (gameState === 'ready') {
      startGame();
    }
  }, [gameState, startGame]);

  useFrame((_, delta) => {
    if (gameState !== 'playing' || !groupRef.current) {
      return;
    }

    // Update animation mixer
    mixer.update(delta);

    const { forward, backward, left, right, jump } = getKeys();

    // Get camera forward and right vectors (projected onto XZ plane)
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0;
    cameraDirection.normalize();
    
    const cameraRight = new THREE.Vector3();
    cameraRight.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0));
    cameraRight.normalize();

    // Calculate movement relative to camera
    let moveX = 0;
    let moveZ = 0;

    if (forward) {
      moveX += cameraDirection.x;
      moveZ += cameraDirection.z;
    }
    if (backward) {
      moveX -= cameraDirection.x;
      moveZ -= cameraDirection.z;
    }
    if (left) {
      moveX -= cameraRight.x;
      moveZ -= cameraRight.z;
    }
    if (right) {
      moveX += cameraRight.x;
      moveZ += cameraRight.z;
    }

    // Normalize diagonal movement
    if (moveX !== 0 || moveZ !== 0) {
      const length = Math.sqrt(moveX * moveX + moveZ * moveZ);
      moveX /= length;
      moveZ /= length;
      
      // Update facing direction based on movement
      facingDirection.current = Math.atan2(moveX, moveZ);
      
      // Calculate new position
      const newX = groupRef.current.position.x + moveX * PLAYER_SPEED * delta;
      const newZ = groupRef.current.position.z + moveZ * PLAYER_SPEED * delta;
      
      // Check collision with raycasting
      const raycaster = new THREE.Raycaster();
      const playerPos = groupRef.current.position.clone();
      playerPos.y = 1; // Check at player center height
      
      const direction = new THREE.Vector3(moveX, 0, moveZ).normalize();
      raycaster.set(playerPos, direction);
      
      // Get all collidable objects
      const collidables: THREE.Object3D[] = [];
      threeScene.traverse((obj) => {
        if (obj.userData.collidable || obj.name.includes('building') || 
            obj.name.includes('barrier') || obj.name.includes('crate') ||
            obj.name.includes('light') || obj.name.includes('antenna')) {
          collidables.push(obj);
        }
      });
      
      const intersects = raycaster.intersectObjects(collidables, true);
      
      // Only move if no collision within 1 unit
      if (intersects.length === 0 || intersects[0].distance > 1.0) {
        groupRef.current.position.x = newX;
        groupRef.current.position.z = newZ;
      }
    }

    // Apply gravity
    const GRAVITY = -20;
    const JUMP_FORCE = 8;
    
    velocityY.current += GRAVITY * delta;
    groupRef.current.position.y += velocityY.current * delta;
    
    // Ground check
    if (groupRef.current.position.y <= 2) {
      groupRef.current.position.y = 2;
      velocityY.current = 0;
      isGrounded.current = true;
      canJump.current = true;
    } else {
      isGrounded.current = false;
    }
    
    // Jump
    if (jump && canJump.current && isGrounded.current) {
      velocityY.current = JUMP_FORCE;
      canJump.current = false;
      isGrounded.current = false;
      setPlayerState('jumping');
      play('jump', 0.3);
    }

    // Update rotation to face movement direction
    if (groupRef.current) {
      groupRef.current.rotation.y = facingDirection.current;
      setPlayerRotation(facingDirection.current);
    }

    // Check for collisions with collectibles and enemies
    const playerPos = groupRef.current.position;
    const collisionRadius = 2.0;
    
    // Find all collectibles and enemies in the scene
    threeScene.traverse((obj) => {
      // Check collectibles
      if (obj.userData.type === 'collectible' && obj.visible) {
        const worldPos = new THREE.Vector3();
        obj.getWorldPosition(worldPos);
        
        const distance = playerPos.distanceTo(worldPos);
        if (distance < collisionRadius) {
          obj.visible = false;
          incrementCollectibles();
          play('collect', 0.4);
          if (obj.userData.collectibleType === 'health') {
            heal(25);
          }
        }
      } 
      // Check enemies
      else if (obj.userData.type === 'enemy' && obj.visible) {
        const worldPos = new THREE.Vector3();
        obj.getWorldPosition(worldPos);
        
        const distance = playerPos.distanceTo(worldPos);
        if (distance < collisionRadius && invincibleTimer.current <= 0) {
          takeDamage(25);
          play('hit', 0.3);
          invincibleTimer.current = 1.5;
        }
      }
    });

    // Update player state
    const isMoving = Math.abs(moveX) > 0.1 || Math.abs(moveZ) > 0.1;
    if (!isGrounded.current && velocityY.current > 0) {
      setPlayerState('jumping');
    } else if (!isGrounded.current && velocityY.current < 0) {
      setPlayerState('falling');
    } else if (isMoving) {
      setPlayerState('running');
    } else {
      setPlayerState('idle');
    }

    const pos = groupRef.current.position;
    setPlayerPosition({ x: pos.x, y: pos.y, z: pos.z });
    
    if (currentPhase === 'climbing') {
      updateHeight(pos.y);
      
      if (pos.y >= 205 && !useWorld.getState().summitReached) {
        reachSummit();
      }
    }

    const fallThreshold = currentPhase === 'prelude' ? -5 : -15;
    if (pos.y < fallThreshold) {
      takeDamage(100);
      play('hit', 0.4);
    }

    if (invincibleTimer.current > 0) {
      invincibleTimer.current -= delta;
    }
  });

  return (
    <group ref={groupRef} position={[0, 2, 110]} scale={PLAYER_SCALE}>
      <primitive object={clonedScene} />
    </group>
  );
}

function FallbackPlayer3D() {
  return (
    <mesh position={[0, 2, 0]} castShadow>
      <capsuleGeometry args={[0.5, 1.2, 4, 8]} />
      <meshStandardMaterial 
        color="#00ffff" 
        emissive="#00ffff"
        emissiveIntensity={0.5}
      />
    </mesh>
  );
}

function Player3D() {
  return (
    <Suspense fallback={<FallbackPlayer3D />}>
      <PlayerModel3D />
    </Suspense>
  );
}

export function PlayerWithControls3D() {
  const keyMap = [
    { name: 'forward', keys: ['KeyW', 'ArrowUp'] },
    { name: 'backward', keys: ['KeyS', 'ArrowDown'] },
    { name: 'left', keys: ['KeyA', 'ArrowLeft'] },
    { name: 'right', keys: ['KeyD', 'ArrowRight'] },
    { name: 'jump', keys: ['Space'] },
  ];

  return (
    <KeyboardControls map={keyMap}>
      <Player3D />
    </KeyboardControls>
  );
}

useGLTF.preload('/models/papagayo_10.glb');

export default Player3D;
