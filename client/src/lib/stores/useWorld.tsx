import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export type GamePhase = 'prelude' | 'climbing' | 'summit';

interface WorldState {
  currentPhase: GamePhase;
  climbingHeight: number;
  mountainBaseReached: boolean;
  summitReached: boolean;
  preludeCollectibles: number;
  transitioningPhase: boolean;
  
  startClimbing: () => void;
  reachSummit: () => void;
  resetWorld: () => void;
  updateHeight: (height: number) => void;
  setTransitioning: (transitioning: boolean) => void;
}

export const useWorld = create<WorldState>()(
  subscribeWithSelector((set) => ({
    currentPhase: 'prelude',
    climbingHeight: 0,
    mountainBaseReached: false,
    summitReached: false,
    preludeCollectibles: 0,
    transitioningPhase: false,
    
    startClimbing: () => {
      console.log('🏔️ Starting mountain climb!');
      set({ 
        currentPhase: 'climbing',
        mountainBaseReached: true,
        transitioningPhase: true
      });
      // Reset transitioning after animation
      setTimeout(() => {
        set({ transitioningPhase: false });
      }, 2500);
    },
    
    reachSummit: () => {
      console.log('🎉 Summit reached!');
      set({ 
        currentPhase: 'summit',
        summitReached: true 
      });
    },
    
    resetWorld: () => set({
      currentPhase: 'prelude',
      climbingHeight: 0,
      mountainBaseReached: false,
      summitReached: false,
      preludeCollectibles: 0,
      transitioningPhase: false,
    }),
    
    updateHeight: (height) => set({ climbingHeight: height }),
    
    setTransitioning: (transitioning) => set({ transitioningPhase: transitioning }),
  }))
);
