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
  const crawlTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const playerStateRef = useRef(playerState);
  
  const MIN_SWIPE_DISTANCE = 50;
  const MAX_HORIZONTAL_DISTANCE = 100;

  // Keep playerStateRef in sync with current playerState
  playerStateRef.current = playerState;

  // Don't render on desktop unless touch is available
  if (!deviceProfile.isTouch) return null;

  const buttonSize = deviceProfile.deviceType === 'phone' ? '64px' : '80px';
  const buttonGap = deviceProfile.deviceType === 'phone' ? '16px' : '20px';

  const handleJump = () => {
    if (gameState === 'playing' && playerState === 'running') {
      jump();
      if (settings.haptics && navigator.vibrate) {
        navigator.vibrate(50); // Short vibration for jump
      }
    }
  };

  const handleCrawlStart = () => {
    if (gameState === 'playing' && playerState === 'running') {
      crawl();
      if (settings.haptics && navigator.vibrate) {
        navigator.vibrate(100); // Longer vibration for crawl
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
  const handleTouchStart = (e: TouchEvent) => {
    if (gameState !== 'playing' || (controlMode !== 'swipe' && controlMode !== 'both')) return;
    
    // Ignore touches that start on buttons
    if (isTouchOnButton(e.target as Element)) return;
    
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY
    };
  };
  
  const handleTouchEnd = (e: TouchEvent) => {
    if (gameState !== 'playing' || !touchStartRef.current || (controlMode !== 'swipe' && controlMode !== 'both')) return;
    
    // Ignore touches that end on buttons
    if (isTouchOnButton(e.target as Element)) {
      touchStartRef.current = null;
      return;
    }
    
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    
    // Check if it's a vertical swipe (not too much horizontal movement)
    if (Math.abs(deltaX) > MAX_HORIZONTAL_DISTANCE) {
      touchStartRef.current = null;
      return;
    }
    
    // Check if swipe distance is enough
    if (Math.abs(deltaY) < MIN_SWIPE_DISTANCE) {
      touchStartRef.current = null;
      return;
    }
    
    // Determine swipe direction and perform action
    if (deltaY < 0 && playerStateRef.current === 'running') {
      // Swipe up - jump
      handleJump();
    } else if (deltaY > 0 && playerStateRef.current === 'running') {
      // Swipe down - start crawling
      handleCrawlStart();
    }
    
    touchStartRef.current = null;
  };

  // Setup window-level touch event listeners for swipe detection
  useEffect(() => {
    if (!deviceProfile.isTouch || (controlMode !== 'swipe' && controlMode !== 'both')) return;

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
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
    transition: 'all 0.1s ease',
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
              pointerEvents: 'auto',
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              handleJump();
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              handleJump();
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
              pointerEvents: 'auto',
              ...(playerState === 'crawling' && activeButtonStyle),
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              handleCrawlStart();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleCrawlEnd();
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              handleCrawlStart();
            }}
            onMouseUp={(e) => {
              e.preventDefault();
              handleCrawlEnd();
            }}
            onMouseLeave={(e) => {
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
          onTouchStart={(e) => {
            e.preventDefault();
            setSettings(prev => ({ ...prev, showSettings: !prev.showSettings }));
          }}
          onMouseDown={(e) => {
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