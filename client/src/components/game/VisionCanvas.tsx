import { useRef, useEffect, useCallback } from "react";
import { useVisionGame } from "@/lib/stores/useVisionGame";
import { useAudio } from "@/lib/stores/useAudio";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - r);
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, -Math.PI / 2);
  ctx.closePath();
}

export function VisionCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const mousePos = useRef({ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 });
  const gameEndedRef = useRef(false);
  
  const phase = useVisionGame((state) => state.phase);
  const endGame = useVisionGame((state) => state.endGame);
  const moveTarget = useVisionGame((state) => state.moveTarget);
  const resetGame = useVisionGame((state) => state.resetGame);
  
  const { playHit, playMiss, playSuccess } = useAudio();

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
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    const rings = [24, 18, 12, 6];
    rings.forEach((r, i) => {
      ctx.beginPath();
      ctx.arc(Math.round(x * 2) / 2, Math.round(y * 2) / 2, r * scale, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = i === 0 ? 3.5 : 3;
      ctx.stroke();
    });
    
    ctx.beginPath();
    ctx.arc(Math.round(x * 2) / 2, Math.round(y * 2) / 2, 2 * scale, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    
    ctx.restore();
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
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    const baseColor = `rgba(${splat.r}, ${splat.g}, ${splat.b}, ${splat.life})`;
    const lightColor = `rgba(${Math.min(255, splat.r + 40)}, ${Math.min(255, splat.g + 40)}, ${Math.min(255, splat.b + 40)}, ${splat.life * 0.7})`;
    
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(splat.x, splat.y, splat.size * 0.95, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = lightColor;
    ctx.beginPath();
    ctx.arc(splat.x - splat.size * 0.25, splat.y - splat.size * 0.25, splat.size * 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = baseColor;
    const blobAngles = [0.3, 1.1, 2.2, 3.4, 4.5, 5.5];
    const blobDists = [0.7, 0.85, 0.75, 0.9, 0.65, 0.8];
    const blobSizes = [0.42, 0.35, 0.38, 0.32, 0.4, 0.36];
    
    for (let i = 0; i < blobAngles.length; i++) {
      const angle = blobAngles[i] + (splat.x * 0.01);
      const dist = splat.size * blobDists[i];
      const blobX = splat.x + Math.cos(angle) * dist;
      const blobY = splat.y + Math.sin(angle) * dist;
      const blobSize = splat.size * blobSizes[i];
      
      ctx.beginPath();
      ctx.arc(blobX, blobY, blobSize, 0, Math.PI * 2);
      ctx.fill();
      
      if (i < 4) {
        const dripAngle = angle + 0.2;
        const dripDist = dist + blobSize * 1.5;
        const dripX = splat.x + Math.cos(dripAngle) * dripDist;
        const dripY = splat.y + Math.sin(dripAngle) * dripDist;
        ctx.beginPath();
        ctx.arc(dripX, dripY, blobSize * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }, []);

  const exitButtonRef = useRef({ x: 0, y: 0, w: 0, h: 0 });

  const drawHudPanel = useCallback((ctx: CanvasRenderingContext2D, state: ReturnType<typeof useVisionGame.getState>, remaining: number) => {
    const barX = 0;
    const barY = 0;
    const barW = CANVAS_WIDTH;
    const barH = 50;
    
    ctx.fillStyle = "rgba(30, 20, 50, 0.88)";
    ctx.fillRect(barX, barY, barW, barH);
    
    ctx.strokeStyle = "#FF6B9D";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, barH);
    ctx.lineTo(barW, barH);
    ctx.stroke();
    
    const splatColors = ["#FF6B9D", "#00D4FF", "#7CFF6B", "#FFE066", "#B66BFF"];
    const splatPositions = [
      { x: 25, y: barH + 8, size: 22 },
      { x: 180, y: barH + 6, size: 18 },
      { x: 350, y: barH + 10, size: 20 },
      { x: 520, y: barH + 5, size: 16 },
      { x: 700, y: barH + 8, size: 19 },
    ];
    splatPositions.forEach((sp, i) => {
      ctx.fillStyle = splatColors[i];
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sp.x + sp.size * 0.35, sp.y - sp.size * 0.25, sp.size / 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    
    ctx.font = "bold 18px Inter, sans-serif";
    ctx.textAlign = "left";
    const textY = 32;
    
    ctx.fillStyle = "#FFE066";
    ctx.fillText(`Time: ${remaining.toFixed(0)}s`, 15, textY);
    
    ctx.fillStyle = "#00D4FF";
    ctx.fillText(`Prism: ${state.prismDemand} PD`, 130, textY);
    
    const modeDisplay = state.mode.charAt(0).toUpperCase() + state.mode.slice(1);
    ctx.fillStyle = "#7CFF6B";
    ctx.fillText(`Mode: ${modeDisplay}`, 280, textY);
    
    ctx.fillStyle = "#FF6B9D";
    ctx.fillText(`Hits: ${state.hits}`, 430, textY);
    
    ctx.fillStyle = "#FF6B6B";
    ctx.fillText(`Miss: ${state.misses}`, 510, textY);
    
    const exitBtnX = CANVAS_WIDTH - 85;
    const exitBtnY = 8;
    const exitBtnW = 75;
    const exitBtnH = 34;
    exitButtonRef.current = { x: exitBtnX, y: exitBtnY, w: exitBtnW, h: exitBtnH };
    
    ctx.fillStyle = "rgba(255, 100, 100, 0.9)";
    drawRoundedRect(ctx, exitBtnX, exitBtnY, exitBtnW, exitBtnH, 10);
    ctx.fill();
    ctx.strokeStyle = "#cc3333";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, exitBtnX, exitBtnY, exitBtnW, exitBtnH, 10);
    ctx.stroke();
    
    ctx.fillStyle = "#fff";
    ctx.font = "bold 14px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("EXIT", exitBtnX + exitBtnW / 2, exitBtnY + 23);
    ctx.textAlign = "left";
  }, []);

  const drawSummary = useCallback((ctx: CanvasRenderingContext2D) => {
    const state = useVisionGame.getState();
    
    const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    gradient.addColorStop(0, "#1a1a2e");
    gradient.addColorStop(0.5, "#16213e");
    gradient.addColorStop(1, "#1a1a2e");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    const splatColors = ["#FF6B9D", "#00D4FF", "#7CFF6B", "#FFE066", "#B66BFF", "#FF6B6B"];
    const decorSplats = [
      { x: 100, y: 80, size: 60 },
      { x: 700, y: 100, size: 50 },
      { x: 80, y: 500, size: 55 },
      { x: 720, y: 480, size: 45 },
      { x: 400, y: 550, size: 40 },
    ];
    decorSplats.forEach((sp, i) => {
      ctx.fillStyle = splatColors[i % splatColors.length];
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sp.x + sp.size * 0.6, sp.y - sp.size * 0.4, sp.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    
    const panelX = CANVAS_WIDTH / 2 - 180;
    const panelY = 80;
    const panelW = 360;
    const panelH = 380;
    
    ctx.fillStyle = "rgba(30, 20, 50, 0.9)";
    drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 24);
    ctx.fill();
    
    ctx.strokeStyle = "#FFE066";
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 24);
    ctx.stroke();
    
    ctx.textAlign = "center";
    ctx.font = "bold 32px Inter, sans-serif";
    ctx.fillStyle = "#FFE066";
    ctx.fillText("Session Complete!", CANVAS_WIDTH / 2, panelY + 50);
    
    ctx.font = "20px Inter, sans-serif";
    ctx.textAlign = "left";
    
    const colorModeDisplay = state.colorMode === "red-cyan" ? "Red/Cyan" : "Red/Green";
    const targetSizeDisplay = state.targetScale === 0.8 ? "Small" : state.targetScale === 1.0 ? "Medium" : "Large";
    
    const stats = [
      { label: "Color Mode", value: colorModeDisplay, color: "#00D4FF" },
      { label: "Target Size", value: targetSizeDisplay, color: "#7CFF6B" },
      { label: "Session Length", value: `${state.sessionTime}s`, color: "#FF6B9D" },
      { label: "Total Hits", value: state.hits.toString(), color: "#7CFF6B" },
      { label: "Total Misses", value: state.misses.toString(), color: "#FF6B6B" },
      { label: "Max Prism Demand", value: `${state.maxPrismDemand} PD`, color: "#B66BFF" },
    ];
    
    const startX = panelX + 30;
    let statY = panelY + 100;
    stats.forEach((stat) => {
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.fillText(`${stat.label}:`, startX, statY);
      ctx.fillStyle = stat.color;
      ctx.font = "bold 20px Inter, sans-serif";
      ctx.fillText(stat.value, startX + 180, statY);
      ctx.font = "20px Inter, sans-serif";
      statY += 38;
    });
    
    ctx.font = "18px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#FFE066";
    ctx.fillText("Click anywhere to play again!", CANVAS_WIDTH / 2, panelY + panelH - 30);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      mousePos.current = { x, y };
      
      const currentPhase = useVisionGame.getState().phase;
      const exitBtn = exitButtonRef.current;
      const overExitBtn = x >= exitBtn.x && x <= exitBtn.x + exitBtn.w &&
                          y >= exitBtn.y && y <= exitBtn.y + exitBtn.h;
      
      if (currentPhase === "playing") {
        if (overExitBtn) {
          canvas.style.cursor = "pointer";
        } else if (y < 55) {
          canvas.style.cursor = "default";
        } else {
          canvas.style.cursor = "none";
        }
      } else if (currentPhase === "ended") {
        canvas.style.cursor = "pointer";
      } else {
        canvas.style.cursor = "default";
      }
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
      
      const exitBtn = exitButtonRef.current;
      if (clickX >= exitBtn.x && clickX <= exitBtn.x + exitBtn.w &&
          clickY >= exitBtn.y && clickY <= exitBtn.y + exitBtn.h) {
        resetGame();
        return;
      }
      
      if (clickY < 60) return;
      
      const { target, targetScale, recordHit, recordMiss, addSplat } = useVisionGame.getState();
      const offsets = getOffsets();
      const redTargetX = target.x + offsets.redX;
      const greenTargetX = target.x + offsets.greenX;
      const centerX = (redTargetX + greenTargetX) / 2;
      
      const dx = clickX - centerX;
      const dy = clickY - target.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      const hitRadius = 10 * targetScale;
      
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
        playMiss();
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
  }, [phase, getOffsets, moveTarget, playHit, playMiss, resetGame]);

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
        
        const offsets = getOffsets();
        const colors = getColors();

        drawBullseye(ctx, state.target.x + offsets.redX, state.target.y, colors.red, state.targetScale);
        drawBullseye(ctx, state.target.x + offsets.greenX, state.target.y, colors.green, state.targetScale);

        state.splats.forEach(splat => drawSplat(ctx, splat));
        state.updateSplats();

        drawHudPanel(ctx, state, remaining);

        if (mousePos.current.y >= 55) {
          drawPaintballAimer(ctx, mousePos.current.x, mousePos.current.y);
        }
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
  }, [phase, endGame, playSuccess, getOffsets, getColors, drawBullseye, drawSplat, drawPaintballAimer, drawSummary, drawHudPanel]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      style={{ 
        cursor: phase === "ended" ? "pointer" : (phase === "playing" ? "none" : "default"),
        border: "4px solid #FF6B9D",
        borderRadius: "16px",
        boxShadow: "0 0 30px rgba(255,107,157,0.4)",
        maxWidth: "100%",
        maxHeight: "calc(100vh - 40px)",
        objectFit: "contain",
      }}
    />
  );
}
