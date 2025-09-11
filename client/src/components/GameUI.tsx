import { useGame } from '../lib/stores/useGame';
import { useDeviceProfile } from '../hooks/use-device-profile';

export default function GameUI() {
  const { gameState, score, collectiblesCollected, start, restart } = useGame();
  const deviceProfile = useDeviceProfile();
  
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
          pointerEvents: 'auto',
          maxWidth: '90vw',
          maxHeight: '90vh',
          overflow: 'auto',
          padding: '10px'
        }}>
          <h1 style={{
            fontSize: deviceProfile.deviceType === 'phone' ? '36px' : '48px',
            marginBottom: '20px',
            background: 'rgba(0, 0, 0, 0.8)',
            padding: '20px',
            borderRadius: '12px',
            lineHeight: '1.2'
          }}>
            🚇 Arch Underrails
          </h1>
          <p style={{
            fontSize: deviceProfile.deviceType === 'phone' ? '16px' : '18px',
            marginBottom: '20px',
            background: 'rgba(0, 0, 0, 0.7)',
            padding: '15px',
            borderRadius: '8px',
            lineHeight: '1.4'
          }}>
            <strong>3D Endless Runner Game</strong><br />
            Navigate through the underground tunnels and avoid obstacles!
          </p>
          <div style={{
            fontSize: deviceProfile.deviceType === 'phone' ? '14px' : '16px',
            marginBottom: '25px',
            background: 'rgba(0, 0, 0, 0.7)',
            padding: '15px',
            borderRadius: '8px',
            textAlign: 'left',
            maxWidth: '400px',
            margin: '0 auto 25px'
          }}>
            <strong>🎮 Controls:</strong><br />
            {deviceProfile.isTouch ? (
              <>
                • <strong>Swipe UP</strong> or <strong>Jump Button</strong> - Jump over red holes<br />
                • <strong>Swipe DOWN</strong> or <strong>Crawl Button</strong> - Crawl under purple tunnels<br />
                • <strong>Settings ⚙️</strong> - Toggle haptic feedback and control modes
              </>
            ) : (
              <>
                • <strong>W / Up Arrow / Space</strong> - Jump over red holes<br />
                • <strong>S / Down Arrow</strong> - Crawl under purple tunnels
              </>
            )}<br /><br />
            <strong>🎯 Goal:</strong> Survive as long as possible and collect items!
          </div>
          <button
            onClick={start}
            style={{
              fontSize: deviceProfile.deviceType === 'phone' ? '20px' : '24px',
              padding: deviceProfile.deviceType === 'phone' ? '12px 24px' : '15px 30px',
              backgroundColor: '#3742fa',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 'bold',
              boxShadow: '0 4px 12px rgba(55, 66, 250, 0.3)',
              transition: 'all 0.2s ease',
              minHeight: '50px',
              minWidth: '140px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#2f36e8';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#3742fa';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            🚀 Start Game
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
          {deviceProfile.isTouch ? 'Swipe up to jump, down to crawl' : 'W/↑/Space to jump, S/↓ to crawl'}
        </div>
      )}
    </div>
  );
}