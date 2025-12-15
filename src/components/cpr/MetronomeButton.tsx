import { Activity, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetronomeButtonProps {
  isPlaying: boolean;
  isMuted: boolean;
  bpm: number;
  onToggle: () => void;
  onToggleMute: () => void;
}

export function MetronomeButton({ 
  isPlaying, 
  isMuted, 
  bpm, 
  onToggle, 
  onToggleMute 
}: MetronomeButtonProps) {
  return (
    <div className="flex gap-2">
      <button
        onClick={onToggle}
        className={cn(
          "flex-1 h-12 rounded-xl font-semibold flex items-center justify-center gap-2 touch-target",
          "active:scale-95 transition-all",
          isPlaying 
            ? "bg-cycle-cyan text-background glow-cyan" 
            : "bg-secondary border border-border text-muted-foreground"
        )}
      >
        <Activity className={cn("w-5 h-5", isPlaying && "animate-pulse")} />
        <span>{isPlaying ? `${bpm} BPM` : "Metrônomo"}</span>
      </button>
      
      {isPlaying && (
        <button
          onClick={onToggleMute}
          className={cn(
            "h-12 w-12 rounded-xl flex items-center justify-center touch-target",
            "active:scale-95 transition-all",
            isMuted 
              ? "bg-destructive/20 border border-destructive text-destructive" 
              : "bg-secondary border border-border text-foreground"
          )}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      )}
    </div>
  );
}
