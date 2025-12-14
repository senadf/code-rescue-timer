import { Activity, Wind, Pill } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useHaptic } from '@/hooks/useHaptic';
import { useAudio } from '@/hooks/useAudio';

interface QuickActionsProps {
  onProcedure: (type: 'iv_access' | 'airway', label: string) => void;
  onAmiodarone: (dose: number) => void;
}

export function QuickActions({ onProcedure, onAmiodarone }: QuickActionsProps) {
  const [ivObtained, setIvObtained] = useState(false);
  const [airwayObtained, setAirwayObtained] = useState(false);
  const { vibrate } = useHaptic();
  const { playSound } = useAudio();

  const handleAction = (action: () => void) => {
    vibrate('medium');
    playSound('click');
    action();
  };

  return (
    <div className="grid grid-cols-3 gap-2">
      {/* IV Access */}
      <button
        onClick={() => handleAction(() => {
          if (!ivObtained) {
            setIvObtained(true);
            onProcedure('iv_access', 'Acesso Venoso/IO Obtido');
          }
        })}
        disabled={ivObtained}
        className={cn(
          "h-16 rounded-xl flex flex-col items-center justify-center gap-1 transition-all",
          "text-sm font-semibold touch-target active:scale-95",
          ivObtained 
            ? "bg-success-green/20 text-success-green border border-success-green" 
            : "bg-secondary border border-border text-foreground"
        )}
      >
        <Activity className="w-5 h-5" />
        <span className="text-xs">
          {ivObtained ? '✓ IV/IO' : 'IV/IO'}
        </span>
      </button>

      {/* Airway */}
      <button
        onClick={() => handleAction(() => {
          if (!airwayObtained) {
            setAirwayObtained(true);
            onProcedure('airway', 'Via Aérea Avançada');
          }
        })}
        disabled={airwayObtained}
        className={cn(
          "h-16 rounded-xl flex flex-col items-center justify-center gap-1 transition-all",
          "text-sm font-semibold touch-target active:scale-95",
          airwayObtained 
            ? "bg-success-green/20 text-success-green border border-success-green" 
            : "bg-secondary border border-border text-foreground"
        )}
      >
        <Wind className="w-5 h-5" />
        <span className="text-xs">
          {airwayObtained ? '✓ VAA' : 'VAA'}
        </span>
      </button>

      {/* Amiodarone */}
      <button
        onClick={() => handleAction(() => onAmiodarone(300))}
        className={cn(
          "h-16 rounded-xl flex flex-col items-center justify-center gap-1 transition-all",
          "text-sm font-semibold touch-target active:scale-95",
          "bg-adrenaline-purple/20 text-adrenaline-purple border border-adrenaline-purple"
        )}
      >
        <Pill className="w-5 h-5" />
        <span className="text-xs">Amiodarona</span>
      </button>
    </div>
  );
}
