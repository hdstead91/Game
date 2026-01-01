import { create } from "zustand";

interface AudioState {
  audioUnlocked: boolean;
  isMuted: boolean;
  
  unlockAudio: () => void;
  toggleMute: () => void;
  playHit: () => void;
  playMiss: () => void;
  playSuccess: () => void;
  playClick: () => void;
}

let hitAudioPool: HTMLAudioElement[] = [];
let missAudioPool: HTMLAudioElement[] = [];
let successAudio: HTMLAudioElement | null = null;

export const useAudio = create<AudioState>((set, get) => ({
  audioUnlocked: false,
  isMuted: false,
  
  unlockAudio: () => {
    if (get().audioUnlocked) return;
    
    hitAudioPool = [];
    missAudioPool = [];
    
    const unlockPromises: Promise<void>[] = [];
    
    for (let i = 0; i < 5; i++) {
      const hitSound = new Audio("/sounds/hit.mp3");
      hitSound.preload = "auto";
      hitSound.volume = 0.01;
      const p = hitSound.play().then(() => {
        hitSound.pause();
        hitSound.currentTime = 0;
        hitSound.volume = 0.5;
        hitAudioPool.push(hitSound);
      }).catch(() => {
        hitSound.volume = 0.5;
        hitSound.currentTime = 0;
        hitAudioPool.push(hitSound);
      });
      unlockPromises.push(p);
    }
    
    for (let i = 0; i < 3; i++) {
      const missSound = new Audio("/sounds/hit.mp3");
      missSound.preload = "auto";
      missSound.volume = 0.01;
      const p = missSound.play().then(() => {
        missSound.pause();
        missSound.currentTime = 0;
        missSound.volume = 0.3;
        missAudioPool.push(missSound);
      }).catch(() => {
        missSound.volume = 0.3;
        missSound.currentTime = 0;
        missAudioPool.push(missSound);
      });
      unlockPromises.push(p);
    }
    
    successAudio = new Audio("/sounds/success.mp3");
    successAudio.preload = "auto";
    successAudio.volume = 0.01;
    const successP = successAudio.play().then(() => {
      if (successAudio) {
        successAudio.pause();
        successAudio.currentTime = 0;
        successAudio.volume = 0.4;
      }
    }).catch(() => {
      if (successAudio) {
        successAudio.volume = 0.4;
        successAudio.currentTime = 0;
      }
    });
    unlockPromises.push(successP);
    
    Promise.all(unlockPromises).finally(() => {
      set({ audioUnlocked: true });
    });
  },
  
  toggleMute: () => {
    const { isMuted } = get();
    set({ isMuted: !isMuted });
  },
  
  playHit: () => {
    const { isMuted, audioUnlocked } = get();
    if (isMuted || !audioUnlocked) return;
    
    const available = hitAudioPool.find(a => a.paused || a.ended);
    if (available) {
      available.currentTime = 0;
      available.volume = 0.5;
      available.playbackRate = 0.9 + Math.random() * 0.2;
      available.play().catch(() => {});
    } else {
      const newSound = new Audio("/sounds/hit.mp3");
      newSound.volume = 0.5;
      newSound.playbackRate = 0.9 + Math.random() * 0.2;
      newSound.play().catch(() => {});
    }
  },
  
  playMiss: () => {
    const { isMuted, audioUnlocked } = get();
    if (isMuted || !audioUnlocked) return;
    
    const available = missAudioPool.find(a => a.paused || a.ended);
    if (available) {
      available.currentTime = 0;
      available.volume = 0.3;
      available.playbackRate = 0.5;
      available.play().catch(() => {});
    } else {
      const newSound = new Audio("/sounds/hit.mp3");
      newSound.volume = 0.3;
      newSound.playbackRate = 0.5;
      newSound.play().catch(() => {});
    }
  },
  
  playSuccess: () => {
    const { isMuted, audioUnlocked } = get();
    if (isMuted || !audioUnlocked) return;
    
    if (successAudio) {
      successAudio.currentTime = 0;
      successAudio.volume = 0.4;
      successAudio.play().catch(() => {});
    }
  },
  
  playClick: () => {
    const { isMuted } = get();
    if (isMuted) return;
    
    const clickSound = new Audio("/sounds/hit.mp3");
    clickSound.volume = 0.15;
    clickSound.playbackRate = 1.5;
    clickSound.play().catch(() => {});
  }
}));
