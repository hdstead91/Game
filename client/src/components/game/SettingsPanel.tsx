import { useVisionGame, GameMode, ColorMode } from "@/lib/stores/useVisionGame";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PANEL_COLORS = {
  bg: "rgba(255, 107, 157, 0.15)",
  border: "#FF6B9D",
  accent1: "#00D4FF",
  accent2: "#7CFF6B",
  accent3: "#FFE066",
};

function SplatDecor({ color, size, top, left, right, bottom }: { 
  color: string; 
  size: number; 
  top?: string; 
  left?: string;
  right?: string;
  bottom?: string;
}) {
  return (
    <div style={{
      position: "absolute",
      top,
      left,
      right,
      bottom,
      width: size,
      height: size,
      pointerEvents: "none",
    }}>
      <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
        <circle cx="50" cy="50" r="40" fill={color} opacity="0.8" />
        <circle cx="30" cy="30" r="15" fill={color} opacity="0.6" />
        <circle cx="75" cy="35" r="12" fill={color} opacity="0.7" />
        <circle cx="65" cy="75" r="18" fill={color} opacity="0.5" />
        <circle cx="25" cy="70" r="10" fill={color} opacity="0.6" />
      </svg>
    </div>
  );
}

export function SettingsPanel() {
  const {
    mode,
    colorMode,
    targetScale,
    sessionTime,
    setMode,
    setColorMode,
    setTargetScale,
    setSessionTime,
    startGame
  } = useVisionGame();

  return (
    <div style={{
      position: "relative",
      background: "linear-gradient(135deg, rgba(30,30,50,0.95) 0%, rgba(50,30,60,0.95) 100%)",
      backdropFilter: "blur(10px)",
      borderRadius: "24px",
      padding: "32px 24px",
      width: "300px",
      border: `3px solid ${PANEL_COLORS.border}`,
      boxShadow: `0 0 30px rgba(255,107,157,0.3), inset 0 0 20px rgba(255,255,255,0.05)`,
      zIndex: 10,
    }}>
      <SplatDecor color="#FF6B9D" size={50} top="-20px" left="-20px" />
      <SplatDecor color="#00D4FF" size={40} top="-15px" right="-15px" />
      <SplatDecor color="#7CFF6B" size={45} bottom="-18px" left="-12px" />
      <SplatDecor color="#FFE066" size={35} bottom="-12px" right="-18px" />
      
      <h2 style={{
        fontSize: "28px",
        fontWeight: "800",
        textAlign: "center",
        color: "#FFE066",
        textShadow: "2px 2px 0 #000",
        marginBottom: "24px",
        fontFamily: "Inter, sans-serif",
      }}>
        Settings
      </h2>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <SettingRow label="Training Mode" color="#FF6B9D">
          <Select value={mode} onValueChange={(v) => setMode(v as GameMode)}>
            <SelectTrigger className="bg-gray-800/80 border-pink-400 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="convergence">Convergence</SelectItem>
              <SelectItem value="divergence">Divergence</SelectItem>
              <SelectItem value="jump">Jump</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow label="Color Mode" color="#00D4FF">
          <Select value={colorMode} onValueChange={(v) => setColorMode(v as ColorMode)}>
            <SelectTrigger className="bg-gray-800/80 border-cyan-400 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="red-cyan">Red / Cyan</SelectItem>
              <SelectItem value="red-green">Red / Green</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow label="Target Size" color="#7CFF6B">
          <Select value={targetScale.toString()} onValueChange={(v) => setTargetScale(parseFloat(v))}>
            <SelectTrigger className="bg-gray-800/80 border-green-400 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0.8">Small</SelectItem>
              <SelectItem value="1.0">Medium</SelectItem>
              <SelectItem value="1.2">Large</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow label="Session Time" color="#FFE066">
          <Select value={sessionTime.toString()} onValueChange={(v) => setSessionTime(parseInt(v))}>
            <SelectTrigger className="bg-gray-800/80 border-yellow-400 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="60">1 min</SelectItem>
              <SelectItem value="120">2 min</SelectItem>
              <SelectItem value="180">3 min</SelectItem>
              <SelectItem value="240">4 min</SelectItem>
              <SelectItem value="300">5 min</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>
      </div>

      <Button 
        onClick={startGame} 
        style={{
          width: "100%",
          marginTop: "24px",
          padding: "16px",
          fontSize: "20px",
          fontWeight: "800",
          background: "linear-gradient(135deg, #7CFF6B 0%, #54E360 100%)",
          border: "3px solid #3da832",
          borderRadius: "16px",
          color: "#1a3a18",
          textShadow: "1px 1px 0 rgba(255,255,255,0.3)",
          boxShadow: "0 4px 15px rgba(124,255,107,0.4)",
          cursor: "pointer",
          transition: "transform 0.1s, box-shadow 0.1s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.02)";
          e.currentTarget.style.boxShadow = "0 6px 20px rgba(124,255,107,0.6)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 4px 15px rgba(124,255,107,0.4)";
        }}
      >
        START GAME!
      </Button>

      <div style={{
        marginTop: "16px",
        padding: "12px",
        background: "rgba(0,0,0,0.3)",
        borderRadius: "12px",
        fontSize: "12px",
        color: "#aaa",
        textAlign: "center",
        lineHeight: "1.6",
      }}>
        <p>Wear red/cyan or red/green glasses</p>
        <p>Click targets to score points</p>
        <p style={{ color: "#FFE066" }}>Press SPACE to reduce prism demand</p>
      </div>
    </div>
  );
}

function SettingRow({ label, color, children }: { label: string; color: string; children: React.ReactNode }) {
  return (
    <div>
      <Label style={{ 
        color: color, 
        fontWeight: "600", 
        fontSize: "14px",
        textShadow: "1px 1px 0 #000",
        marginBottom: "6px",
        display: "block",
      }}>
        {label}
      </Label>
      {children}
    </div>
  );
}
