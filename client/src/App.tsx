import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { Stats } from "@react-three/drei";
import "@fontsource/inter";
import Scene from "./components/Scene";
import GameUI from "./components/GameUI";
import TouchControls from "./components/TouchControls";
import MobileControls from "./components/MobileControls";
import { useDeviceProfile } from "./hooks/use-device-profile";

// Main App component
function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const deviceProfile = useDeviceProfile();

  // Show the canvas once everything is loaded
  useEffect(() => {
    setShowCanvas(true);
  }, []);

  const containerStyle: React.CSSProperties = {
    width: '100vw',
    height: deviceProfile.safeAreaSupport ? '100dvh' : '100vh',
    position: 'relative',
    overflow: 'hidden',
    ...(deviceProfile.safeAreaSupport && {
      paddingTop: 'env(safe-area-inset-top)',
    }),
  };

  // Clamp DPR for performance on mobile devices
  const clampedDpr = Math.min(
    Math.max(window.devicePixelRatio || 1, deviceProfile.dprClamp[0]),
    deviceProfile.dprClamp[1]
  );

  return (
    <div style={containerStyle}>
      {showCanvas && (
        <Canvas
          shadows
          dpr={clampedDpr}
          camera={{
            position: [-12, 4, 12],
            fov: deviceProfile.deviceType === 'phone' ? 55 : 50, // Slightly wider FOV on phones
            near: 0.1,
            far: 1000
          }}
          onCreated={({ camera }) => {
            // Set camera to look at the center for balanced view
            camera.lookAt(-12, 0, 0);
          }}
          gl={{
            antialias: deviceProfile.deviceType !== 'phone', // Disable antialiasing on phones for performance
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
      {deviceProfile.isTouch && <TouchControls />}
      
      {/* Enhanced Mobile Controls */}
      <MobileControls controlMode="both" />
    </div>
  );
}

export default App;
