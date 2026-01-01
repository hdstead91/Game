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

let audioContext: AudioContext | null = null;
let successSound: Howl | null = null;

function createSplatSound(isHit: boolean) {
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  
  const ctx = audioContext;
  const now = ctx.currentTime;
  
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  
  oscillator.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);
  
  if (isHit) {
    const baseFreq = 150 + Math.random() * 100;
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(baseFreq + 200, now);
    oscillator.frequency.exponentialRampToValueAtTime(baseFreq - 50, now + 0.15);
    
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2000, now);
    filter.frequency.exponentialRampToValueAtTime(200, now + 0.2);
    filter.Q.value = 5;
    
    gainNode.gain.setValueAtTime(0.4, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    
    oscillator.start(now);
    oscillator.stop(now + 0.25);
    
    const noise = ctx.createBufferSource();
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * 0.3;
    }
    noise.buffer = noiseBuffer;
    
    const noiseGain = ctx.createGain();
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 800 + Math.random() * 400;
    noiseFilter.Q.value = 2;
    
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    
    noiseGain.gain.setValueAtTime(0.25, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
    
    noise.start(now);
    noise.stop(now + 0.15);
  } else {
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(200, now);
    oscillator.frequency.exponentialRampToValueAtTime(80, now + 0.3);
    
    filter.type = "lowpass";
    filter.frequency.value = 400;
    
    gainNode.gain.setValueAtTime(0.25, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
    
    oscillator.start(now);
    oscillator.stop(now + 0.35);
  }
}

function createClickSound() {
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  
  const ctx = audioContext;
  const now = ctx.currentTime;
  
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);
  
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(800, now);
  oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.05);
  
  gainNode.gain.setValueAtTime(0.15, now);
  gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
  
  oscillator.start(now);
  oscillator.stop(now + 0.08);
}

export const useAudio = create<AudioState>((set, get) => ({
  isMuted: false,
  initialized: false,
  
  initAudio: () => {
    if (get().initialized) return;
    
    audioContext = new AudioContext();
    
    successSound = new Howl({
      src: ['/sounds/success.mp3'],
      volume: 0.6,
      preload: true,
    });
    
    set({ initialized: true });
    console.log("Audio initialized");
  },
  
  toggleMute: () => {
    const { isMuted } = get();
    set({ isMuted: !isMuted });
  },
  
  playHit: () => {
    const { isMuted, initialized } = get();
    if (isMuted) return;
    if (!initialized) get().initAudio();
    
    try {
      createSplatSound(true);
      console.log("Playing hit splat");
    } catch (e) {
      console.error("Hit sound error:", e);
    }
  },
  
  playMiss: () => {
    const { isMuted, initialized } = get();
    if (isMuted) return;
    if (!initialized) get().initAudio();
    
    try {
      createSplatSound(false);
      console.log("Playing miss sound");
    } catch (e) {
      console.error("Miss sound error:", e);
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
    
    try {
      createClickSound();
      console.log("Playing click sound");
    } catch (e) {
      console.error("Click sound error:", e);
    }
  }
}));
