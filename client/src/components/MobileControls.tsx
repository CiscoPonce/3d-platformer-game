import { useEffect, useRef, useState } from 'react';
import { useGame } from '../lib/stores/useGame';
import { useDeviceProfile } from '../hooks/use-device-profile';

interface MobileControlsProps {
  controlMode?: 'buttons' | 'swipe' | 'both';
}

export default function MobileControls({ controlMode = 'both' }: MobileControlsProps) {
  const { gameState, playerState, jump, crawl, stopCrawl } = useGame();
  const deviceProfile = useDeviceProfile();
  const [settings, setSettings] = useState({ haptics: true, showSettings: false });
  const [jumpPressed, setJumpPressed] = useState(false);
  const [pressedUntil, setPressedUntil] = useState(0);
  const crawlTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const playerStateRef = useRef(playerState);
  
  const MIN_SWIPE_DISTANCE = 30; // Reduced for easier swipe detection
  const MAX_HORIZONTAL_DISTANCE = 120; // Allow more horizontal movement
  const TAP_MAX_DISTANCE = 15; // Maximum movement for a tap
  const TAP_MAX_DURATION = 200; // Maximum duration for a tap (ms)

  // Keep playerStateRef in sync with current playerState
  playerStateRef.current = playerState;

  // Don't render on desktop unless touch is available
  if (!deviceProfile.isTouch) return null;

  const buttonSize = deviceProfile.deviceType === 'phone' ? '64px' : '80px';
  const buttonGap = deviceProfile.deviceType === 'phone' ? '16px' : '20px';

  const handleJumpStart = () => {
    if (gameState === 'playing' && playerState === 'running') {
      setJumpPressed(true);
      setPressedUntil(Date.now() + 100); // Prevent swipe conflicts for 100ms
      jump();
      if (settings.haptics && navigator.vibrate) {
        // Guard for iOS Safari compatibility
        const idle = (cb: () => void) => typeof window.requestIdleCallback !== 'undefined' ? requestIdleCallback(cb) : setTimeout(cb, 0);
        idle(() => navigator.vibrate(20)); // Shorter, non-blocking vibration
      }
    }
  };

  const handleJumpEnd = () => {
    setJumpPressed(false);
  };

  const handleCrawlStart = () => {
    if (gameState === 'playing' && playerState === 'running') {
      setPressedUntil(Date.now() + 100); // Prevent swipe conflicts for 100ms
      crawl();
      if (settings.haptics && navigator.vibrate) {
        // Guard for iOS Safari compatibility
        const idle = (cb: () => void) => typeof window.requestIdleCallback !== 'undefined' ? requestIdleCallback(cb) : setTimeout(cb, 0);
        idle(() => navigator.vibrate(20)); // Shorter, non-blocking vibration
      }
      
      // Auto-stop crawling after 1.5 seconds if not manually stopped
      if (crawlTimeoutRef.current) {
        clearTimeout(crawlTimeoutRef.current);
      }
      crawlTimeoutRef.current = setTimeout(() => {
        if (playerStateRef.current === 'crawling') {
          stopCrawl();
        }
      }, 1500);
    }
  };

  const handleCrawlEnd = () => {
    if (playerState === 'crawling') {
      stopCrawl();
      if (crawlTimeoutRef.current) {
        clearTimeout(crawlTimeoutRef.current);
      }
    }
  };

  // Helper function to check if touch is on a button element
  const isTouchOnButton = (element: Element | null): boolean => {
    while (element) {
      if (element.tagName === 'BUTTON' || element.getAttribute('data-button') === 'true') {
        return true;
      }
      element = element.parentElement;
    }
    return false;
  };

  // Swipe detection for when controlMode includes 'swipe'
  const handlePointerStart = (e: PointerEvent) => {
    if (gameState !== 'playing' || (controlMode !== 'swipe' && controlMode !== 'both')) return;
    
    // Ignore touches that start on buttons or during button press window
    if (isTouchOnButton(e.target as Element) || Date.now() < pressedUntil) return;
    
    touchStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: Date.now()
    };
  };
  
  const handlePointerEnd = (e: PointerEvent) => {
    if (gameState !== 'playing' || !touchStartRef.current || (controlMode !== 'swipe' && controlMode !== 'both')) return;
    
    // Ignore touches that end on buttons or during button press window
    if (isTouchOnButton(e.target as Element) || Date.now() < pressedUntil) {
      touchStartRef.current = null;
      return;
    }
    
    const deltaX = e.clientX - touchStartRef.current.x;
    const deltaY = e.clientY - touchStartRef.current.y;
    const duration = Date.now() - touchStartRef.current.time;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Check if it's a tap (short duration, small movement) - trigger jump
    if (duration <= TAP_MAX_DURATION && distance <= TAP_MAX_DISTANCE && playerStateRef.current === 'running') {
      handleJumpStart();
    }
    // Check if it's a vertical swipe
    else if (Math.abs(deltaX) <= MAX_HORIZONTAL_DISTANCE && Math.abs(deltaY) >= MIN_SWIPE_DISTANCE) {
      // Determine swipe direction and perform action
      if (deltaY < 0 && playerStateRef.current === 'running') {
        // Swipe up - jump
        handleJumpStart();
      } else if (deltaY > 0 && playerStateRef.current === 'running') {
        // Swipe down - start crawling
        handleCrawlStart();
      }
    }
    
    touchStartRef.current = null;
  };

  // Setup window-level pointer event listeners for swipe detection
  useEffect(() => {
    if (!deviceProfile.isTouch || (controlMode !== 'swipe' && controlMode !== 'both')) return;

    window.addEventListener('pointerdown', handlePointerStart, { passive: true, capture: true });
    window.addEventListener('pointerup', handlePointerEnd, { passive: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', handlePointerStart, { capture: true });
      window.removeEventListener('pointerup', handlePointerEnd, { capture: true });
    };
  }, [gameState, controlMode, deviceProfile.isTouch]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (crawlTimeoutRef.current) {
        clearTimeout(crawlTimeoutRef.current);
      }
    };
  }, []);

  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 75,
    touchAction: 'none',
    ...(deviceProfile.safeAreaSupport && {
      paddingBottom: 'env(safe-area-inset-bottom)',
      paddingLeft: 'env(safe-area-inset-left)',
      paddingRight: 'env(safe-area-inset-right)',
    }),
  };

  const buttonBaseStyle: React.CSSProperties = {
    position: 'absolute',
    width: buttonSize,
    height: buttonSize,
    borderRadius: '50%',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    color: 'white',
    fontSize: deviceProfile.deviceType === 'phone' ? '14px' : '16px',
    fontWeight: 'bold',
    fontFamily: 'Inter, sans-serif',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
    cursor: 'pointer',
    transition: 'transform 80ms ease, background-color 80ms ease, border-color 80ms ease',
    willChange: 'transform',
    touchAction: 'manipulation',
    pointerEvents: 'auto',
    ...(deviceProfile.deviceType !== 'phone' && { backdropFilter: 'blur(10px)' }),
  };

  const activeButtonStyle: React.CSSProperties = {
    backgroundColor: 'rgba(55, 66, 250, 0.8)',
    borderColor: 'rgba(255, 255, 255, 0.6)',
    transform: 'scale(0.95)',
  };

  return (
    <div style={containerStyle}>
      {/* Show buttons if mode includes buttons */}
      {(controlMode === 'buttons' || controlMode === 'both') && gameState === 'playing' && (
        <>
          {/* Jump Button (Bottom Right) */}
          <button
            style={{
              ...buttonBaseStyle,
              bottom: buttonGap,
              right: buttonGap,
              ...(jumpPressed && activeButtonStyle),
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              handleJumpStart();
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              handleJumpEnd();
            }}
            onPointerCancel={(e) => {
              e.preventDefault();
              handleJumpEnd();
            }}
            onPointerLeave={(e) => {
              e.preventDefault();
              handleJumpEnd();
            }}
          >
            ↑<br />JUMP
          </button>

          {/* Crawl Button (Bottom Left) */}
          <button
            style={{
              ...buttonBaseStyle,
              bottom: buttonGap,
              left: buttonGap,
              ...(playerState === 'crawling' && activeButtonStyle),
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              handleCrawlStart();
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              handleCrawlEnd();
            }}
            onPointerCancel={(e) => {
              e.preventDefault();
              handleCrawlEnd();
            }}
            onPointerLeave={(e) => {
              e.preventDefault();
              handleCrawlEnd();
            }}
          >
            ↓<br />CRAWL
          </button>

        </>
      )}

      {/* Settings Toggle (Top Right) */}
      {gameState === 'playing' && (
        <button
          style={{
            ...buttonBaseStyle,
            top: buttonGap,
            right: buttonGap,
            width: '48px',
            height: '48px',
            fontSize: '12px',
            pointerEvents: 'auto',
          }}
          onPointerDown={(e) => {
            e.preventDefault();
            setSettings(prev => ({ ...prev, showSettings: !prev.showSettings }));
          }}
        >
          ⚙️
        </button>
      )}

      {/* Settings Panel */}
      {settings.showSettings && gameState === 'playing' && (
        <div
          style={{
            position: 'absolute',
            top: '80px',
            right: buttonGap,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '15px',
            borderRadius: '8px',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
            ...(deviceProfile.deviceType !== 'phone' && { backdropFilter: 'blur(10px)' }),
            border: '1px solid rgba(255, 255, 255, 0.2)',
            pointerEvents: 'auto',
          }}
        >
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={settings.haptics}
                onChange={(e) => setSettings(prev => ({ ...prev, haptics: e.target.checked }))}
              />
              Haptic Feedback
            </label>
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.7)' }}>
            Device: {deviceProfile.deviceType}<br />
            {controlMode === 'both' && 'Buttons + Swipe enabled'}
            {controlMode === 'buttons' && 'Buttons only'}
            {controlMode === 'swipe' && 'Swipe only'}
          </div>
        </div>
      )}

      {/* Portrait orientation hint for phones */}
      {deviceProfile.deviceType === 'phone' && deviceProfile.isPortrait && gameState === 'playing' && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '15px',
            borderRadius: '8px',
            fontSize: '14px',
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif',
            zIndex: 200,
            pointerEvents: 'auto',
          }}
        >
          📱 Rotate to landscape for better experience
        </div>
      )}
    </div>
  );
}