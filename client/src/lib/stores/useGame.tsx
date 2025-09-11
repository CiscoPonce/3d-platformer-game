import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "ready" | "playing" | "ended";
export type PlayerState = "running" | "jumping" | "crawling" | "falling";
export type ObstacleType = "hole" | "tunnel";

interface Obstacle {
  id: string;
  type: ObstacleType;
  xPosition: number;
  yPosition: number;
}

interface GameState {
  phase: GamePhase;
  gameState: 'ready' | 'playing' | 'gameOver';
  score: number;
  collectiblesCollected: number; // Add collectibles counter
  playerState: PlayerState;
  playerPosition: { x: number; y: number; z: number };
  playerVelocity: { x: number; y: number; z: number };
  obstacles: Obstacle[];
  platforms: any[]; // Add platforms to the game state
  collectibles: any[]; // Add collectibles to the game state
  gameSpeed: number;
  
  // Actions
  start: () => void;
  restart: () => void;
  end: () => void;
  setGameState: (state: 'ready' | 'playing' | 'gameOver') => void;
  incrementScore: () => void;
  incrementCollectibles: () => void; // Action to increment collectibles counter
  resetGame: () => void;
  setPlayerState: (state: PlayerState) => void;
  setPlayerPosition: (position: { x: number; y: number; z: number }) => void;
  setPlayerVelocity: (velocity: { x: number; y: number; z: number }) => void;
  jump: () => void;
  crawl: () => void;
  stopCrawl: () => void;
  addObstacle: (obstacle: Obstacle) => void;
  removeObstacle: (id: string) => void;
  clearObstacles: () => void;
  gameOver: () => void;
  increaseSpeed: () => void;
  addPlatform: (platform: any) => void; // Action to add a platform
  removePlatform: (id: string) => void; // Action to remove a platform
  clearPlatforms: () => void; // Action to clear all platforms
  addCollectible: (collectible: any) => void; // Action to add a collectible
  removeCollectible: (id: string) => void; // Action to remove a collectible
  clearCollectibles: () => void; // Action to clear all collectibles
}

export const useGame = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "ready",
    gameState: 'ready',
    score: 0,
    collectiblesCollected: 0,
    playerState: "running",
    playerPosition: { x: -12, y: -1.2, z: 0 }, // Start further left for forward movement, adjusted for new ground
    playerVelocity: { x: 0, y: 0, z: 0 },
    obstacles: [],
    platforms: [], // Initialize platforms as an empty array
    collectibles: [], // Initialize collectibles as an empty array
    gameSpeed: 1,
    
    start: () => {
      set((state) => {
        // Only transition from ready to playing
        if (state.phase === "ready") {
          return { phase: "playing", gameState: 'playing' };
        }
        return {};
      });
    },
    
    restart: () => {
      set(() => ({ 
        phase: "ready",
        gameState: 'ready',
        score: 0,
        collectiblesCollected: 0,
        playerState: "running",
        playerPosition: { x: -12, y: -1.2, z: 0 },
        playerVelocity: { x: 0, y: 0, z: 0 },
        obstacles: [],
        platforms: [], // Clear platforms on restart
        collectibles: [], // Clear collectibles on restart
        gameSpeed: 1
      }));
    },
    
    end: () => {
      set((state) => {
        // Only transition from playing to ended
        if (state.phase === "playing") {
          return { phase: "ended", gameState: 'gameOver' };
        }
        return {};
      });
    },
    
    setGameState: (gameState) => set({ gameState }),
    
    incrementScore: () => set((state) => ({ 
      score: state.score + 1 
    })),

    incrementCollectibles: () => set((state) => ({ 
      collectiblesCollected: state.collectiblesCollected + 1 
    })),
    
    resetGame: () => set({ 
      phase: 'ready', 
      gameState: 'ready', 
      score: 0, 
      playerState: "running",
      playerPosition: { x: -8, y: 0.6, z: 0 },
      playerVelocity: { x: 0, y: 0, z: 0 },
      obstacles: [],
      gameSpeed: 1
    }),
    
    setPlayerState: (playerState) => set({ playerState }),
    setPlayerPosition: (playerPosition) => set({ playerPosition }),
    setPlayerVelocity: (playerVelocity) => set({ playerVelocity }),
    
    jump: () => {
      set((state) => {
        if (state.playerState === "running" && state.gameState === "playing") {
          return {
            playerState: "jumping",
            playerVelocity: { ...state.playerVelocity, y: 8 } // Jump velocity
          };
        }
        return {};
      });
    },
    
    crawl: () => {
      set((state) => {
        if (state.playerState === "running" && state.gameState === "playing") {
          return { playerState: "crawling" };
        }
        return {};
      });
    },
    
    stopCrawl: () => {
      set((state) => {
        if (state.playerState === "crawling") {
          return { playerState: "running" };
        }
        return {};
      });
    },
    
    addObstacle: (obstacle) => set((state) => ({ 
      obstacles: [...state.obstacles, obstacle] 
    })),
    
    removeObstacle: (id) => set((state) => ({ 
      obstacles: state.obstacles.filter(obs => obs.id !== id) 
    })),
    
    clearObstacles: () => set({ obstacles: [] }),
    
    gameOver: () => set({ 
      gameState: 'gameOver', 
      phase: 'ended' 
    }),
    
    increaseSpeed: () => set((state) => ({ 
      gameSpeed: Math.min(state.gameSpeed + 0.1, 3) 
    })),
    
    // Platform actions
    addPlatform: (platform) => set((state) => ({ 
      platforms: [...state.platforms, platform] 
    })),
    
    removePlatform: (id) => set((state) => ({ 
      platforms: state.platforms.filter(p => p.id !== id) 
    })),
    
    clearPlatforms: () => set({ platforms: [] }),

    // Collectible actions
    addCollectible: (collectible) => set((state) => ({ 
      collectibles: [...state.collectibles, collectible] 
    })),

    removeCollectible: (id) => set((state) => ({ 
      collectibles: state.collectibles.filter(c => c.id !== id) 
    })),

    clearCollectibles: () => set({ collectibles: [] }),
  }))
);
