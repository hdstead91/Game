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
    const variation = Math.floor(Math.random() * 4);
    
    if (variation === 0) {
      const duration = 0.18;
      const noiseLength = Math.floor(ctx.sampleRate * duration);
      const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      
      for (let i = 0; i < noiseLength; i++) {
        const t = i / noiseLength;
        const envelope = Math.exp(-t * 8);
        const wobble = Math.sin(t * 80) * 0.3 + 0.7;
        noiseData[i] = (Math.random() * 2 - 1) * envelope * wobble;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(4000, now);
      filter.frequency.exponentialRampToValueAtTime(200, now + duration);
      filter.Q.value = 3;
      
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.6, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
      
      noise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + duration);
      
    } else if (variation === 1) {
      const duration = 0.15;
      
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.08);
      oscGain.gain.setValueAtTime(0.4, now);
      oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
      
      const noiseLength = Math.floor(ctx.sampleRate * duration);
      const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseLength; i++) {
        const t = i / noiseLength;
        noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 6) * (1 + Math.sin(t * 120) * 0.5);
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1200;
      filter.Q.value = 2;
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.5, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
      noise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + duration);
      
    } else if (variation === 2) {
      for (let b = 0; b < 3; b++) {
        const delay = b * 0.02;
        const dur = 0.08;
        const noiseLen = Math.floor(ctx.sampleRate * dur);
        const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
        const noiseD = noiseBuf.getChannelData(0);
        for (let i = 0; i < noiseLen; i++) {
          const t = i / noiseLen;
          noiseD[i] = (Math.random() * 2 - 1) * Math.exp(-t * 10);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuf;
        const filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.value = 2000 - b * 400;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.4 - b * 0.1, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, now + delay + dur);
        noise.connect(filt);
        filt.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now + delay);
        noise.stop(now + delay + dur);
      }
      
    } else {
      const duration = 0.2;
      const noiseLength = Math.floor(ctx.sampleRate * duration);
      const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      
      for (let i = 0; i < noiseLength; i++) {
        const t = i / noiseLength;
        const squelch = Math.sin(t * 200) * Math.sin(t * 50);
        noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 5) * (0.5 + squelch * 0.5);
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(3000, now);
      filter.frequency.exponentialRampToValueAtTime(300, now + duration);
      filter.Q.value = 4;
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.55, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
      noise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + duration);
    }
    
  } else {
    const duration = 0.12;
    const noiseLength = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    
    for (let i = 0; i < noiseLength; i++) {
      const t = i / noiseLength;
      noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-t * 8) * 0.4;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 400;
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.25, now);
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
  
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(600, now);
  osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);
  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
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
    } catch (e) {}
  },
  
  playMiss: () => {
    const { isMuted, initialized } = get();
    if (isMuted) return;
    if (!initialized) get().initAudio();
    
    try {
      createSplatSound(false);
    } catch (e) {}
  },
  
  playSuccess: () => {
    const { isMuted, initialized } = get();
    if (isMuted) return;
    if (!initialized) get().initAudio();
    
    if (!audioContext) return;
    const ctx = audioContext;
    const now = ctx.currentTime;
    
    const notes = [523, 659, 784];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const startTime = now + i * 0.12;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
      gain.gain.linearRampToValueAtTime(0, startTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.35);
    });
  },
  
  playClick: () => {
    const { isMuted, initialized } = get();
    if (isMuted) return;
    if (!initialized) get().initAudio();
    
    try {
      createClickSound();
    } catch (e) {}
  }
}));
