import { useVisionGame } from "@/lib/stores/useVisionGame";
import { Button } from "@/components/ui/button";

export function GameOverScreen() {
  const { score, hits, misses, maxPrismDemand, resetGame } = useVisionGame();
  
  const accuracy = hits + misses > 0 
    ? ((hits / (hits + misses)) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="bg-gray-900 text-white p-8 rounded-lg text-center space-y-6 min-w-[320px]">
      <h2 className="text-2xl font-bold">Session Complete!</h2>
      
      <div className="space-y-3">
        <div className="text-4xl font-bold text-green-400">{score}</div>
        <div className="text-gray-400">Final Score</div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-center">
        <div>
          <div className="text-2xl font-bold text-green-500">{hits}</div>
          <div className="text-sm text-gray-400">Hits</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-red-500">{misses}</div>
          <div className="text-sm text-gray-400">Misses</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-blue-400">{accuracy}%</div>
          <div className="text-sm text-gray-400">Accuracy</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-purple-400">{maxPrismDemand} PD</div>
          <div className="text-sm text-gray-400">Best Level</div>
        </div>
      </div>

      <Button 
        onClick={resetGame}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3"
      >
        Play Again
      </Button>
    </div>
  );
}
