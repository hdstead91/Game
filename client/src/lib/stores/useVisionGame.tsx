import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GameMode = "convergence" | "divergence" | "jump";
export type ColorMode = "red-cyan" | "red-green";
export type GamePhase = "menu" | "playing" | "ended";

interface Splat {
  id: number;
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  life: number;
  size: number;
}

interface VisionGameState {
  phase: GamePhase;
  mode: GameMode;
  colorMode: ColorMode;
  prismDemand: number;
  targetScale: number;
  sessionTime: number;
  pxPerPD: number;
  
  target: { x: number; y: number };
  splats: Splat[];
  score: number;
  hits: number;
  misses: number;
  startTime: number | null;
  
  setMode: (mode: GameMode) => void;
  setColorMode: (colorMode: ColorMode) => void;
  setPrismDemand: (demand: number) => void;
  setTargetScale: (scale: number) => void;
  setSessionTime: (time: number) => void;
  
  startGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  
  moveTarget: (canvasWidth: number, canvasHeight: number) => void;
  addSplat: (x: number, y: number, isHit: boolean) => void;
  updateSplats: () => void;
  recordHit: () => void;
  recordMiss: () => void;
}

let splatIdCounter = 0;

export const useVisionGame = create<VisionGameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "menu",
    mode: "convergence",
    colorMode: "red-cyan",
    prismDemand: 0,
    targetScale: 1.0,
    sessionTime: 60,
    pxPerPD: 6,
    
    target: { x: 400, y: 300 },
    splats: [],
    score: 0,
    hits: 0,
    misses: 0,
    startTime: null,
    
    setMode: (mode) => set({ mode }),
    setColorMode: (colorMode) => set({ colorMode }),
    setPrismDemand: (prismDemand) => set({ prismDemand }),
    setTargetScale: (targetScale) => set({ targetScale }),
    setSessionTime: (sessionTime) => set({ sessionTime }),
    
    startGame: () => set({ 
      phase: "playing", 
      startTime: Date.now(),
      score: 0,
      hits: 0,
      misses: 0,
      splats: []
    }),
    
    endGame: () => set({ phase: "ended" }),
    
    resetGame: () => set({ 
      phase: "menu",
      startTime: null,
      score: 0,
      hits: 0,
      misses: 0,
      splats: []
    }),
    
    moveTarget: (canvasWidth, canvasHeight) => {
      const { prismDemand, pxPerPD } = get();
      const separation = prismDemand * pxPerPD;
      const basePadding = 50;
      const horizontalPadding = basePadding + separation;
      const verticalPadding = basePadding;
      
      const minX = horizontalPadding;
      const maxX = canvasWidth - horizontalPadding;
      const minY = verticalPadding;
      const maxY = canvasHeight - verticalPadding;
      
      const x = minX + Math.random() * (maxX - minX);
      const y = minY + Math.random() * (maxY - minY);
      set({ target: { x, y } });
    },
    
    addSplat: (x, y, isHit) => {
      const splat: Splat = {
        id: splatIdCounter++,
        x,
        y,
        r: isHit ? 50 + Math.random() * 50 : 200 + Math.random() * 55,
        g: isHit ? 150 + Math.random() * 100 : 50 + Math.random() * 50,
        b: isHit ? 50 + Math.random() * 50 : 50 + Math.random() * 50,
        life: 1.0,
        size: 15 + Math.random() * 20
      };
      set((state) => ({ splats: [...state.splats, splat] }));
    },
    
    updateSplats: () => {
      set((state) => ({
        splats: state.splats
          .map(s => ({ ...s, life: s.life - 0.02 }))
          .filter(s => s.life > 0)
      }));
    },
    
    recordHit: () => set((state) => ({ 
      hits: state.hits + 1,
      score: state.score + 10
    })),
    
    recordMiss: () => set((state) => ({ 
      misses: state.misses + 1,
      score: Math.max(0, state.score - 2)
    }))
  }))
);
