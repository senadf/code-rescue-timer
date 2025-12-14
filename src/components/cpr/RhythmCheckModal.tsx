import { Zap, X } from 'lucide-react';
import { useHaptic } from '@/hooks/useHaptic';
import { useAudio } from '@/hooks/useAudio';
import { useEffect } from 'react';

interface RhythmCheckModalProps {
  isOpen: boolean;
  onClose: (wasShock: boolean) => void;
}

export function RhythmCheckModal({ isOpen, onClose }: RhythmCheckModalProps) {
  const { vibrate, stop: stopVibrate } = useHaptic();
  const { stopAlarm } = useAudio();

  useEffect(() => {
    if (isOpen) {
      vibrate('alarm');
    }
    return () => {
      stopVibrate();
    };
  }, [isOpen, vibrate, stopVibrate]);

  if (!isOpen) return null;

  const handleChoice = (wasShock: boolean) => {
    stopVibrate();
    stopAlarm();
    vibrate(wasShock ? 'heavy' : 'medium');
    onClose(wasShock);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/95 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-card border-2 border-emergency-red rounded-2xl p-6 animate-slide-up glow-red">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emergency-red/20 mb-4 flash-critical">
            <Zap className="w-10 h-10 text-emergency-red" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">
            CHECAR RITMO
          </h2>
          <p className="text-muted-foreground mt-2">
            Ritmo chocável detectado?
          </p>
        </div>

        {/* Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => handleChoice(true)}
            className="w-full h-20 rounded-xl bg-warning-amber text-background font-bold text-xl
                       flex items-center justify-center gap-3 touch-target-xl
                       active:scale-95 transition-transform glow-amber"
          >
            <Zap className="w-8 h-8" />
            SIM - CHOQUE
          </button>
          
          <button
            onClick={() => handleChoice(false)}
            className="w-full h-20 rounded-xl bg-secondary border-2 border-border text-foreground font-bold text-xl
                       flex items-center justify-center gap-3 touch-target-xl
                       active:scale-95 transition-transform"
          >
            <X className="w-8 h-8" />
            NÃO - CONTINUAR RCP
          </button>
        </div>

        <p className="text-center text-muted-foreground text-sm mt-4">
          O ciclo reiniciará automaticamente
        </p>
      </div>
    </div>
  );
}
