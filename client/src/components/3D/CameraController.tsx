import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../../lib/stores/useGame';
import { useWorld } from '../../lib/stores/useWorld';

interface CameraControllerProps {
  target?: THREE.Object3D | null;
  distance?: number;
  height?: number;
  smoothing?: number;
}

export function CameraController({ 
  distance = 5, 
  height = 2, 
  smoothing = 0.1 
}: CameraControllerProps) {
  const { camera } = useThree();
  const { gameState, playerPosition, playerRotation } = useGame();
  const { currentPhase } = useWorld();
  
  const targetPosition = useRef(new THREE.Vector3(0, 1, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 1, 0));
  const cameraVelocity = useRef(new THREE.Vector3(0, 0, 0));
  const lookAtVelocity = useRef(new THREE.Vector3(0, 0, 0));
  
  // Smooth damping function
  const smoothDamp = (
    current: THREE.Vector3,
    target: THREE.Vector3,
    velocity: THREE.Vector3,
    smoothTime: number,
    deltaTime: number
  ): THREE.Vector3 => {
    const omega = 2 / smoothTime;
    const x = omega * deltaTime;
    const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = current.clone().sub(target);
    const temp = velocity.clone()
      .add(change.clone().multiplyScalar(omega))
      .multiplyScalar(deltaTime);
    velocity.sub(temp.clone().multiplyScalar(omega)).multiplyScalar(exp);
    return target.clone().add(change.add(temp).multiplyScalar(exp));
  };

  useFrame((state, delta) => {
    if (gameState === 'playing') {
      // Update target to follow player
      const yOffset = currentPhase === 'climbing' ? 3 : 1.5;
      targetPosition.current.set(
        playerPosition.x,
        playerPosition.y + yOffset,
        playerPosition.z
      );
      
      // Camera distance settings
      let offsetDistance = 6;
      let offsetHeight = 3;
      let smoothTime = 0.15;
      
      if (currentPhase === 'prelude') {
        offsetDistance = 7;
        offsetHeight = 3.5;
        smoothTime = 0.2;
      } else if (currentPhase === 'climbing') {
        offsetDistance = 8;
        offsetHeight = 3.5;
        smoothTime = 0.25;
      }
      
      const target = targetPosition.current;
      
      // Calculate desired camera position behind player
      const cameraTargetX = target.x - Math.sin(playerRotation) * offsetDistance;
      const cameraTargetY = target.y + offsetHeight;
      const cameraTargetZ = target.z - Math.cos(playerRotation) * offsetDistance;
      
      const cameraTarget = new THREE.Vector3(cameraTargetX, cameraTargetY, cameraTargetZ);

      // Smooth damp camera position
      const newCameraPos = smoothDamp(
        camera.position,
        cameraTarget,
        cameraVelocity.current,
        smoothTime,
        delta
      );
      
      camera.position.copy(newCameraPos);

      // Smooth damp look at target
      const newLookAt = smoothDamp(
        currentLookAt.current,
        target,
        lookAtVelocity.current,
        smoothTime * 0.8,
        delta
      );
      
      currentLookAt.current.copy(newLookAt);
      camera.lookAt(currentLookAt.current);

    } else {
      // Menu camera position
      const startPos = new THREE.Vector3(0, 8, 12);
      camera.position.lerp(startPos, 0.05);
      camera.lookAt(0, 0, 0);
      
      // Reset velocities
      cameraVelocity.current.set(0, 0, 0);
      lookAtVelocity.current.set(0, 0, 0);
    }
  });

  return null;
}

export function setCameraTarget(position: THREE.Vector3) {
}

export default CameraController;
