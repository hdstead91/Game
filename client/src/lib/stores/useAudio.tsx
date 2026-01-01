import { create } from "zustand";

interface AudioState {
  isMuted: boolean;
  
  toggleMute: () => void;
  playHit: () => void;
  playMiss: () => void;
  playSuccess: () => void;
  playClick: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  isMuted: false,
  
  toggleMute: () => {
    const { isMuted } = get();
    set({ isMuted: !isMuted });
  },
  
  playHit: () => {
    const { isMuted } = get();
    if (isMuted) return;
    
    try {
      const sound = new Audio("/sounds/hit.mp3");
      sound.volume = 0.6;
      sound.playbackRate = 0.9 + Math.random() * 0.2;
      sound.play().catch(() => {});
    } catch (e) {}
  },
  
  playMiss: () => {
    const { isMuted } = get();
    if (isMuted) return;
    
    try {
      const sound = new Audio("/sounds/hit.mp3");
      sound.volume = 0.35;
      sound.playbackRate = 0.5;
      sound.play().catch(() => {});
    } catch (e) {}
  },
  
  playSuccess: () => {
    const { isMuted } = get();
    if (isMuted) return;
    
    try {
      const sound = new Audio("/sounds/success.mp3");
      sound.volume = 0.5;
      sound.play().catch(() => {});
    } catch (e) {}
  },
  
  playClick: () => {
    const { isMuted } = get();
    if (isMuted) return;
    
    try {
      const sound = new Audio("/sounds/hit.mp3");
      sound.volume = 0.2;
      sound.playbackRate = 1.5;
      sound.play().catch(() => {});
    } catch (e) {}
  }
}));
