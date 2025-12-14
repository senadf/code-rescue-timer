import { Clock } from 'lucide-react';

interface TotalTimerProps {
  elapsed: number;
  cycle: number;
}

export function TotalTimer({ elapsed, cycle }: TotalTimerProps) {
  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  const timeString = hours > 0
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-secondary/50 rounded-xl border border-border">
      <div className="flex items-center gap-2">
        <Clock className="w-5 h-5 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Tempo Total</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="font-mono-timer text-2xl text-foreground tabular-nums">
          {timeString}
        </span>
        <div className="px-2 py-1 bg-muted rounded-lg">
          <span className="text-xs text-muted-foreground">Ciclo </span>
          <span className="text-sm font-bold text-foreground">{cycle}</span>
        </div>
      </div>
    </div>
  );
}
