import { useEffect, useRef } from 'react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CycleTimerProps {
  timeRemaining: number;
  maxTime: number;
  onWarning: () => void;
  onComplete: () => void;
  isActive: boolean;
  isMuted?: boolean;
  onToggleMute?: () => void;
  onRestartCycle?: () => void;
}

export function CycleTimer({ timeRemaining, maxTime, onWarning, onComplete, isActive, isMuted, onToggleMute, onRestartCycle }: CycleTimerProps) {
  const hasWarned = useRef(false);
  const hasCompleted = useRef(false);
  const lastTimeRef = useRef(timeRemaining);

  useEffect(() => {
    // Reset refs when cycle restarts
    if (timeRemaining > lastTimeRef.current) {
      hasWarned.current = false;
      hasCompleted.current = false;
    }
    lastTimeRef.current = timeRemaining;

    if (!isActive) return;

    // Warning at 10 seconds remaining
    if (timeRemaining <= 10 && timeRemaining > 0 && !hasWarned.current) {
      hasWarned.current = true;
      onWarning();
    }

    // Complete at 0
    if (timeRemaining <= 0 && !hasCompleted.current) {
      hasCompleted.current = true;
      onComplete();
    }
  }, [timeRemaining, isActive, onWarning, onComplete]);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const progress = ((maxTime - timeRemaining) / maxTime) * 100;

  // Color states
  const isWarning = timeRemaining <= 10 && timeRemaining > 0;
  const isCritical = timeRemaining <= 0;

  const progressColor = isCritical 
    ? 'stroke-timer-critical' 
    : isWarning 
      ? 'stroke-timer-warning' 
      : 'stroke-cycle-cyan';

  const textColor = isCritical 
    ? 'text-timer-critical' 
    : isWarning 
      ? 'text-timer-warning' 
      : 'text-cycle-cyan';

  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className={cn(
      "relative flex items-center justify-center",
      isCritical && "flash-critical rounded-full"
    )}>
      {/* SVG Progress Ring */}
      <svg className="w-64 h-64 transform -rotate-90" viewBox="0 0 200 200">
        {/* Background circle */}
        <circle
          cx="100"
          cy="100"
          r="90"
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="8"
        />
        {/* Progress circle with glow effect */}
        <circle
          cx="100"
          cy="100"
          r="90"
          fill="none"
          className={cn(
            "transition-all duration-300",
            progressColor
          )}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            filter: 'drop-shadow(0 0 6px currentColor)',
          }}
        />
      </svg>

      {/* Timer Display */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm text-muted-foreground uppercase tracking-widest">
            Ciclo
          </span>
          {onRestartCycle && (
            <button
              onClick={onRestartCycle}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
              title="Reiniciar ciclo"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
        <span className={cn(
          "font-mono-timer text-timer-xl tabular-nums transition-colors duration-200",
          textColor,
          isCritical && "animate-pulse"
        )}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
        
        {/* Audio mute toggle icon */}
        {onToggleMute && (
          <button
            onClick={onToggleMute}
            className="mt-2 p-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>
        )}
        
        {isWarning && !isCritical && (
          <span className="text-warning-amber text-sm font-semibold mt-2 animate-pulse">
            PREPARAR TROCA
          </span>
        )}
        {isCritical && (
          <span className="text-emergency-red text-lg font-bold mt-2 animate-pulse">
            CHECAR RITMO!
          </span>
        )}
      </div>
    </div>
  );
}
