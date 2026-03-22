import { useEffect, useState } from 'react';
import { useWorld } from '../lib/stores/useWorld';

export function PhaseTransition() {
  const { currentPhase, transitioningPhase } = useWorld();
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (transitioningPhase) {
      if (currentPhase === 'climbing') {
        setMessage('🏔️ THE ASCENT BEGINS');
        setShow(true);
        setTimeout(() => setShow(false), 2500);
      }
    }
  }, [currentPhase, transitioningPhase]);

  useEffect(() => {
    if (currentPhase === 'summit') {
      setMessage('🎉 SUMMIT REACHED!');
      setShow(true);
      setTimeout(() => setShow(false), 3000);
    }
  }, [currentPhase]);

  if (!show) return null;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'rgba(0, 0, 0, 0.95)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      animation: 'fadeInOut 2.5s ease',
      pointerEvents: 'none',
    }}>
      <h1 style={{
        color: 'white',
        fontSize: '56px',
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'Inter, sans-serif',
        textShadow: '0 0 30px rgba(0, 255, 255, 0.8)',
        animation: 'scaleIn 0.5s ease',
        margin: 0,
        padding: '0 20px',
      }}>
        {message}
      </h1>
    </div>
  );
}

export default PhaseTransition;
