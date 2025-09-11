import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useGame } from "../lib/stores/useGame";

// Platform component
type PlatformProps = {
  position: [number, number, number];
  width: number;
  height: number;
  depth: number;
  textures: { color: any; normal: any; roughness: any; displacement: any };
};

function Platform({ position, width, height, depth, textures }: PlatformProps) {
  return (
    <mesh position={position} receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial
        map={textures.color}
        normalMap={textures.normal}
        roughnessMap={textures.roughness}
        displacementMap={textures.displacement}
        displacementScale={0.02}
        roughness={0.9}
        metalness={0.1}
      />
    </mesh>
  );
}

export default function Ground() {
  const {
    platforms,
    addPlatform,
    removePlatform,
    clearPlatforms,
    playerPosition,
    phase
  } = useGame();

  const lastPlatformX = useRef(0);

  // Load textures
  const colorTexture = useTexture("/textures/Asphalt016_1K-JPG_Color.jpg");
  const normalTexture = useTexture("/textures/Asphalt016_1K-JPG_NormalGL.jpg");
  const roughnessTexture = useTexture("/textures/Asphalt016_1K-JPG_Roughness.jpg");
  const displacementTexture = useTexture("/textures/Asphalt016_1K-JPG_Displacement.jpg");

  const textures = {
    color: colorTexture,
    normal: normalTexture,
    roughness: roughnessTexture,
    displacement: displacementTexture,
  };

  // Configure texture repeating
  Object.values(textures).forEach(texture => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 2);
  });

  // Initialize platforms
  useEffect(() => {
    if (phase === 'ready' && platforms.length === 0) {
      // Clear any previous platforms
      clearPlatforms();

      // Create initial platforms
      let currentX = -20;
      for (let i = 0; i < 5; i++) {
        const width = Math.random() * 10 + 15; // Random width
        const platform = {
          id: `platform_${Date.now()}_${i}`,
          position: [currentX + width / 2, -2.5, 0],
          width: width,
          height: 1,
          depth: 5,
        };
        addPlatform(platform);
        currentX += width + Math.random() * 3 + 2; // Add gap
      }
      lastPlatformX.current = currentX;
    }
  }, [phase, platforms.length, addPlatform, clearPlatforms]);

  useFrame(() => {
    if (phase !== 'playing') return;

    // Spawn new platforms
    if (playerPosition.x > lastPlatformX.current - 40) {
      const isFloating = Math.random() > 0.7; // 30% chance of a floating platform
      const width = isFloating ? Math.random() * 5 + 5 : Math.random() * 10 + 15;
      const gap = Math.random() * 3.5 + 2;
      const newX = lastPlatformX.current + gap + width / 2;
      const yPosition = isFloating ? Math.random() * 1.5 : -2.5;

      const platform = {
        id: `platform_${Date.now()}`,
        position: [newX, yPosition, 0],
        width: width,
        height: 1,
        depth: 5,
      };
      addPlatform(platform);
      lastPlatformX.current = newX + width / 2;
    }

    // Despawn old platforms
    platforms.forEach(platform => {
      if (platform.position[0] < playerPosition.x - 50) {
        removePlatform(platform.id);
      }
    });
  });

  return (
    <group>
      {platforms.map(platform => (
        <Platform key={platform.id} {...platform} textures={textures} />
      ))}
    </group>
  );
}