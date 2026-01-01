import { useRef, useEffect, useCallback } from "react";
import { useVisionGame } from "@/lib/stores/useVisionGame";
import { useAudio } from "@/lib/stores/useAudio";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

export function VisionCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const mousePos = useRef({ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 });
  const gameEndedRef = useRef(false);
  
  const phase = useVisionGame((state) => state.phase);
  const endGame = useVisionGame((state) => state.endGame);
  const moveTarget = useVisionGame((state) => state.moveTarget);
  const resetGame = useVisionGame((state) => state.resetGame);
  
  const { playHit, playSuccess } = useAudio();

  const getOffsets = useCallback(() => {
    const { mode, prismDemand, pxPerPD } = useVisionGame.getState();
    const separation = prismDemand * pxPerPD;
    
    if (mode === "convergence") {
      return { redX: +separation, greenX: -separation };
    }
    if (mode === "divergence") {
      return { redX: -separation, greenX: +separation };
    }
    if (mode === "jump") {
      const flip = prismDemand % 2 === 0 ? 1 : -1;
      return { redX: separation * flip, greenX: -separation * flip };
    }
    return { redX: 0, greenX: 0 };
  }, []);

  const getColors = useCallback(() => {
    const { colorMode } = useVisionGame.getState();
    if (colorMode === "red-cyan") {
      return { red: "rgba(255,0,0,1)", green: "rgba(0,255,255,1)" };
    }
    return { red: "rgba(255,0,0,1)", green: "rgba(0,255,0,1)" };
  }, []);

  const drawBullseye = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, color: string, scale: number) => {
    const rings = [22, 16, 10, 4];
    rings.forEach(r => {
      ctx.beginPath();
      ctx.arc(x, y, r * scale, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();
    });
  }, []);

  const drawPaintballAimer = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.strokeStyle = "red";
    ctx.lineWidth = 2;
    ctx.fillStyle = "red";
    
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();

    const gap = 6;
    const length = 8;
    
    ctx.beginPath();
    ctx.moveTo(x, y - gap);
    ctx.lineTo(x, y - gap - length);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(x, y + gap);
    ctx.lineTo(x, y + gap + length);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(x - gap, y);
    ctx.lineTo(x - gap - length, y);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(x + gap, y);
    ctx.lineTo(x + gap + length, y);
    ctx.stroke();
  }, []);

  const drawSplat = useCallback((ctx: CanvasRenderingContext2D, splat: { x: number; y: number; r: number; g: number; b: number; life: number; size: number }) => {
    ctx.fillStyle = `rgba(${splat.r}, ${splat.g}, ${splat.b}, ${splat.life})`;
    
    ctx.beginPath();
    ctx.arc(splat.x, splat.y, splat.size, 0, Math.PI * 2);
    ctx.fill();
    
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 + splat.x * 0.1;
      const dist = splat.size * 0.8;
      const blobX = splat.x + Math.cos(angle) * dist;
      const blobY = splat.y + Math.sin(angle) * dist;
      const blobSize = splat.size * 0.3;
      
      ctx.beginPath();
      ctx.arc(blobX, blobY, blobSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  const drawSummary = useCallback((ctx: CanvasRenderingContext2D) => {
    const state = useVisionGame.getState();
    
    ctx.fillStyle = "#dcdcdc";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    ctx.fillStyle = "#000";
    ctx.textAlign = "center";
    ctx.font = "28px Inter, sans-serif";
    ctx.fillText("Session Summary", CANVAS_WIDTH / 2, 100);
    
    ctx.font = "22px Inter, sans-serif";
    ctx.textAlign = "left";
    
    const colorModeDisplay = state.colorMode === "red-cyan" ? "Red/Cyan" : "Red/Green";
    const targetSizeDisplay = state.targetScale === 0.8 ? "Small" : state.targetScale === 1.0 ? "Medium" : "Large";
    
    const lines = [
      `Color Mode: ${colorModeDisplay}`,
      `Target Size: ${targetSizeDisplay}`,
      `Session Length: ${state.sessionTime}s`,
      `Total Hits: ${state.hits}`,
      `Total Misses: ${state.misses}`,
      `Max Prism Demand: ${state.maxPrismDemand}`
    ];
    
    const startX = CANVAS_WIDTH / 2 - 150;
    lines.forEach((line, i) => {
      ctx.fillText(line, startX, 160 + i * 40);
    });
    
    ctx.font = "18px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#555";
    ctx.fillText("Click anywhere to start a new session", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 50);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mousePos.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    return () => canvas.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    if (phase === "playing") {
      gameEndedRef.current = false;
      moveTarget(CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  }, [phase, moveTarget]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (phase === "ended") {
      const handleClick = () => {
        resetGame();
      };
      canvas.addEventListener("click", handleClick);
      return () => canvas.removeEventListener("click", handleClick);
    }

    if (phase !== "playing") return;

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      
      const { target, targetScale, recordHit, recordMiss, addSplat } = useVisionGame.getState();
      const offsets = getOffsets();
      const redTargetX = target.x + offsets.redX;
      const greenTargetX = target.x + offsets.greenX;
      const centerX = (redTargetX + greenTargetX) / 2;
      
      const dx = clickX - centerX;
      const dy = clickY - target.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      const hitRadius = 25 * targetScale;
      
      if (distance < hitRadius) {
        const { increasePrismDemand } = useVisionGame.getState();
        recordHit();
        increasePrismDemand();
        addSplat(clickX, clickY, true);
        playHit();
        moveTarget(CANVAS_WIDTH, CANVAS_HEIGHT);
      } else {
        recordMiss();
        addSplat(clickX, clickY, false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        const { reducePrismDemand } = useVisionGame.getState();
        reducePrismDemand();
      }
    };

    canvas.addEventListener("click", handleClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      canvas.removeEventListener("click", handleClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [phase, getOffsets, moveTarget, playHit, resetGame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const render = () => {
      const currentPhase = useVisionGame.getState().phase;
      
      if (currentPhase === "ended") {
        drawSummary(ctx);
        animationRef.current = requestAnimationFrame(render);
        return;
      }
      
      if (currentPhase !== "playing") {
        ctx.fillStyle = "#c8c8c8";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        animationRef.current = requestAnimationFrame(render);
        return;
      }
      
      ctx.fillStyle = "#c8c8c8";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = useVisionGame.getState();
      
      if (state.startTime) {
        const elapsed = (Date.now() - state.startTime) / 1000;
        const remaining = Math.max(0, state.sessionTime - elapsed);
        
        if (remaining <= 0 && !gameEndedRef.current) {
          gameEndedRef.current = true;
          endGame();
          playSuccess();
          animationRef.current = requestAnimationFrame(render);
          return;
        }
        
        ctx.fillStyle = "#000";
        ctx.font = "20px Inter, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`Time: ${remaining.toFixed(1)}s`, 10, 30);
        ctx.fillText(`Prism Demand: ${state.prismDemand}`, 10, 60);
        const modeDisplay = state.mode.charAt(0).toUpperCase() + state.mode.slice(1);
        ctx.fillText(`Mode: ${modeDisplay}`, 10, 90);
        
        ctx.fillText(`Score: ${state.score}  |  Hits: ${state.hits}  |  Misses: ${state.misses}`, 10, 120);
        
        ctx.font = "12px Inter, sans-serif";
        ctx.fillStyle = "#555";
        ctx.fillText("Press SPACE to reduce prism demand", 10, 140);

        const offsets = getOffsets();
        const colors = getColors();

        drawBullseye(ctx, state.target.x + offsets.redX, state.target.y, colors.red, state.targetScale);
        drawBullseye(ctx, state.target.x + offsets.greenX, state.target.y, colors.green, state.targetScale);

        state.splats.forEach(splat => drawSplat(ctx, splat));
        state.updateSplats();

        drawPaintballAimer(ctx, mousePos.current.x, mousePos.current.y);
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [phase, endGame, playSuccess, getOffsets, getColors, drawBullseye, drawSplat, drawPaintballAimer, drawSummary]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      style={{ 
        cursor: phase === "playing" ? "none" : "default",
        border: "2px solid #333",
        borderRadius: "8px"
      }}
    />
  );
}
