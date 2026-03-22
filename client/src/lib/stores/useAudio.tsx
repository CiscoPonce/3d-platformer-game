import { create } from 'zustand';
import { Howl } from 'howler';

interface AudioState {
  sounds: { [key: string]: Howl };
  muted: boolean;
  initialized: boolean;
  bgmPlaying: boolean;
  init: () => void;
  play: (soundName: string, volume?: number) => void;
  playBGM: () => void;
  stopBGM: () => void;
  toggleMute: () => void;
  cleanup: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  sounds: {},
  muted: false,
  initialized: false,
  bgmPlaying: false,
  
  init: () => {
    const state = get();
    if (state.initialized) return;
    
    try {
      const sounds = {
        jump: new Howl({ 
          src: ['/sounds/success.mp3'], 
          volume: 0.3,
          preload: true 
        }),
        collect: new Howl({ 
          src: ['/sounds/success.mp3'], 
          volume: 0.4,
          preload: true 
        }),
        hit: new Howl({ 
          src: ['/sounds/hit.mp3'], 
          volume: 0.3,
          preload: true 
        }),
        bgm: new Howl({ 
          src: ['/sounds/background.mp3'], 
          volume: 0.2, 
          loop: true,
          preload: true 
        }),
      };
      
      set({ sounds, initialized: true });
      console.log('🔊 Audio system initialized');
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  },
  
  play: (soundName, volume) => {
    const { sounds, muted, initialized } = get();
    if (!initialized || muted || !sounds[soundName]) return;
    
    try {
      const sound = sounds[soundName];
      if (volume !== undefined) {
        sound.volume(volume);
      }
      sound.play();
    } catch (error) {
      console.error(`Failed to play sound ${soundName}:`, error);
    }
  },
  
  playBGM: () => {
    const { sounds, muted, initialized, bgmPlaying } = get();
    if (!initialized || muted || bgmPlaying || !sounds.bgm) return;
    
    try {
      sounds.bgm.play();
      set({ bgmPlaying: true });
    } catch (error) {
      console.error('Failed to play BGM:', error);
    }
  },
  
  stopBGM: () => {
    const { sounds, initialized } = get();
    if (!initialized || !sounds.bgm) return;
    
    try {
      sounds.bgm.stop();
      set({ bgmPlaying: false });
    } catch (error) {
      console.error('Failed to stop BGM:', error);
    }
  },
  
  toggleMute: () => {
    const { muted, sounds, bgmPlaying } = get();
    const newMuted = !muted;
    
    set({ muted: newMuted });
    
    // Mute/unmute all sounds
    Object.values(sounds).forEach(sound => {
      sound.mute(newMuted);
    });
    
    // Handle BGM
    if (newMuted && bgmPlaying) {
      sounds.bgm?.pause();
    } else if (!newMuted && bgmPlaying) {
      sounds.bgm?.play();
    }
  },
  
  cleanup: () => {
    const { sounds } = get();
    Object.values(sounds).forEach(sound => {
      sound.unload();
    });
    set({ sounds: {}, initialized: false, bgmPlaying: false });
  },
}));
