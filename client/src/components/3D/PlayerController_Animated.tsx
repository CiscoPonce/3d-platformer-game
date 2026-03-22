import { useRef, useEffect, useMemo, Suspense, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { KeyboardControls, useKeyboardControls } from '@react-three/drei';
import { FBXLoader } from 'three-stdlib';
import * as THREE from 'three';
import { useGame } from '../../lib/stores/useGame';
import { useWorld } from '../../lib/stores/useWorld';
import { useAudio } from '../../lib/stores/useAudio';

const PLAYER_SPEED = 8;
const PLAYER_JUMP_FORCE = 8;
const PLAYER_SCALE = 2.0;

function PlayerModel3D() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene: threeScene, camera } = useThree();
  
  const [model, setModel] = useState<THREE.Group | null>(null);
  const [animations, setAnimations] = useState<THREE.AnimationClip[]>([]);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<{ [key: string]: THREE.AnimationAction }>({});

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

  // Load FBX model with animation
  useEffect(() => {
    const loader = new FBXLoader();
    
    loader.load(
      '/models/papagayo_10_animated.fbx',
      (fbx) => {
        // Setup shadows and materials
        fbx.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              const mat = child.material as THREE.MeshStandardMaterial;
              mat.side = THREE.FrontSide;
            }
          }
        });
        
        setModel(fbx);
        setAnimations(fbx.animations);
        
        // Create animation mixer
        const mixer = new THREE.AnimationMixer(fbx);
        mixerRef.current = mixer;
        
        // Setup animation actions
        const acts: { [key: string]: THREE.AnimationAction } = {};
        fbx.animations.forEach((clip) => {
          const action = mixer.clipAction(clip);
          acts[clip.name] = action;
          
          // Set walk animation to loop
          if (clip.name.toLowerCase().includes('walk')) {
            action.setLoop(THREE.LoopRepeat, Infinity);
          }
        });
        actionsRef.current = acts;
        
        console.log('✓ FBX model loaded');
        console.log('  Animations:', fbx.animations.map(a => a.name));
        
        // Play walk animation by default
        const walkAction = acts['Walk'] || acts['mixamorig|Walk'] || Object.values(acts)[0];
        if (walkAction) {
          walkAction.play();
          console.log('✓ Walk animation playing');
        }
      },
      (progress) => {
        console.log(`Loading FBX: ${(progress.loaded / progress.total * 100).toFixed(0)}%`);
      },
      (error) => {
        console.error('Error loading FBX:', error);
      }
    );
  }, []);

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
    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }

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
      playerPos.y = 1;
      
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

    // Control walk animation based on movement
    const walkAction = actionsRef.current['Walk'] || actionsRef.current['mixamorig|Walk'];
    if (walkAction) {
      const isMoving = Math.abs(moveX) > 0.1 || Math.abs(moveZ) > 0.1;
      
      if (isMoving && isGrounded.current) {
        // Play walk animation when moving on ground
        if (!walkAction.isRunning()) {
          walkAction.reset().fadeIn(0.2).play();
        }
        walkAction.paused = false;
        walkAction.timeScale = 1.0;
      } else {
        // Pause walk when not moving or in air
        if (walkAction.isRunning()) {
          walkAction.paused = true;
        }
      }
    }

    // Check for collisions with collectibles and enemies
    const playerPos = groupRef.current.position;
    const collisionRadius = 2.0;
    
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

  if (!model) {
    return <FallbackPlayer3D />;
  }

  return (
    <group ref={groupRef} position={[0, 2, 110]} scale={PLAYER_SCALE}>
      <primitive object={model} />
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

export default Player3D;
