import { useVisionGame, GameMode, ColorMode } from "@/lib/stores/useVisionGame";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function SettingsPanel() {
  const {
    mode,
    colorMode,
    prismDemand,
    targetScale,
    sessionTime,
    setMode,
    setColorMode,
    setPrismDemand,
    setTargetScale,
    setSessionTime,
    startGame
  } = useVisionGame();

  return (
    <div className="bg-gray-900 text-white p-6 rounded-lg w-80 space-y-6">
      <h2 className="text-xl font-bold text-center">Vision Training Settings</h2>
      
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
        <Label>Prism Demand: {prismDemand} PD</Label>
        <Slider
          value={[prismDemand]}
          onValueChange={([v]) => setPrismDemand(v)}
          min={0}
          max={20}
          step={1}
          className="py-2"
        />
      </div>

      <div className="space-y-2">
        <Label>Target Size: {(targetScale * 100).toFixed(0)}%</Label>
        <Slider
          value={[targetScale]}
          onValueChange={([v]) => setTargetScale(v)}
          min={0.5}
          max={2.0}
          step={0.1}
          className="py-2"
        />
      </div>

      <div className="space-y-2">
        <Label>Session Time: {sessionTime}s</Label>
        <Slider
          value={[sessionTime]}
          onValueChange={([v]) => setSessionTime(v)}
          min={15}
          max={180}
          step={15}
          className="py-2"
        />
      </div>

      <Button 
        onClick={startGame} 
        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3"
      >
        Start Training
      </Button>

      <div className="text-xs text-gray-400 space-y-1">
        <p>Wear your red/cyan (or red/green) glasses.</p>
        <p>Click the center of the fused target to score.</p>
      </div>
    </div>
  );
}
