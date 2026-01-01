import { useEffect } from "react";
import { useVisionGame } from "./lib/stores/useVisionGame";
import { useAudio } from "./lib/stores/useAudio";
import { VisionCanvas } from "./components/game/VisionCanvas";
import { SettingsPanel } from "./components/game/SettingsPanel";
import { GameOverScreen } from "./components/game/GameOverScreen";
import "@fontsource/inter";

function App() {
  const { phase } = useVisionGame();
  const { setHitSound, setSuccessSound } = useAudio();

  useEffect(() => {
    const hitSound = new Audio("/sounds/hit.mp3");
    hitSound.volume = 0.5;
    setHitSound(hitSound);

    const successSound = new Audio("/sounds/success.mp3");
    successSound.volume = 0.5;
    setSuccessSound(successSound);
  }, [setHitSound, setSuccessSound]);

  return (
    <div 
      style={{ 
        width: '100vw', 
        height: '100vh', 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        backgroundColor: '#1a1a2e',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <h1 style={{ 
        color: 'white', 
        fontSize: '28px', 
        fontWeight: 'bold',
        fontFamily: 'Inter, sans-serif',
        margin: 0
      }}>
        Vision Training - Dichoptic Target Practice
      </h1>

      {phase === "menu" && (
        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          <div style={{
            width: 800,
            height: 600,
            backgroundColor: '#c8c8c8',
            border: '2px solid #333',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div style={{ 
              textAlign: 'center', 
              color: '#333',
              fontFamily: 'Inter, sans-serif'
            }}>
              <p style={{ fontSize: '24px', marginBottom: '10px' }}>
                Configure settings and click Start Training
              </p>
              <p style={{ fontSize: '16px', opacity: 0.7 }}>
                Wear red/cyan or red/green anaglyph glasses
              </p>
            </div>
          </div>
          <SettingsPanel />
        </div>
      )}

      {phase === "playing" && (
        <VisionCanvas />
      )}

      {phase === "ended" && (
        <GameOverScreen />
      )}
    </div>
  );
}

export default App;
