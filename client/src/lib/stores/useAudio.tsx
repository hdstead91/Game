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

const audioPool: HTMLAudioElement[] = [];

function getPooledAudio(src: string): HTMLAudioElement {
  let audio = audioPool.find(a => a.paused && a.src.includes(src.split('/').pop() || ''));
  if (!audio) {
    audio = new Audio(src);
    audioPool.push(audio);
  }
  audio.currentTime = 0;
  return audio;
}

export const useAudio = create<AudioState>((set, get) => ({
  audioUnlocked: false,
  isMuted: false,
  
  unlockAudio: () => {
    if (get().audioUnlocked) return;
    
    set({ audioUnlocked: true });
    
    for (let i = 0; i < 4; i++) {
      const hitAudio = new Audio("/sounds/hit.mp3");
      hitAudio.volume = 0.01;
      hitAudio.play().then(() => hitAudio.pause()).catch(() => {});
      audioPool.push(hitAudio);
    }
    
    const successAudio = new Audio("/sounds/success.mp3");
    successAudio.volume = 0.01;
    successAudio.play().then(() => successAudio.pause()).catch(() => {});
    audioPool.push(successAudio);
  },
  
  toggleMute: () => {
    const { isMuted } = get();
    set({ isMuted: !isMuted });
  },
  
  playHit: () => {
    const { isMuted, audioUnlocked } = get();
    if (isMuted || !audioUnlocked) return;
    
    const sound = getPooledAudio("/sounds/hit.mp3");
    sound.volume = 0.5;
    sound.playbackRate = 0.9 + Math.random() * 0.2;
    sound.play().catch(() => {});
  },
  
  playMiss: () => {
    const { isMuted, audioUnlocked } = get();
    if (isMuted || !audioUnlocked) return;
    
    const sound = getPooledAudio("/sounds/hit.mp3");
    sound.volume = 0.3;
    sound.playbackRate = 0.5;
    sound.play().catch(() => {});
  },
  
  playSuccess: () => {
    const { isMuted, audioUnlocked } = get();
    if (isMuted || !audioUnlocked) return;
    
    const sound = getPooledAudio("/sounds/success.mp3");
    sound.volume = 0.3;
    sound.playbackRate = 1.0;
    sound.play().catch(() => {});
  },
  
  playClick: () => {
    const { isMuted } = get();
    if (isMuted) return;
    
    const sound = new Audio("/sounds/hit.mp3");
    sound.volume = 0.15;
    sound.playbackRate = 1.4;
    sound.play().catch(() => {});
  }
}));
