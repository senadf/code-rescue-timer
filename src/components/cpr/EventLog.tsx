import { CPREvent } from '@/hooks/useCPRState';
import { 
  Heart, 
  Zap, 
  XCircle, 
  Syringe, 
  Pill, 
  Activity, 
  Wind,
  Clock,
  Droplets
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface EventLogProps {
  events: CPREvent[];
  startTime: number | null;
}

const eventIcons: Record<CPREvent['type'], React.ReactNode> = {
  start: <Heart className="w-4 h-4" />,
  cycle_end: <Clock className="w-4 h-4" />,
  shock: <Zap className="w-4 h-4" />,
  no_shock: <XCircle className="w-4 h-4" />,
  adrenaline: <Syringe className="w-4 h-4" />,
  amiodarone: <Pill className="w-4 h-4" />,
  iv_access: <Activity className="w-4 h-4" />,
  airway: <Wind className="w-4 h-4" />,
  hgt: <Droplets className="w-4 h-4" />,
  custom: <Clock className="w-4 h-4" />,
};

const eventColors: Record<CPREvent['type'], string> = {
  start: 'text-emergency-red bg-emergency-red/20',
  cycle_end: 'text-cycle-cyan bg-cycle-cyan/20',
  shock: 'text-warning-amber bg-warning-amber/20',
  no_shock: 'text-muted-foreground bg-muted',
  adrenaline: 'text-success-green bg-success-green/20',
  amiodarone: 'text-adrenaline-purple bg-adrenaline-purple/20',
  iv_access: 'text-cycle-cyan bg-cycle-cyan/20',
  airway: 'text-cycle-cyan bg-cycle-cyan/20',
  hgt: 'text-warning-amber bg-warning-amber/20',
  custom: 'text-muted-foreground bg-muted',
};

export function EventLog({ events, startTime }: EventLogProps) {
  if (events.length === 0) return null;

  const formatElapsed = (timestamp: number) => {
    if (!startTime) return '00:00';
    const elapsed = Math.floor((timestamp - startTime) / 1000);
    const min = Math.floor(elapsed / 60);
    const sec = elapsed % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-1">
        Log de Eventos
      </h3>
      <div className="max-h-40 overflow-y-auto custom-scrollbar bg-secondary/30 rounded-xl p-2 space-y-1">
        {[...events].reverse().map((event) => (
          <div
            key={event.id}
            className="flex items-center gap-2 p-2 rounded-lg bg-background/50"
          >
            <div className={cn(
              "flex items-center justify-center w-7 h-7 rounded-full",
              eventColors[event.type]
            )}>
              {eventIcons[event.type]}
            </div>
            <span className="font-mono-timer text-sm text-muted-foreground w-12">
              {formatElapsed(event.timestamp)}
            </span>
            <span className="text-sm text-foreground flex-1 truncate">
              {event.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
