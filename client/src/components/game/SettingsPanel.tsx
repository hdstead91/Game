import { useVisionGame, GameMode, ColorMode } from "@/lib/stores/useVisionGame";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
        <circle cx="50" cy="50" r="40" fill={color} opacity="0.9" />
        <circle cx="28" cy="28" r="16" fill={color} opacity="0.7" />
        <circle cx="76" cy="32" r="12" fill={color} opacity="0.8" />
        <circle cx="68" cy="74" r="14" fill={color} opacity="0.6" />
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
  
  const { playClick, unlockAudio } = useAudio();
  
  const handleModeChange = (v: string) => {
    playClick();
    setMode(v as GameMode);
  };
  
  const handleColorModeChange = (v: string) => {
    playClick();
    setColorMode(v as ColorMode);
  };
  
  const handleTargetScaleChange = (v: string) => {
    playClick();
    setTargetScale(parseFloat(v));
  };
  
  const handleSessionTimeChange = (v: string) => {
    playClick();
    setSessionTime(parseInt(v));
  };
  
  const handleStartGame = () => {
    unlockAudio();
    playClick();
    startGame();
  };

  return (
    <div style={{
      position: "relative",
      background: "linear-gradient(145deg, rgba(40,35,60,0.98) 0%, rgba(55,40,75,0.98) 100%)",
      borderRadius: "28px",
      padding: "28px 24px",
      width: "320px",
      border: "4px solid #FF6B9D",
      boxShadow: "0 8px 40px rgba(255,107,157,0.35), inset 0 2px 20px rgba(255,255,255,0.08)",
      zIndex: 10,
    }}>
      <SplatDecor color="#FF6B9D" size={55} top="-22px" left="-22px" />
      <SplatDecor color="#00D4FF" size={45} top="-18px" right="-18px" />
      <SplatDecor color="#7CFF6B" size={50} bottom="-20px" left="-15px" />
      <SplatDecor color="#FFE066" size={40} bottom="-15px" right="-20px" />
      
      <h2 style={{
        fontSize: "32px",
        fontWeight: "900",
        textAlign: "center",
        color: "#FFE066",
        textShadow: "3px 3px 0 #000, -1px -1px 0 #000",
        marginBottom: "20px",
        fontFamily: "Inter, sans-serif",
        letterSpacing: "-1px",
      }}>
        SETTINGS
      </h2>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <SettingRow label="Training Mode" color="#FF6B9D" bgColor="rgba(255,107,157,0.15)">
          <Select value={mode} onValueChange={handleModeChange}>
            <SelectTrigger 
              className="text-white font-bold text-base"
              style={{
                background: "rgba(255,107,157,0.25)",
                border: "3px solid #FF6B9D",
                borderRadius: "12px",
                padding: "12px 16px",
                fontSize: "16px",
              }}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="convergence">Convergence</SelectItem>
              <SelectItem value="divergence">Divergence</SelectItem>
              <SelectItem value="jump">Jump</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow label="Color Mode" color="#00D4FF" bgColor="rgba(0,212,255,0.15)">
          <Select value={colorMode} onValueChange={handleColorModeChange}>
            <SelectTrigger 
              className="text-white font-bold text-base"
              style={{
                background: "rgba(0,212,255,0.25)",
                border: "3px solid #00D4FF",
                borderRadius: "12px",
                padding: "12px 16px",
                fontSize: "16px",
              }}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="red-cyan">Red / Cyan</SelectItem>
              <SelectItem value="red-green">Red / Green</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow label="Target Size" color="#7CFF6B" bgColor="rgba(124,255,107,0.15)">
          <Select value={targetScale.toString()} onValueChange={handleTargetScaleChange}>
            <SelectTrigger 
              className="text-white font-bold text-base"
              style={{
                background: "rgba(124,255,107,0.25)",
                border: "3px solid #7CFF6B",
                borderRadius: "12px",
                padding: "12px 16px",
                fontSize: "16px",
              }}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0.8">Small</SelectItem>
              <SelectItem value="1.0">Medium</SelectItem>
              <SelectItem value="1.2">Large</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>

        <SettingRow label="Session Time" color="#FFE066" bgColor="rgba(255,224,102,0.15)">
          <Select value={sessionTime.toString()} onValueChange={handleSessionTimeChange}>
            <SelectTrigger 
              className="text-white font-bold text-base"
              style={{
                background: "rgba(255,224,102,0.25)",
                border: "3px solid #FFE066",
                borderRadius: "12px",
                padding: "12px 16px",
                fontSize: "16px",
              }}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="60">1 minute</SelectItem>
              <SelectItem value="120">2 minutes</SelectItem>
              <SelectItem value="180">3 minutes</SelectItem>
              <SelectItem value="240">4 minutes</SelectItem>
              <SelectItem value="300">5 minutes</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>
      </div>

      <Button 
        onClick={handleStartGame} 
        style={{
          width: "100%",
          marginTop: "22px",
          padding: "18px",
          fontSize: "22px",
          fontWeight: "900",
          background: "linear-gradient(135deg, #7CFF6B 0%, #4AE33F 100%)",
          border: "4px solid #2EAE24",
          borderRadius: "18px",
          color: "#0d2a0a",
          textShadow: "1px 1px 0 rgba(255,255,255,0.4)",
          boxShadow: "0 6px 25px rgba(124,255,107,0.5)",
          cursor: "pointer",
          letterSpacing: "-0.5px",
          transition: "transform 0.15s, box-shadow 0.15s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.03)";
          e.currentTarget.style.boxShadow = "0 8px 35px rgba(124,255,107,0.7)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 6px 25px rgba(124,255,107,0.5)";
        }}
      >
        START GAME!
      </Button>

      <div style={{
        marginTop: "16px",
        padding: "14px",
        background: "rgba(0,0,0,0.4)",
        borderRadius: "14px",
        fontSize: "13px",
        color: "#ccc",
        textAlign: "center",
        lineHeight: "1.7",
      }}>
        <p style={{ margin: "0 0 4px 0" }}>Wear red/cyan or red/green glasses</p>
        <p style={{ margin: "0 0 4px 0" }}>Click the fused target to score</p>
        <p style={{ margin: 0, color: "#FFE066", fontWeight: "600" }}>Press SPACE to reduce prism demand</p>
      </div>
    </div>
  );
}

function SettingRow({ label, color, bgColor, children }: { 
  label: string; 
  color: string; 
  bgColor: string;
  children: React.ReactNode 
}) {
  return (
    <div style={{
      background: bgColor,
      borderRadius: "14px",
      padding: "12px 14px",
    }}>
      <Label style={{ 
        color: color, 
        fontWeight: "700", 
        fontSize: "15px",
        textShadow: "1px 1px 0 rgba(0,0,0,0.5)",
        marginBottom: "8px",
        display: "block",
        letterSpacing: "0.5px",
      }}>
        {label}
      </Label>
      {children}
    </div>
  );
}
