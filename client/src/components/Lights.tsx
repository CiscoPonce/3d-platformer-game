import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function Lights() {
  const directionalLightRef = useRef<THREE.DirectionalLight>(null);

  return (
    <>
      {/* Ambient light with cyberpunk blue tint */}
      <ambientLight intensity={0.4} color="#1a1a2e" />
      
      {/* Main directional light optimized for side-scrolling */}
      <directionalLight
        ref={directionalLightRef}
        position={[5, 15, 15]}
        intensity={1.0}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={100}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={20}
        shadow-camera-bottom={-5}
      />
      
      {/* Fill light from the front with cyan cyberpunk tint */}
      <directionalLight
        position={[0, 8, 20]}
        intensity={0.6}
        color="#00ffff"
      />
      
      {/* Additional atmospheric lighting for cyberpunk mood */}
      <pointLight
        position={[-10, 5, 0]}
        intensity={0.8}
        color="#ff0080"
        distance={30}
        decay={2}
      />
      
      <pointLight
        position={[10, 5, 0]}
        intensity={0.8}
        color="#0080ff"
        distance={30}
        decay={2}
      />
    </>
  );
}
