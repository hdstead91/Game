import { useMemo, useEffect, useState } from "react";

interface Splat {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  opacity: number;
  offsetX: number;
  offsetY: number;
  animSpeed: number;
}

const SPLAT_COLORS = [
  "#FF6B9D", // pink
  "#00D4FF", // cyan
  "#7CFF6B", // lime green
  "#FFE066", // yellow
  "#FF6B6B", // coral red
  "#B66BFF", // purple
  "#FF9F43", // orange
  "#54E360", // bright green
];

export function SplatterBackground() {
  const [time, setTime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(t => t + 0.02);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const splats = useMemo(() => {
    const result: Splat[] = [];
    for (let i = 0; i < 25; i++) {
      result.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 80 + Math.random() * 200,
        color: SPLAT_COLORS[Math.floor(Math.random() * SPLAT_COLORS.length)],
        rotation: Math.random() * 360,
        opacity: 0.3 + Math.random() * 0.4,
        offsetX: Math.random() * 10 - 5,
        offsetY: Math.random() * 10 - 5,
        animSpeed: 0.5 + Math.random() * 1.5,
      });
    }
    return result;
  }, []);

  return (
    <div style={{
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      overflow: "hidden",
      pointerEvents: "none",
      zIndex: 0,
    }}>
      {splats.map((splat) => {
        const animX = Math.sin(time * splat.animSpeed) * splat.offsetX;
        const animY = Math.cos(time * splat.animSpeed * 0.7) * splat.offsetY;
        
        return (
          <div
            key={splat.id}
            style={{
              position: "absolute",
              left: `${splat.x}%`,
              top: `${splat.y}%`,
              width: splat.size,
              height: splat.size,
              transform: `translate(-50%, -50%) translate(${animX}px, ${animY}px) rotate(${splat.rotation}deg)`,
              opacity: splat.opacity,
            }}
          >
            <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
              <path
                d={generateBlobPath()}
                fill={splat.color}
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
}

function generateBlobPath(): string {
  const points = 8;
  const angleStep = (Math.PI * 2) / points;
  const cx = 50;
  const cy = 50;
  const baseRadius = 35;
  
  let path = "";
  const radii: number[] = [];
  
  for (let i = 0; i < points; i++) {
    radii.push(baseRadius + (Math.random() - 0.5) * 20);
  }
  
  for (let i = 0; i <= points; i++) {
    const idx = i % points;
    const angle = idx * angleStep - Math.PI / 2;
    const r = radii[idx];
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    
    if (i === 0) {
      path = `M ${x} ${y}`;
    } else {
      const prevIdx = (i - 1) % points;
      const prevAngle = prevIdx * angleStep - Math.PI / 2;
      const prevR = radii[prevIdx];
      
      const cp1Angle = prevAngle + angleStep * 0.3;
      const cp2Angle = angle - angleStep * 0.3;
      
      const cp1x = cx + Math.cos(cp1Angle) * (prevR * 1.1);
      const cp1y = cy + Math.sin(cp1Angle) * (prevR * 1.1);
      const cp2x = cx + Math.cos(cp2Angle) * (r * 1.1);
      const cp2y = cy + Math.sin(cp2Angle) * (r * 1.1);
      
      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x} ${y}`;
    }
  }
  
  path += " Z";
  return path;
}
