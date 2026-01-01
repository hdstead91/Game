import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GameMode = "convergence" | "divergence" | "jump";
export type ColorMode = "red-cyan" | "red-green";
export type CursorColor = "red" | "green" | "cyan";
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
  cursorColor: CursorColor;
  prismDemand: number;
  selectedSizes: number[];
  targetScale: number;
  sessionTime: number;
  pxPerPD: number;
  
  target: { x: number; y: number };
  splats: Splat[];
  score: number;
  hits: number;
  misses: number;
  startTime: number | null;
  maxPrismDemand: number;
  
  setMode: (mode: GameMode) => void;
  setColorMode: (colorMode: ColorMode) => void;
  setCursorColor: (cursorColor: CursorColor) => void;
  setPrismDemand: (demand: number) => void;
  toggleTargetSize: (size: number) => void;
  setSessionTime: (time: number) => void;
  
  startGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  
  moveTarget: (canvasWidth: number, canvasHeight: number) => void;
  addSplat: (x: number, y: number, isHit: boolean) => void;
  updateSplats: () => void;
  recordHit: () => void;
  recordMiss: () => void;
  reducePrismDemand: () => void;
  increasePrismDemand: () => void;
}

let splatIdCounter = 0;

export const useVisionGame = create<VisionGameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "menu",
    mode: "convergence",
    colorMode: "red-green",
    cursorColor: "red",
    prismDemand: 0,
    selectedSizes: [1.4],
    targetScale: 1.4,
    sessionTime: 120,
    pxPerPD: 6,
    
    target: { x: 400, y: 300 },
    splats: [],
    score: 0,
    hits: 0,
    misses: 0,
    startTime: null,
    maxPrismDemand: 0,
    
    setMode: (mode) => set({ mode }),
    setColorMode: (colorMode) => set({ colorMode }),
    setCursorColor: (cursorColor) => set({ cursorColor }),
    setPrismDemand: (prismDemand) => set({ prismDemand }),
    toggleTargetSize: (size) => set((state) => {
      const sizes = state.selectedSizes.includes(size)
        ? state.selectedSizes.filter(s => s !== size)
        : [...state.selectedSizes, size];
      if (sizes.length === 0) return state;
      return { selectedSizes: sizes };
    }),
    setSessionTime: (sessionTime) => set({ sessionTime }),
    
    startGame: () => set({ 
      phase: "playing", 
      startTime: Date.now(),
      score: 0,
      hits: 0,
      misses: 0,
      splats: [],
      prismDemand: 0,
      maxPrismDemand: 0
    }),
    
    endGame: () => set({ phase: "ended" }),
    
    resetGame: () => set({ 
      phase: "menu",
      startTime: null,
      score: 0,
      hits: 0,
      misses: 0,
      splats: [],
      prismDemand: 0,
      maxPrismDemand: 0
    }),
    
    moveTarget: (canvasWidth, canvasHeight) => {
      const { prismDemand, pxPerPD, selectedSizes } = get();
      const separation = prismDemand * pxPerPD;
      const basePadding = 50;
      const horizontalPadding = basePadding + separation;
      
      const topBarHeight = 70;
      
      const minX = horizontalPadding;
      const maxX = canvasWidth - horizontalPadding;
      const minY = topBarHeight + 30;
      const maxY = canvasHeight - basePadding;
      
      const x = minX + Math.random() * (maxX - minX);
      const y = minY + Math.random() * (maxY - minY);
      
      const newScale = selectedSizes[Math.floor(Math.random() * selectedSizes.length)];
      
      set({ target: { x, y }, targetScale: newScale });
    },
    
    addSplat: (x, y, isHit) => {
      if (!isHit) return;
      
      const { targetScale } = get();
      const colorOptions = [
        { r: 255, g: 100, b: 200 },
        { r: 80, g: 200, b: 255 },
        { r: 120, g: 255, b: 120 },
        { r: 255, g: 180, b: 80 },
        { r: 255, g: 220, b: 100 },
        { r: 200, g: 100, b: 255 }
      ];
      const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
      
      const baseSize = 40 * targetScale;
      const sizeVariation = 35 * targetScale * Math.random();
      const randomMultiplier = 0.7 + Math.random() * 0.7;
      
      const splat: Splat = {
        id: splatIdCounter++,
        x,
        y,
        r: color.r,
        g: color.g,
        b: color.b,
        life: 1.0,
        size: (baseSize + sizeVariation) * randomMultiplier
      };
      set((state) => ({ splats: [...state.splats, splat] }));
    },
    
    updateSplats: () => {
      set((state) => ({
        splats: state.splats
          .map(s => ({ ...s, life: s.life - 0.006 }))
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
    })),
    
    reducePrismDemand: () => set((state) => {
      const newPrism = state.prismDemand - 1;
      return { 
        prismDemand: newPrism,
        maxPrismDemand: Math.max(state.maxPrismDemand, Math.abs(newPrism))
      };
    }),
    
    increasePrismDemand: () => set((state) => {
      const newPrism = state.prismDemand + 1;
      return {
        prismDemand: newPrism,
        maxPrismDemand: Math.max(state.maxPrismDemand, Math.abs(newPrism))
      };
    })
  }))
);
