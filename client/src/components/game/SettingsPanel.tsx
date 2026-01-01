import { useState } from "react";
import { useVisionGame, GameMode, ColorMode, CursorColor } from "@/lib/stores/useVisionGame";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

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
    cursorColor,
    selectedSizes,
    sessionTime,
    setMode,
    setColorMode,
    setCursorColor,
    toggleTargetSize,
    setSessionTime,
    startGame
  } = useVisionGame();
  
  const { playClick, initAudio } = useAudio();
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const handleToggleAdvanced = () => {
    playClick();
    setShowAdvanced(!showAdvanced);
  };
  
  const handleModeChange = (v: string) => {
    playClick();
    setMode(v as GameMode);
  };
  
  const handleColorModeChange = (v: string) => {
    playClick();
    setColorMode(v as ColorMode);
  };
  
  const handleToggleSize = (size: number) => {
    playClick();
    toggleTargetSize(size);
  };
  
  const sizeOptions = [
    { value: 0.8, label: "XS" },
    { value: 1.0, label: "S" },
    { value: 1.2, label: "MS" },
    { value: 1.4, label: "M" },
    { value: 1.6, label: "ML" },
    { value: 1.8, label: "L" },
    { value: 2.0, label: "XL" },
  ];
  
  const handleSessionTimeChange = (v: string) => {
    playClick();
    setSessionTime(parseInt(v));
  };
  
  const handleCursorColorChange = (v: string) => {
    playClick();
    setCursorColor(v as CursorColor);
  };
  
  const handleStartGame = () => {
    initAudio();
    playClick();
    startGame();
  };

  return (
    <div style={{
      position: "relative",
      background: "linear-gradient(145deg, rgba(40,35,60,0.98) 0%, rgba(55,40,75,0.98) 100%)",
      borderRadius: "20px",
      padding: "16px 18px",
      width: "290px",
      border: "3px solid #FF6B9D",
      boxShadow: "0 8px 40px rgba(255,107,157,0.35), inset 0 2px 20px rgba(255,255,255,0.08)",
      zIndex: 10,
    }}>
      <SplatDecor color="#FF6B9D" size={40} top="-16px" left="-16px" />
      <SplatDecor color="#00D4FF" size={35} top="-14px" right="-14px" />
      <SplatDecor color="#7CFF6B" size={38} bottom="-15px" left="-12px" />
      <SplatDecor color="#FFE066" size={32} bottom="-12px" right="-15px" />
      
      <h2 style={{
        fontSize: "24px",
        fontWeight: "900",
        textAlign: "center",
        color: "#FFE066",
        textShadow: "2px 2px 0 #000, -1px -1px 0 #000",
        marginBottom: "12px",
        fontFamily: "Inter, sans-serif",
        letterSpacing: "-1px",
      }}>
        SETTINGS
      </h2>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <SettingRow label="Training Mode" color="#FF6B9D" bgColor="rgba(255,107,157,0.15)">
          <Select value={mode} onValueChange={handleModeChange}>
            <SelectTrigger 
              className="text-white font-bold"
              style={{
                background: "rgba(255,107,157,0.25)",
                border: "2px solid #FF6B9D",
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "14px",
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
              className="text-white font-bold"
              style={{
                background: "rgba(0,212,255,0.25)",
                border: "2px solid #00D4FF",
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "14px",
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

        <SettingRow label="Target Sizes" color="#7CFF6B" bgColor="rgba(124,255,107,0.15)">
          <Popover>
            <PopoverTrigger asChild>
              <button
                className="text-white font-bold"
                style={{
                  width: "100%",
                  background: "rgba(124,255,107,0.25)",
                  border: "2px solid #7CFF6B",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  fontSize: "14px",
                  textAlign: "left",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>{selectedSizes.length === 1 
                  ? sizeOptions.find(o => o.value === selectedSizes[0])?.label 
                  : `${selectedSizes.length} sizes`}</span>
                <span style={{ opacity: 0.7 }}>▼</span>
              </button>
            </PopoverTrigger>
            <PopoverContent 
              style={{
                background: "rgba(40,35,60,0.98)",
                border: "2px solid #7CFF6B",
                borderRadius: "8px",
                padding: "8px",
                minWidth: "180px",
              }}
            >
              {sizeOptions.map((opt) => {
                const isSelected = selectedSizes.includes(opt.value);
                return (
                  <div
                    key={opt.value}
                    onClick={() => handleToggleSize(opt.value)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "6px 8px",
                      cursor: "pointer",
                      borderRadius: "4px",
                      background: isSelected ? "rgba(124,255,107,0.2)" : "transparent",
                    }}
                  >
                    <div style={{
                      width: "16px",
                      height: "16px",
                      border: `2px solid #7CFF6B`,
                      borderRadius: "3px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: isSelected ? "#7CFF6B" : "transparent",
                    }}>
                      {isSelected && <span style={{ color: "#000", fontSize: "12px", fontWeight: "bold" }}>✓</span>}
                    </div>
                    <span style={{ color: "#fff", fontSize: "14px" }}>{opt.label === "XS" ? "Extra Small" : opt.label === "S" ? "Small" : opt.label === "MS" ? "Medium-Small" : opt.label === "M" ? "Medium" : opt.label === "ML" ? "Medium-Large" : opt.label === "L" ? "Large" : "Extra Large"}</span>
                  </div>
                );
              })}
            </PopoverContent>
          </Popover>
        </SettingRow>

        <SettingRow label="Session Time" color="#FFE066" bgColor="rgba(255,224,102,0.15)">
          <Select value={sessionTime.toString()} onValueChange={handleSessionTimeChange}>
            <SelectTrigger 
              className="text-white font-bold"
              style={{
                background: "rgba(255,224,102,0.25)",
                border: "2px solid #FFE066",
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "14px",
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

        <button
          onClick={() => {
            playClick();
            if (document.fullscreenElement) {
              document.exitFullscreen();
            } else {
              document.documentElement.requestFullscreen();
            }
          }}
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "13px",
            fontWeight: "700",
            background: "linear-gradient(135deg, rgba(255,107,157,0.4) 0%, rgba(182,107,255,0.4) 100%)",
            border: "2px solid #FF6B9D",
            borderRadius: "8px",
            color: "#fff",
            cursor: "pointer",
            textShadow: "1px 1px 0 rgba(0,0,0,0.5)",
          }}
        >
          Fullscreen Mode (ESC to exit)
        </button>
      </div>

      <button
        onClick={handleToggleAdvanced}
        style={{
          width: "100%",
          marginTop: "8px",
          padding: "8px 12px",
          fontSize: "12px",
          fontWeight: "700",
          background: "linear-gradient(135deg, rgba(182,107,255,0.3) 0%, rgba(255,107,157,0.3) 100%)",
          border: "2px solid #B66BFF",
          borderRadius: "10px",
          color: "#fff",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "6px",
        }}
      >
        <span style={{ fontSize: "14px" }}>{showAdvanced ? "▼" : "▶"}</span>
        Advanced Settings
      </button>

      {showAdvanced && (
        <div style={{ 
          marginTop: "8px",
          padding: "10px",
          background: "rgba(182,107,255,0.1)",
          borderRadius: "10px",
          border: "2px solid rgba(182,107,255,0.3)",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}>
          <SettingRow label="Cursor Color (Antisuppression)" color="#B66BFF" bgColor="rgba(182,107,255,0.15)">
            <Select value={cursorColor} onValueChange={handleCursorColorChange}>
              <SelectTrigger 
                className="text-white font-bold"
                style={{
                  background: "rgba(182,107,255,0.25)",
                  border: "2px solid #B66BFF",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  fontSize: "14px",
                }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="red">Red</SelectItem>
                <SelectItem value="green">Green</SelectItem>
                <SelectItem value="cyan">Cyan</SelectItem>
              </SelectContent>
            </Select>
          </SettingRow>
          
          </div>
      )}

      <Button 
        onClick={handleStartGame} 
        style={{
          width: "100%",
          marginTop: "12px",
          padding: "12px",
          fontSize: "18px",
          fontWeight: "900",
          background: "linear-gradient(135deg, #7CFF6B 0%, #4AE33F 100%)",
          border: "3px solid #2EAE24",
          borderRadius: "12px",
          color: "#0d2a0a",
          textShadow: "1px 1px 0 rgba(255,255,255,0.4)",
          boxShadow: "0 4px 20px rgba(124,255,107,0.5)",
          cursor: "pointer",
          transition: "transform 0.15s, box-shadow 0.15s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.02)";
          e.currentTarget.style.boxShadow = "0 6px 25px rgba(124,255,107,0.7)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 4px 20px rgba(124,255,107,0.5)";
        }}
      >
        START GAME!
      </Button>

      <div style={{
        marginTop: "8px",
        padding: "8px",
        background: "rgba(0,0,0,0.4)",
        borderRadius: "10px",
        fontSize: "11px",
        color: "#ccc",
        textAlign: "center",
        lineHeight: "1.5",
      }}>
        <p style={{ margin: "0 0 2px 0" }}>Wear anaglyph glasses</p>
        <p style={{ margin: 0, color: "#FFE066", fontWeight: "600" }}>SPACE = reduce prism</p>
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
      borderRadius: "10px",
      padding: "8px 10px",
    }}>
      <Label style={{ 
        color: color, 
        fontWeight: "700", 
        fontSize: "12px",
        textShadow: "1px 1px 0 rgba(0,0,0,0.5)",
        marginBottom: "4px",
        display: "block",
      }}>
        {label}
      </Label>
      {children}
    </div>
  );
}
