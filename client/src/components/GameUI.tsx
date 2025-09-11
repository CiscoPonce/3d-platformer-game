import { useGame } from '../lib/stores/useGame';
import { useState, useEffect } from 'react';

export default function GameUI() {
  const { gameState, score, collectiblesCollected, start, restart } = useGame();
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    // Detect if user is on mobile device
    const checkMobile = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const mobileKeywords = ['mobile', 'iphone', 'ipad', 'android', 'blackberry', 'nokia', 'opera mini', 'windows mobile', 'windows phone', 'iemobile'];
      const isMobileDevice = mobileKeywords.some(keyword => userAgent.includes(keyword)) || window.innerWidth <= 768;
      setIsMobile(isMobileDevice);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 100,
    }}>
      {/* Score Display */}
      {gameState === 'playing' && (
        <div style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold',
          background: 'rgba(0, 0, 0, 0.7)',
          padding: '10px 20px',
          borderRadius: '8px',
          fontFamily: 'Inter, sans-serif'
        }}>
          Score: {score}
        </div>
      )}
      {gameState === 'playing' && (
        <div style={{
          position: 'absolute',
          top: '60px',
          right: '20px',
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold',
          background: 'rgba(0, 0, 0, 0.7)',
          padding: '10px 20px',
          borderRadius: '8px',
          fontFamily: 'Inter, sans-serif'
        }}>
          Collected: {collectiblesCollected}
        </div>
      )}
      
      {/* Start Screen */}
      {gameState === 'ready' && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          color: 'white',
          fontFamily: 'Inter, sans-serif',
          pointerEvents: 'auto'
        }}>
          <h1 style={{
            fontSize: '48px',
            marginBottom: '20px',
            background: 'rgba(0, 0, 0, 0.8)',
            padding: '20px',
            borderRadius: '12px'
          }}>
            Arch Underrails
          </h1>
          <p style={{
            fontSize: '18px',
            marginBottom: '30px',
            background: 'rgba(0, 0, 0, 0.7)',
            padding: '15px',
            borderRadius: '8px'
          }}>
            {isMobile 
              ? 'Swipe up to jump over holes, swipe down to crawl under tunnels!' 
              : 'Use W/Up/Space to jump over holes, S/Down to crawl under tunnels!'
            }<br />
            Red obstacles = holes (jump!), Purple obstacles = tunnels (crawl!)
          </p>
          <button
            onClick={start}
            style={{
              fontSize: '24px',
              padding: '15px 30px',
              backgroundColor: '#3742fa',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Start Game
          </button>
        </div>
      )}
      
      {/* Game Over Screen */}
      {gameState === 'gameOver' && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          color: 'white',
          fontFamily: 'Inter, sans-serif',
          pointerEvents: 'auto'
        }}>
          <h1 style={{
            fontSize: '48px',
            marginBottom: '20px',
            color: '#ff4757',
            background: 'rgba(0, 0, 0, 0.8)',
            padding: '20px',
            borderRadius: '12px'
          }}>
            Game Over!
          </h1>
          <p style={{
            fontSize: '24px',
            marginBottom: '30px',
            background: 'rgba(0, 0, 0, 0.7)',
            padding: '15px',
            borderRadius: '8px'
          }}>
            Final Score: {score}<br />
            Collected: {collectiblesCollected}
          </p>
          <button
            onClick={restart}
            style={{
              fontSize: '24px',
              padding: '15px 30px',
              backgroundColor: '#3742fa',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Play Again
          </button>
        </div>
      )}
      
      {/* Controls Hint - Always visible during gameplay */}
      {gameState === 'playing' && (
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'white',
          fontSize: '16px',
          background: 'rgba(0, 0, 0, 0.6)',
          padding: '10px 15px',
          borderRadius: '8px',
          fontFamily: 'Inter, sans-serif'
        }}>
          {isMobile ? 'Swipe up to jump, down to crawl' : 'W/↑/Space to jump, S/↓ to crawl'}
        </div>
      )}
    </div>
  );
}