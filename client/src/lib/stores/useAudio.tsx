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
  
  if (isHit) {
    const duration = 0.12 + Math.random() * 0.08;
    const noiseLength = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    
    for (let i = 0; i < noiseLength; i++) {
      const t = i / noiseLength;
      const envelope = Math.pow(1 - t, 2);
      const burstEnvelope = i < noiseLength * 0.1 ? (i / (noiseLength * 0.1)) : 1;
      noiseData[i] = (Math.random() * 2 - 1) * envelope * burstEnvelope;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(3000 + Math.random() * 2000, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + duration);
    filter.Q.value = 1 + Math.random() * 2;
    
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.5 + Math.random() * 0.2, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    noise.start(now);
    noise.stop(now + duration);
    
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = "sine";
    popOsc.frequency.setValueAtTime(300 + Math.random() * 200, now);
    popOsc.frequency.exponentialRampToValueAtTime(80, now + 0.05);
    popGain.gain.setValueAtTime(0.3, now);
    popGain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.05);
    
  } else {
    const duration = 0.15;
    const noiseLength = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    
    for (let i = 0; i < noiseLength; i++) {
      const t = i / noiseLength;
      const envelope = Math.pow(1 - t, 1.5);
      noiseData[i] = (Math.random() * 2 - 1) * envelope * 0.5;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 600;
    
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    noise.start(now);
    noise.stop(now + duration);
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
