import { Activity, Wind, Pill, Droplets } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useHaptic } from '@/hooks/useHaptic';
import { useAudio } from '@/hooks/useAudio';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface QuickActionsProps {
  onProcedure: (type: 'iv_access' | 'airway', label: string) => void;
  onAmiodarone: (dose: number) => void;
  onHGT: (value: number) => void;
}

export function QuickActions({ onProcedure, onAmiodarone, onHGT }: QuickActionsProps) {
  const [ivObtained, setIvObtained] = useState(false);
  const [airwayObtained, setAirwayObtained] = useState(false);
  const [lastHGT, setLastHGT] = useState<number | null>(null);
  const [showHGTDialog, setShowHGTDialog] = useState(false);
  const [hgtInput, setHgtInput] = useState('');
  const { vibrate } = useHaptic();
  const { playSound } = useAudio();

  const handleAction = (action: () => void) => {
    vibrate('medium');
    playSound('click');
    action();
  };

  const handleHGTConfirm = () => {
    const value = parseInt(hgtInput, 10);
    if (value >= 10 && value <= 999) {
      onHGT(value);
      setLastHGT(value);
      setShowHGTDialog(false);
      setHgtInput('');
      playSound('success');
    }
  };

  return (
    <>
      <div className="grid grid-cols-4 gap-2">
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

        {/* HGT */}
        <button
          onClick={() => handleAction(() => {
            setHgtInput('');
            setShowHGTDialog(true);
          })}
          className={cn(
            "h-16 rounded-xl flex flex-col items-center justify-center gap-1 transition-all",
            "text-sm font-semibold touch-target active:scale-95",
            lastHGT !== null
              ? "bg-success-green/20 text-success-green border border-success-green"
              : "bg-secondary border border-border text-foreground"
          )}
        >
          <Droplets className="w-5 h-5" />
          <span className="text-xs">
            {lastHGT !== null ? `${lastHGT}` : 'HGT'}
          </span>
        </button>
      </div>

      {/* HGT Input Dialog */}
      <Dialog open={showHGTDialog} onOpenChange={setShowHGTDialog}>
        <DialogContent className="max-w-[280px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-center text-lg">HGT</DialogTitle>
            <DialogDescription className="text-center">
              Insira o valor da glicemia
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center gap-2 py-2">
            <input
              type="number"
              inputMode="numeric"
              autoFocus
              value={hgtInput}
              onChange={(e) => {
                const v = e.target.value.slice(0, 3);
                setHgtInput(v);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleHGTConfirm();
              }}
              placeholder="---"
              className="w-24 h-14 text-center text-3xl font-bold bg-secondary border border-border rounded-xl 
                         text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <span className="text-sm text-muted-foreground font-medium">mg/dL</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowHGTDialog(false)}
              className="flex-1 h-12 rounded-xl bg-secondary border border-border text-foreground font-semibold
                         active:scale-95 transition-transform"
            >
              Cancelar
            </button>
            <button
              onClick={handleHGTConfirm}
              disabled={!hgtInput || parseInt(hgtInput, 10) < 10}
              className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground font-semibold
                         active:scale-95 transition-transform disabled:opacity-40"
            >
              Confirmar
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
