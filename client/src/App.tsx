import { useEffect } from "react";
import { useVisionGame } from "./lib/stores/useVisionGame";
import { useAudio } from "./lib/stores/useAudio";
import { VisionCanvas } from "./components/game/VisionCanvas";
import { SettingsPanel } from "./components/game/SettingsPanel";
import { SplatterBackground } from "./components/game/SplatterBackground";
import { SplatterTitle } from "./components/game/SplatterTitle";
import "@fontsource/inter";

function App() {
  const { phase } = useVisionGame();
  const { setHitSounds, setMissSound, setSuccessSound, setClickSound } = useAudio();

  useEffect(() => {
    const hitSoundsToLoad = [
      new Audio("/sounds/hit.mp3"),
      new Audio("/sounds/hit.mp3"),
      new Audio("/sounds/hit.mp3"),
    ];
    hitSoundsToLoad.forEach(sound => { sound.volume = 0.5; });
    setHitSounds(hitSoundsToLoad);

    const missSound = new Audio("/sounds/hit.mp3");
    missSound.volume = 0.3;
    missSound.playbackRate = 0.6;
    setMissSound(missSound);

    const successSound = new Audio("/sounds/success.mp3");
    successSound.volume = 0.5;
    setSuccessSound(successSound);

    const clickSound = new Audio("/sounds/hit.mp3");
    clickSound.volume = 0.2;
    setClickSound(clickSound);
  }, [setHitSounds, setMissSound, setSuccessSound, setClickSound]);

  return (
    <div 
      style={{ 
        width: '100vw', 
        height: '100vh', 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '24px',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #1a1a2e 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {phase === "menu" && <SplatterBackground />}
      
      {phase === "menu" && <SplatterTitle />}

      {phase === "menu" && (
        <div style={{ 
          display: 'flex', 
          gap: '30px', 
          alignItems: 'center',
          zIndex: 10,
        }}>
          <div style={{
            width: 700,
            height: 500,
            background: 'linear-gradient(135deg, rgba(200,200,200,0.9) 0%, rgba(180,180,180,0.9) 100%)',
            border: '4px solid #FF6B9D',
            borderRadius: '24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 40px rgba(255,107,157,0.3)',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <PreviewSplats />
            <div style={{ 
              textAlign: 'center', 
              color: '#333',
              fontFamily: 'Inter, sans-serif',
              position: 'relative',
              zIndex: 5,
              background: 'rgba(255,255,255,0.85)',
              padding: '30px 40px',
              borderRadius: '20px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            }}>
              <p style={{ 
                fontSize: '28px', 
                fontWeight: '700',
                marginBottom: '12px',
                color: '#2a2a4a',
              }}>
                Ready to Train Your Vision?
              </p>
              <p style={{ 
                fontSize: '18px', 
                opacity: 0.8,
                color: '#555',
              }}>
                Put on your anaglyph glasses and hit Start!
              </p>
            </div>
          </div>
          <SettingsPanel />
        </div>
      )}

      {(phase === "playing" || phase === "ended") && (
        <VisionCanvas />
      )}
    </div>
  );
}

function PreviewSplats() {
  const colors = ["#FF6B9D", "#00D4FF", "#7CFF6B", "#FFE066", "#FF6B6B", "#B66BFF"];
  const splats = [
    { x: "15%", y: "20%", size: 80, color: colors[0], opacity: 0.4 },
    { x: "75%", y: "15%", size: 100, color: colors[1], opacity: 0.35 },
    { x: "85%", y: "70%", size: 90, color: colors[2], opacity: 0.4 },
    { x: "20%", y: "75%", size: 70, color: colors[3], opacity: 0.35 },
    { x: "50%", y: "85%", size: 60, color: colors[4], opacity: 0.3 },
    { x: "10%", y: "50%", size: 50, color: colors[5], opacity: 0.35 },
    { x: "90%", y: "40%", size: 55, color: colors[0], opacity: 0.3 },
  ];

  return (
    <>
      {splats.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            opacity: s.opacity,
            transform: "translate(-50%, -50%)",
          }}
        >
          <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
            <circle cx="50" cy="50" r="45" fill={s.color} />
            <circle cx="30" cy="30" r="18" fill={s.color} />
            <circle cx="75" cy="35" r="14" fill={s.color} />
            <circle cx="70" cy="75" r="16" fill={s.color} />
          </svg>
        </div>
      ))}
    </>
  );
}

export default App;
