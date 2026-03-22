import { useGame } from '../lib/stores/useGame';
import { useWorld } from '../lib/stores/useWorld';
import { useAudio } from '../lib/stores/useAudio';
import { useDeviceProfile } from '../hooks/use-device-profile';

export default function GameUI() {
  const { 
    gameState, 
    score, 
    highScore, 
    collectiblesCollected, 
    health,
    combo,
    start, 
    restart,
    pause,
    resume,
    isPaused
  } = useGame();
  
  const { currentPhase, climbingHeight } = useWorld();
  const { muted, toggleMute, initialized: audioInitialized } = useAudio();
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
      {/* HUD - Always visible during gameplay */}
      {gameState === 'playing' && (
        <>
          {/* Score */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            color: 'white',
            fontSize: '24px',
            fontWeight: 'bold',
            background: 'rgba(0, 0, 0, 0.7)',
            padding: '12px 20px',
            borderRadius: '8px',
            fontFamily: 'Inter, sans-serif',
          }}>
            <div style={{ color: '#00ffff', marginBottom: '5px' }}>Score: {score}</div>
            <div style={{ fontSize: '16px', color: '#ffdd59' }}>★ {collectiblesCollected}</div>
            {combo > 1 && (
              <div style={{ fontSize: '14px', color: '#ff0080', marginTop: '5px' }}>
                x{combo} COMBO
              </div>
            )}
          </div>

          {/* Health Bar */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '200px',
          }}>
            <div style={{
              background: 'rgba(0, 0, 0, 0.7)',
              borderRadius: '8px',
              padding: '8px',
            }}>
              <div style={{
                width: '100%',
                height: '12px',
                background: '#333',
                borderRadius: '6px',
                overflow: 'hidden',
              }}>
                <div style={{
                  width: `${health}%`,
                  height: '100%',
                  background: health > 60 ? '#00ff88' : health > 30 ? '#ffaa00' : '#ff4444',
                  transition: 'width 0.3s ease',
                }} />
              </div>
              <div style={{ 
                textAlign: 'center', 
                color: 'white', 
                fontSize: '12px',
                marginTop: '4px',
              }}>
                HP: {health}%
              </div>
            </div>
          </div>

          {/* Pause Button */}
          <button
            onClick={pause}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              padding: '10px 20px',
              background: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              pointerEvents: 'auto',
            }}
          >
            ⏸ Pause
          </button>
          
          {/* Mute Button */}
          {audioInitialized && (
            <button
              onClick={toggleMute}
              style={{
                position: 'absolute',
                top: '70px',
                right: '20px',
                padding: '10px 20px',
                background: 'rgba(0, 0, 0, 0.7)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                pointerEvents: 'auto',
              }}
            >
              {muted ? '🔇' : '🔊'}
            </button>
          )}
          
          {/* Phase Indicator */}
          <div style={{
            position: 'absolute',
            top: '120px',
            right: '20px',
            color: 'white',
            fontSize: '16px',
            background: 'rgba(0, 0, 0, 0.7)',
            padding: '8px 15px',
            borderRadius: '8px',
            fontFamily: 'Inter, sans-serif',
          }}>
            {currentPhase === 'prelude' && '🏙️ Exploration'}
            {currentPhase === 'climbing' && `🏔️ ${Math.floor(climbingHeight)}m`}
            {currentPhase === 'summit' && '🎉 Summit!'}
          </div>
          
          {/* Climbing Progress Bar */}
          {currentPhase === 'climbing' && (
            <div style={{
              position: 'absolute',
              right: '20px',
              top: '160px',
              width: '30px',
              height: '200px',
              background: 'rgba(0, 0, 0, 0.7)',
              borderRadius: '15px',
              padding: '5px',
            }}>
              <div style={{
                width: '100%',
                height: '100%',
                background: '#333',
                borderRadius: '10px',
                position: 'relative',
                overflow: 'hidden',
              }}>
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  width: '100%',
                  height: `${Math.min((climbingHeight / 205) * 100, 100)}%`,
                  background: 'linear-gradient(to top, #00ffff, #ffdd59)',
                  transition: 'height 0.3s ease',
                }} />
              </div>
            </div>
          )}

          {/* Controls hint */}
          <div style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            color: 'rgba(255, 255, 255, 0.6)',
            fontSize: '14px',
            background: 'rgba(0, 0, 0, 0.5)',
            padding: '10px 20px',
            borderRadius: '20px',
            fontFamily: 'Inter, sans-serif',
          }}>
            {currentPhase === 'prelude' 
              ? 'Find the glowing portal • WASD: Move • Space: Jump'
              : 'Jump between platforms • WASD: Move • Space: Jump'
            }
          </div>
        </>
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
        }}>
          <h1 style={{
            fontSize: deviceProfile.deviceType === 'phone' ? '36px' : '56px',
            marginBottom: '10px',
            background: 'linear-gradient(135deg, #00ffff, #0080ff, #ff0080)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            3D Platformer
          </h1>
          <p style={{ color: '#888', marginBottom: '30px', fontSize: '18px' }}>
            Explore • Collect • Survive
          </p>
          
          {highScore > 0 && (
            <p style={{ color: '#ffdd59', marginBottom: '20px', fontSize: '16px' }}>
              🏆 High Score: {highScore}
            </p>
          )}

          <div style={{
            background: 'rgba(0, 0, 0, 0.6)',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '30px',
            textAlign: 'left',
            maxWidth: '350px',
          }}>
            <strong style={{ color: '#00ffff' }}>Controls:</strong><br />
            <span style={{ color: '#aaa' }}>
              WASD / Arrows - Move<br />
              Space - Jump<br />
              Mouse - Look around<br />
              Scroll - Zoom
            </span>
          </div>

          <button
            onClick={start}
            style={{
              fontSize: '24px',
              padding: '15px 40px',
              background: 'linear-gradient(135deg, #3742fa, #0080ff)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: 'bold',
              boxShadow: '0 4px 20px rgba(0, 128, 255, 0.4)',
              transition: 'transform 0.2s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            🎮 Start Game
          </button>
        </div>
      )}

      {/* Pause Menu */}
      {isPaused && gameState === 'playing' && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          pointerEvents: 'auto',
        }}>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ color: 'white', fontSize: '36px', marginBottom: '30px' }}>Paused</h2>
            <button
              onClick={resume}
              style={{
                fontSize: '20px',
                padding: '12px 30px',
                background: '#3742fa',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                marginRight: '10px',
              }}
            >
              ▶ Resume
            </button>
          </div>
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
          pointerEvents: 'auto',
        }}>
          <h1 style={{ fontSize: '48px', color: '#ff4757', marginBottom: '20px' }}>
            Game Over!
          </h1>
          <div style={{
            background: 'rgba(0, 0, 0, 0.8)',
            padding: '25px',
            borderRadius: '12px',
            marginBottom: '30px',
          }}>
            <p style={{ fontSize: '32px', color: '#00ffff', marginBottom: '10px' }}>
              Score: {score}
            </p>
            {score >= highScore && score > 0 && (
              <p style={{ color: '#ffdd59', marginBottom: '10px' }}>🎉 New High Score!</p>
            )}
            <p style={{ fontSize: '18px', color: '#888' }}>
              Collected: {collectiblesCollected} items
            </p>
          </div>
          <button
            onClick={restart}
            style={{
              fontSize: '24px',
              padding: '15px 40px',
              background: 'linear-gradient(135deg, #3742fa, #0080ff)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            🔄 Play Again
          </button>
        </div>
      )}
    </div>
  );
}
