import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

function SkyBackground() {
  const gradientColors = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#0a0a20');
    gradient.addColorStop(0.3, '#1a1a40');
    gradient.addColorStop(0.5, '#2a2a60');
    gradient.addColorStop(0.7, '#1a1a40');
    gradient.addColorStop(1, '#0a0a20');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 512);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    return texture;
  }, []);

  return (
    <mesh position={[0, 0, 0]} scale={[-1, 1, 1]}>
      <sphereGeometry args={[200, 32, 32]} />
      <meshBasicMaterial 
        map={gradientColors}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

export default function Lights() {
  return (
    <>
      <ambientLight intensity={1.0} color="#a0a0d0" />
      
      <directionalLight
        position={[30, 50, 30]}
        intensity={2.0}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={150}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-bias={-0.0005}
      />

      <directionalLight
        position={[-20, 30, -20]}
        intensity={0.8}
        color="#00ffff"
      />

      <directionalLight
        position={[20, 20, -30]}
        intensity={0.6}
        color="#ff0080"
      />

      <hemisphereLight
        args={["#87ceeb", "#3a3a5a", 0.8]}
      />

      <pointLight
        position={[0, 20, 0]}
        intensity={1.0}
        color="#ffffff"
        distance={100}
        decay={1}
      />

      <SkyBackground />
    </>
  );
}
