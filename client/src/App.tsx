import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { Stats } from "@react-three/drei";
import "@fontsource/inter";
import Scene from "./components/Scene";
import GameUI from "./components/GameUI";
import TouchControls from "./components/TouchControls";

// Main App component
function App() {
  const [showCanvas, setShowCanvas] = useState(false);

  // Show the canvas once everything is loaded
  useEffect(() => {
    setShowCanvas(true);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {showCanvas && (
        <Canvas
          shadows
          camera={{
            position: [-12, 4, 12],
            fov: 50,
            near: 0.1,
            far: 1000
          }}
          onCreated={({ camera }) => {
            // Set camera to look at the center for balanced view
            camera.lookAt(-12, 0, 0);
          }}
          gl={{
            antialias: true,
            powerPreference: "high-performance"
          }}
        >
          <color attach="background" args={["#0a0a0f"]} /> {/* Dark cyberpunk background */}
          
          <Suspense fallback={null}>
            <Scene />
            <Stats />
          </Suspense>
        </Canvas>
      )}
      
      {/* Game UI Overlay */}
      <GameUI />
      
      {/* Touch Controls for Mobile */}
      <TouchControls />
    </div>
  );
}

export default App;
