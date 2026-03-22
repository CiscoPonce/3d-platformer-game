import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { Stats } from "@react-three/drei";
import "@fontsource/inter";
import Scene from "./components/Scene";
import GameUI from "./components/GameUI";
import MobileControls3D from "./components/MobileControls3D";
import { PhaseTransition } from "./components/PhaseTransition";
import { useDeviceProfile } from "./hooks/use-device-profile";
import { useAudio } from "./lib/stores/useAudio";
import { useGame } from "./lib/stores/useGame";

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const deviceProfile = useDeviceProfile();
  const { init: initAudio, initialized: audioInitialized } = useAudio();
  const { gameState } = useGame();

  // Initialize audio on first user interaction
  useEffect(() => {
    if (!audioInitialized && gameState === 'playing') {
      initAudio();
    }
  }, [gameState, audioInitialized, initAudio]);

  useEffect(() => {
    const timer = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => setIsLoading(false), 300);
          return 100;
        }
        return prev + 20;
      });
    }, 100);
    return () => clearInterval(timer);
  }, []);

  const containerStyle: React.CSSProperties = {
    width: '100vw',
    height: deviceProfile.safeAreaSupport ? '100dvh' : '100vh',
    position: 'relative',
    overflow: 'hidden',
    background: 'linear-gradient(to bottom, #0a0a20, #1a1a40)',
    ...(deviceProfile.safeAreaSupport && {
      paddingTop: 'env(safe-area-inset-top)',
    }),
  };

  const clampedDpr = Math.min(
    Math.max(window.devicePixelRatio || 1, deviceProfile.dprClamp[0]),
    deviceProfile.dprClamp[1]
  );

  return (
    <div style={containerStyle}>
      {isLoading && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#0a0a20',
          color: 'white',
          fontFamily: 'Inter, sans-serif',
          zIndex: 1000,
        }}>
          <h1 style={{
            fontSize: deviceProfile.deviceType === 'phone' ? '28px' : '42px',
            marginBottom: '30px',
            background: 'linear-gradient(90deg, #00ffff, #ff0080)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            3D Platformer
          </h1>
          <div style={{
            width: '200px',
            height: '8px',
            backgroundColor: '#1a1a2e',
            borderRadius: '4px',
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${loadingProgress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #00ffff, #0080ff)',
              transition: 'width 0.1s ease',
            }} />
          </div>
          <p style={{ marginTop: '15px', fontSize: '14px', color: '#888' }}>
            Loading 3D world... {loadingProgress}%
          </p>
        </div>
      )}

      {!isLoading && (
        <Canvas
          shadows
          dpr={clampedDpr}
          camera={{
            position: [0, 8, 12],
            fov: deviceProfile.deviceType === 'phone' ? 60 : 55,
            near: 0.1,
            far: 500
          }}
          gl={{
            antialias: deviceProfile.deviceType !== 'phone',
            powerPreference: "high-performance"
          }}
        >
          <Suspense fallback={null}>
            <Scene />
            {deviceProfile.deviceType !== 'phone' && <Stats />}
          </Suspense>
        </Canvas>
      )}

      {!isLoading && <GameUI />}
      {!isLoading && <MobileControls3D />}
      {!isLoading && <PhaseTransition />}
    </div>
  );
}

export default App;
