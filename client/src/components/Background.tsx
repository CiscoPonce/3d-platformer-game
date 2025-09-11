import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useGame } from "../lib/stores/useGame";

const BACKGROUND_WIDTH = 1000;
// Fallbacks in case image dims aren't available immediately
const DEFAULT_BACKGROUND_HEIGHT = 200;
const DEFAULT_ASPECT = 16 / 9;
const BACKGROUND_Z = -150; // Bring closer; we'll size the plane to fit full height
const PARALLAX_FACTOR = 0.2;

export default function Background() {
  const backgroundTexture = useTexture("/textures/Background_4.png");
  const { playerPosition } = useGame();

  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  // Compute plane size so the entire image height fits in view at this depth
  const perspective = camera as THREE.PerspectiveCamera;
  const distance = perspective.position.z - BACKGROUND_Z;
  const visibleHeight = 2 * Math.tan((perspective.fov * Math.PI) / 360) * distance;
  const planeHeight = visibleHeight * 0.82; // extra margin to guarantee full image height is in view
  const imgAspect = (backgroundTexture.image?.width && backgroundTexture.image?.height)
    ? backgroundTexture.image.width / backgroundTexture.image.height
    : DEFAULT_ASPECT;
  const planeWidth = planeHeight * imgAspect;

  useFrame(({ camera }) => {
    if (!groupRef.current) return;

    // Move the group with parallax
    groupRef.current.position.x = playerPosition.x * (1 - PARALLAX_FACTOR);

    // Loop the children of the group
    const children = groupRef.current.children;
    const cameraXInGroup = camera.position.x - groupRef.current.position.x;

    if (children[0].position.x + planeWidth < cameraXInGroup) {
      children[0].position.x += planeWidth * 2;
    }
    if (children[1].position.x + planeWidth < cameraXInGroup) {
      children[1].position.x += planeWidth * 2;
    }
  });

  const verticalOffset = -visibleHeight * 0.1; // drop background down by 10% of view height

  return (
    <group ref={groupRef}>
      <mesh position={[0, verticalOffset, BACKGROUND_Z]}>
        <planeGeometry args={[planeWidth, planeHeight]} />
        <meshBasicMaterial map={backgroundTexture} fog={false} />
      </mesh>
      <mesh position={[planeWidth, verticalOffset, BACKGROUND_Z]}>
        <planeGeometry args={[planeWidth, planeHeight]} />
        <meshBasicMaterial map={backgroundTexture} fog={false} />
      </mesh>
    </group>
  );
}
