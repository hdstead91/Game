import { useVisionGame, GameMode, ColorMode } from "@/lib/stores/useVisionGame";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
    <div className="bg-gray-900 text-white p-6 rounded-lg w-72 space-y-5">
      <h2 className="text-xl font-bold text-center">Settings</h2>
      
      <div className="space-y-2">
        <Label>Training Mode</Label>
        <Select value={mode} onValueChange={(v) => setMode(v as GameMode)}>
          <SelectTrigger className="bg-gray-800 border-gray-700">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="convergence">Convergence</SelectItem>
            <SelectItem value="divergence">Divergence</SelectItem>
            <SelectItem value="jump">Jump</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Color Mode</Label>
        <Select value={colorMode} onValueChange={(v) => setColorMode(v as ColorMode)}>
          <SelectTrigger className="bg-gray-800 border-gray-700">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="red-cyan">Red / Cyan</SelectItem>
            <SelectItem value="red-green">Red / Green</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Target Size</Label>
        <Select value={targetScale.toString()} onValueChange={(v) => setTargetScale(parseFloat(v))}>
          <SelectTrigger className="bg-gray-800 border-gray-700">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0.8">Small</SelectItem>
            <SelectItem value="1.0">Medium</SelectItem>
            <SelectItem value="1.2">Large</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Session Time</Label>
        <Select value={sessionTime.toString()} onValueChange={(v) => setSessionTime(parseInt(v))}>
          <SelectTrigger className="bg-gray-800 border-gray-700">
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
      </div>

      <Button 
        onClick={startGame} 
        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 mt-4"
      >
        Start Game
      </Button>

      <div className="text-xs text-gray-400 space-y-1 pt-2 border-t border-gray-700">
        <p>Wear red/cyan or red/green glasses.</p>
        <p>Click the fused target to score.</p>
        <p>Press SPACE to reduce prism demand.</p>
      </div>
    </div>
  );
}
