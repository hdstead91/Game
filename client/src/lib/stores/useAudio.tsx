import { create } from "zustand";

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSounds: HTMLAudioElement[];
  successSound: HTMLAudioElement | null;
  isMuted: boolean;
  
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setHitSounds: (sounds: HTMLAudioElement[]) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  
  toggleMute: () => void;
  playHit: () => void;
  playSuccess: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSounds: [],
  successSound: null,
  isMuted: false,
  
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setHitSounds: (sounds) => set({ hitSounds: sounds }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  
  toggleMute: () => {
    const { isMuted } = get();
    set({ isMuted: !isMuted });
  },
  
  playHit: () => {
    const { hitSounds, isMuted } = get();
    if (isMuted || hitSounds.length === 0) return;
    
    const randomIndex = Math.floor(Math.random() * hitSounds.length);
    const selectedSound = hitSounds[randomIndex];
    
    const soundClone = selectedSound.cloneNode() as HTMLAudioElement;
    soundClone.volume = 0.4;
    soundClone.playbackRate = 0.9 + Math.random() * 0.2;
    soundClone.play().catch(() => {});
  },
  
  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (isMuted || !successSound) return;
    
    successSound.currentTime = 0;
    successSound.play().catch(() => {});
  }
}));
