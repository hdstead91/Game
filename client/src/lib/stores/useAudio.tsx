import { create } from "zustand";

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSounds: HTMLAudioElement[];
  missSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  clickSound: HTMLAudioElement | null;
  isMuted: boolean;
  
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setHitSounds: (sounds: HTMLAudioElement[]) => void;
  setMissSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  setClickSound: (sound: HTMLAudioElement) => void;
  
  toggleMute: () => void;
  playHit: () => void;
  playMiss: () => void;
  playSuccess: () => void;
  playClick: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSounds: [],
  missSound: null,
  successSound: null,
  clickSound: null,
  isMuted: false,
  
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setHitSounds: (sounds) => set({ hitSounds: sounds }),
  setMissSound: (sound) => set({ missSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  setClickSound: (sound) => set({ clickSound: sound }),
  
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
    soundClone.volume = 0.5;
    soundClone.playbackRate = 0.9 + Math.random() * 0.2;
    soundClone.play().catch(() => {});
  },
  
  playMiss: () => {
    const { missSound, isMuted } = get();
    if (isMuted || !missSound) return;
    
    const soundClone = missSound.cloneNode() as HTMLAudioElement;
    soundClone.volume = 0.3;
    soundClone.playbackRate = 0.95 + Math.random() * 0.1;
    soundClone.play().catch(() => {});
  },
  
  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (isMuted || !successSound) return;
    
    successSound.currentTime = 0;
    successSound.play().catch(() => {});
  },
  
  playClick: () => {
    const { clickSound, isMuted } = get();
    if (isMuted || !clickSound) return;
    
    const soundClone = clickSound.cloneNode() as HTMLAudioElement;
    soundClone.volume = 0.25;
    soundClone.playbackRate = 1.2 + Math.random() * 0.3;
    soundClone.play().catch(() => {});
  }
}));
