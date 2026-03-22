import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "ready" | "playing" | "ended";
export type PlayerState = "idle" | "running" | "jumping" | "falling";

interface GameState {
  phase: GamePhase;
  gameState: 'ready' | 'playing' | 'gameOver';
  score: number;
  highScore: number;
  collectiblesCollected: number;
  health: number;
  maxHealth: number;
  playerState: PlayerState;
  playerPosition: { x: number; y: number; z: number };
  playerVelocity: { x: number; y: number; z: number };
  playerRotation: number;
  gameSpeed: number;
  distance: number;
  combo: number;
  currentBiome: string;
  cameraMode: 'third-person' | 'first-person';
  isPaused: boolean;

  start: () => void;
  restart: () => void;
  end: () => void;
  pause: () => void;
  resume: () => void;
  setGameState: (state: 'ready' | 'playing' | 'gameOver') => void;
  incrementScore: (amount?: number) => void;
  incrementCollectibles: () => void;
  incrementDistance: () => void;
  setPlayerState: (state: PlayerState) => void;
  setPlayerPosition: (position: { x: number; y: number; z: number }) => void;
  setPlayerVelocity: (velocity: { x: number; y: number; z: number }) => void;
  setPlayerRotation: (rotation: number) => void;
  takeDamage: (amount: number) => void;
  heal: (amount: number) => void;
  gameOver: () => void;
  setHighScore: (score: number) => void;
  setCameraMode: (mode: 'third-person' | 'first-person') => void;
  setBiome: (biome: string) => void;
  resetCombo: () => void;
}

export const useGame = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "ready",
    gameState: 'ready',
    score: 0,
    highScore: 0,
    collectiblesCollected: 0,
    health: 100,
    maxHealth: 100,
    playerState: "idle",
    playerPosition: { x: 0, y: 2, z: 110 },
    playerVelocity: { x: 0, y: 0, z: 0 },
    playerRotation: 0,
    gameSpeed: 1,
    distance: 0,
    combo: 0,
    currentBiome: 'cyberpunk',
    cameraMode: 'third-person',
    isPaused: false,

    start: () => {
      set((state) => {
        if (state.phase === "ready") {
          return { 
            phase: "playing", 
            gameState: 'playing',
            playerPosition: { x: 0, y: 2, z: 110 },
            playerVelocity: { x: 0, y: 0, z: 0 },
            health: 100,
            score: 0,
            collectiblesCollected: 0,
            distance: 0,
            combo: 0
          };
        }
        return {};
      });
    },

    restart: () => {
      set({
        phase: "ready",
        gameState: 'ready',
        score: 0,
        collectiblesCollected: 0,
        playerState: "idle",
        playerPosition: { x: 0, y: 2, z: 110 },
        playerVelocity: { x: 0, y: 0, z: 0 },
        health: 100,
        gameSpeed: 1,
        distance: 0,
        combo: 0,
        isPaused: false
      });
    },

    end: () => {
      set((state) => {
        if (state.phase === "playing") {
          return { phase: "ended", gameState: 'gameOver' };
        }
        return {};
      });
    },

    pause: () => set({ isPaused: true }),
    resume: () => set({ isPaused: false }),

    setGameState: (gameState) => set({ gameState }),

    incrementScore: (amount = 1) => set((state) => ({
      score: state.score + amount
    })),

    incrementCollectibles: () => set((state) => ({
      collectiblesCollected: state.collectiblesCollected + 1,
      score: state.score + 10 + state.combo * 5,
      combo: state.combo + 1
    })),

    incrementDistance: () => set((state) => ({
      distance: state.distance + 1
    })),

    setPlayerState: (playerState) => set({ playerState }),
    setPlayerPosition: (playerPosition) => set({ playerPosition }),
    setPlayerVelocity: (playerVelocity) => set({ playerVelocity }),
    setPlayerRotation: (playerRotation) => set({ playerRotation }),

    takeDamage: (amount) => set((state) => {
      const newHealth = Math.max(0, state.health - amount);
      if (newHealth <= 0) {
        return { 
          health: 0, 
          gameState: 'gameOver', 
          phase: 'ended',
          highScore: Math.max(state.highScore, state.score)
        };
      }
      return { health: newHealth };
    }),

    heal: (amount) => set((state) => ({
      health: Math.min(state.maxHealth, state.health + amount)
    })),

    gameOver: () => {
      const state = get();
      set({
        gameState: 'gameOver',
        phase: 'ended',
        highScore: Math.max(state.highScore, state.score)
      });
    },

    setHighScore: (score) => set({ highScore: score }),
    
    setCameraMode: (mode) => set({ cameraMode: mode }),
    
    setBiome: (biome) => set({ currentBiome: biome }),
    
    resetCombo: () => set({ combo: 0 }),
  }))
);
