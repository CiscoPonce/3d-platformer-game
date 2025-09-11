import { useEffect, useRef } from 'react';
import { useGame } from '../lib/stores/useGame';

export default function TouchControls() {
  const { gameState, playerState, jump, crawl, stopCrawl } = useGame();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchElementRef = useRef<HTMLDivElement>(null);
  const crawlTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const MIN_SWIPE_DISTANCE = 50; // Minimum distance for a swipe
  const MAX_HORIZONTAL_DISTANCE = 100; // Max horizontal movement to still count as vertical swipe
  
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (gameState !== 'playing') return;
      
      const touch = e.touches[0];
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY
      };
    };
    
    const handleTouchEnd = (e: TouchEvent) => {
      if (gameState !== 'playing' || !touchStartRef.current) return;
      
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
      if (deltaY < 0 && playerState === 'running') {
        // Swipe up - jump
        jump();
        console.log('Swiped up, jumping');
      } else if (deltaY > 0 && playerState === 'running') {
        // Swipe down - start crawling
        crawl();
        console.log('Swiped down, crawling');
        
        // Auto-stop crawling after 1 second if not manually stopped
        if (crawlTimeoutRef.current) {
          clearTimeout(crawlTimeoutRef.current);
        }
        crawlTimeoutRef.current = setTimeout(() => {
          stopCrawl();
        }, 1000);
      }
      
      touchStartRef.current = null;
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      // Prevent scrolling during gameplay
      if (gameState === 'playing') {
        e.preventDefault();
      }
    };
    
    // Add event listeners to the touch area
    const element = touchElementRef.current;
    if (element) {
      element.addEventListener('touchstart', handleTouchStart, { passive: false });
      element.addEventListener('touchend', handleTouchEnd, { passive: false });
      element.addEventListener('touchmove', handleTouchMove, { passive: false });
    }
    
    return () => {
      if (element) {
        element.removeEventListener('touchstart', handleTouchStart);
        element.removeEventListener('touchend', handleTouchEnd);
        element.removeEventListener('touchmove', handleTouchMove);
      }
    };
  }, [gameState, playerState, jump, crawl, stopCrawl]);
  
  return (
    <div
      ref={touchElementRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: gameState === 'playing' ? 'auto' : 'none',
        zIndex: 50,
        touchAction: 'none', // Prevent default touch behaviors
      }}
    />
  );
}