import { Clock, Zap } from 'lucide-react';

interface TotalTimerProps {
  elapsed: number;
  cycle: number;
  shockCount: number;
}

export function TotalTimer({ elapsed, cycle, shockCount }: TotalTimerProps) {
  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  const timeString = hours > 0
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="flex items-center justify-between px-2 sm:px-4 py-3 bg-secondary/50 rounded-xl border border-border">
      <div className="flex items-center gap-2">
        <Clock className="w-5 h-5 text-muted-foreground flex-shrink-0" />
        <span className="text-sm text-muted-foreground hidden min-[360px]:block">Tempo Total</span>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="font-mono-timer text-xl sm:text-2xl text-foreground tabular-nums">
          {timeString}
        </span>
        <div className="px-2 py-1 bg-muted rounded-lg flex items-center gap-1 flex-shrink-0 whitespace-nowrap">
          <span className="text-xs text-muted-foreground">Ciclo</span>
          <span className="text-sm font-bold text-foreground">{cycle}</span>
        </div>
        {shockCount > 0 && (
          <div className="flex items-center gap-1 px-2 py-1 bg-warning-amber/20 rounded-lg flex-shrink-0">
            <Zap className="w-3 h-3 text-warning-amber" />
            <span className="text-sm font-bold text-warning-amber">{shockCount}</span>
          </div>
        )}
      </div>
    </div>
  );
}
