import { useMemo } from "react";

interface Splat {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  opacity: number;
  blobPath: string;
}

const SPLAT_COLORS = [
  "#FF6B9D",
  "#00D4FF",
  "#7CFF6B",
  "#FFE066",
  "#FF6B6B",
  "#B66BFF",
  "#FF9F43",
  "#54E360",
];

function generateBlobPath(): string {
  const points = 8;
  const angleStep = (Math.PI * 2) / points;
  const cx = 50;
  const cy = 50;
  const baseRadius = 38;
  
  const radii: number[] = [];
  for (let i = 0; i < points; i++) {
    radii.push(baseRadius + (Math.random() - 0.5) * 12);
  }
  
  let path = "";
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
      
      const cp1Angle = prevAngle + angleStep * 0.35;
      const cp2Angle = angle - angleStep * 0.35;
      
      const cp1x = cx + Math.cos(cp1Angle) * (prevR * 1.05);
      const cp1y = cy + Math.sin(cp1Angle) * (prevR * 1.05);
      const cp2x = cx + Math.cos(cp2Angle) * (r * 1.05);
      const cp2y = cy + Math.sin(cp2Angle) * (r * 1.05);
      
      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x} ${y}`;
    }
  }
  
  path += " Z";
  return path;
}

export function SplatterBackground() {
  const splats = useMemo(() => {
    const result: Splat[] = [];
    for (let i = 0; i < 18; i++) {
      result.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 100 + Math.random() * 150,
        color: SPLAT_COLORS[Math.floor(Math.random() * SPLAT_COLORS.length)],
        rotation: Math.random() * 360,
        opacity: 0.15 + Math.random() * 0.2,
        blobPath: generateBlobPath(),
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
      {splats.map((splat) => (
        <div
          key={splat.id}
          style={{
            position: "absolute",
            left: `${splat.x}%`,
            top: `${splat.y}%`,
            width: splat.size,
            height: splat.size,
            transform: `translate(-50%, -50%) rotate(${splat.rotation}deg)`,
            opacity: splat.opacity,
          }}
        >
          <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
            <path d={splat.blobPath} fill={splat.color} />
          </svg>
        </div>
      ))}
    </div>
  );
}
