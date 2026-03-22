import { useRef, useState, useEffect } from 'react';
import { useGame } from '../lib/stores/useGame';
import { useDeviceProfile } from '../hooks/use-device-profile';

interface JoystickState {
  active: boolean;
  x: number;
  y: number;
  startX: number;
  startY: number;
}

export default function MobileControls() {
  const { gameState, isPaused, pause, resume } = useGame();
  const deviceProfile = useDeviceProfile();
  
  const [joystick, setJoystick] = useState<JoystickState>({
    active: false,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
  });

  const [showJump, setShowJump] = useState(false);
  const joystickRef = useRef<HTMLDivElement>(null);
  const jumpPressed = useRef(false);

  useEffect(() => {
    if (!deviceProfile.isTouch) return;

    const keys: { [key: string]: boolean } = {};

    const updateKeys = () => {
      const event = new CustomEvent('virtualkey', {
        detail: {
          forward: keys['forward'] || false,
          backward: keys['backward'] || false,
          left: keys['left'] || false,
          right: keys['right'] || false,
          jump: keys['jump'] || false,
        }
      });
      window.dispatchEvent(event);
    };

    const handleJoystickMove = (x: number, y: number) => {
      const threshold = 0.3;
      keys['forward'] = y < -threshold;
      keys['backward'] = y > threshold;
      keys['left'] = x < -threshold;
      keys['right'] = x > threshold;
      updateKeys();
    };

    const interval = setInterval(() => {
      if (joystick.active) {
        handleJoystickMove(joystick.x, joystick.y);
      }
    }, 16);

    return () => {
      clearInterval(interval);
    };
  }, [joystick, deviceProfile.isTouch]);

  const handleJoystickStart = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    const touch = 'touches' in e ? e.touches[0] : e;
    const rect = joystickRef.current?.getBoundingClientRect();
    if (rect) {
      setJoystick({
        active: true,
        x: 0,
        y: 0,
        startX: rect.left + rect.width / 2,
        startY: rect.top + rect.height / 2,
      });
    }
  };

  const handleJoystickMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!joystick.active) return;
    e.preventDefault();
    const touch = 'touches' in e ? e.touches[0] : e;
    
    const maxDistance = 50;
    let dx = (touch.clientX - joystick.startX) / maxDistance;
    let dy = (touch.clientY - joystick.startY) / maxDistance;
    
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > 1) {
      dx /= distance;
      dy /= distance;
    }

    setJoystick(prev => ({ ...prev, x: dx, y: dy }));
  };

  const handleJoystickEnd = () => {
    setJoystick({ active: false, x: 0, y: 0, startX: 0, startY: 0 });
  };

  const handleJump = () => {
    const event = new CustomEvent('virtualkey', {
      detail: { jump: true }
    });
    window.dispatchEvent(event);
    setShowJump(true);
    setTimeout(() => setShowJump(false), 100);
  };

  if (!deviceProfile.isTouch || gameState !== 'playing') {
    return null;
  }

  const joystickSize = 120;
  const knobSize = 50;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 200,
    }}>
      <div
        ref={joystickRef}
        style={{
          position: 'absolute',
          bottom: 30,
          left: 30,
          width: joystickSize,
          height: joystickSize,
          borderRadius: '50%',
          background: 'rgba(0, 0, 0, 0.5)',
          border: '2px solid rgba(255, 255, 255, 0.3)',
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onTouchStart={handleJoystickStart}
        onTouchMove={handleJoystickMove}
        onTouchEnd={handleJoystickEnd}
        onMouseDown={handleJoystickStart}
        onMouseMove={handleJoystickMove}
        onMouseUp={handleJoystickEnd}
        onMouseLeave={handleJoystickEnd}
      >
        <div style={{
          width: knobSize,
          height: knobSize,
          borderRadius: '50%',
          background: joystick.active ? '#00ffff' : '#ffffff',
          transform: `translate(${joystick.x * 35}px, ${joystick.y * 35}px)`,
          transition: joystick.active ? 'none' : 'transform 0.1s ease',
          boxShadow: '0 0 10px rgba(0, 255, 255, 0.5)',
        }} />
      </div>

      <button
        onTouchStart={handleJump}
        onClick={handleJump}
        style={{
          position: 'absolute',
          bottom: 50,
          right: 30,
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: showJump ? 'rgba(0, 255, 136, 0.8)' : 'rgba(0, 136, 255, 0.6)',
          border: '3px solid rgba(255, 255, 255, 0.5)',
          color: 'white',
          fontSize: '16px',
          fontWeight: 'bold',
          pointerEvents: 'auto',
          boxShadow: '0 0 20px rgba(0, 136, 255, 0.5)',
          transition: 'background 0.1s ease',
        }}
      >
        JUMP
      </button>

      <div style={{
        position: 'absolute',
        bottom: 150,
        right: 40,
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: '12px',
        textAlign: 'right',
      }}>
        Drag to rotate camera
      </div>
    </div>
  );
}
