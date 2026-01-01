import { create } from "zustand";
import { Howl } from "howler";

interface AudioState {
  isMuted: boolean;
  initialized: boolean;
  
  initAudio: () => void;
  toggleMute: () => void;
  playHit: () => void;
  playMiss: () => void;
  playSuccess: () => void;
  playClick: () => void;
}

let hitSound: Howl | null = null;
let missSound: Howl | null = null;
let successSound: Howl | null = null;
let clickSound: Howl | null = null;

export const useAudio = create<AudioState>((set, get) => ({
  isMuted: false,
  initialized: false,
  
  initAudio: () => {
    if (get().initialized) return;
    
    hitSound = new Howl({
      src: ['/sounds/hit.mp3'],
      volume: 0.7,
      rate: 1.0,
      preload: true,
    });
    
    missSound = new Howl({
      src: ['/sounds/hit.mp3'],
      volume: 0.4,
      rate: 0.6,
      preload: true,
    });
    
    successSound = new Howl({
      src: ['/sounds/success.mp3'],
      volume: 0.6,
      preload: true,
    });
    
    clickSound = new Howl({
      src: ['/sounds/hit.mp3'],
      volume: 0.3,
      rate: 1.8,
      preload: true,
    });
    
    set({ initialized: true });
    console.log("Audio initialized with Howler.js");
  },
  
  toggleMute: () => {
    const { isMuted } = get();
    set({ isMuted: !isMuted });
  },
  
  playHit: () => {
    const { isMuted, initialized } = get();
    if (isMuted) return;
    if (!initialized) get().initAudio();
    
    if (hitSound) {
      hitSound.rate(0.9 + Math.random() * 0.2);
      hitSound.play();
      console.log("Playing hit sound");
    }
  },
  
  playMiss: () => {
    const { isMuted, initialized } = get();
    if (isMuted) return;
    if (!initialized) get().initAudio();
    
    if (missSound) {
      missSound.play();
      console.log("Playing miss sound");
    }
  },
  
  playSuccess: () => {
    const { isMuted, initialized } = get();
    if (isMuted) return;
    if (!initialized) get().initAudio();
    
    if (successSound) {
      successSound.play();
      console.log("Playing success sound");
    }
  },
  
  playClick: () => {
    const { isMuted, initialized } = get();
    if (isMuted) return;
    if (!initialized) get().initAudio();
    
    if (clickSound) {
      clickSound.play();
      console.log("Playing click sound");
    }
  }
}));
