import { Heart } from 'lucide-react';
import { useHaptic } from '@/hooks/useHaptic';
import { useAudio } from '@/hooks/useAudio';

interface StartScreenProps {
  onStart: (witnessed: boolean | null) => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  const { vibrate } = useHaptic();
  const { playSound } = useAudio();

  const handleStart = (witnessed: boolean | null) => {
    vibrate('heavy');
    playSound('click');
    onStart(witnessed);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
      {/* Logo/Title */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-emergency-red/20 mb-6 glow-red">
          <Heart className="w-14 h-14 text-emergency-red" strokeWidth={2.5} />
        </div>
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
          RCP Timer
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Cronômetro para Ressuscitação
        </p>
      </div>

      {/* Main Start Button */}
      <button
        onClick={() => handleStart(null)}
        className="w-full max-w-sm h-32 rounded-2xl bg-emergency-red text-foreground font-bold text-2xl 
                   touch-target-xl active:scale-95 transition-transform duration-100
                   glow-red pulse-urgent flex flex-col items-center justify-center gap-2"
      >
        <Heart className="w-10 h-10" />
        INICIAR PCR
      </button>

      {/* Optional: Witnessed/Not Witnessed */}
      <div className="mt-8 w-full max-w-sm">
        <p className="text-center text-muted-foreground text-sm mb-4">
          Ou especifique o tipo:
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => handleStart(true)}
            className="flex-1 h-16 rounded-xl bg-secondary border border-border text-foreground font-semibold
                       touch-target active:scale-95 transition-transform duration-100"
          >
            Presenciada
          </button>
          <button
            onClick={() => handleStart(false)}
            className="flex-1 h-16 rounded-xl bg-secondary border border-border text-foreground font-semibold
                       touch-target active:scale-95 transition-transform duration-100"
          >
            Não Presenciada
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-auto pt-12 text-center">
        <p className="text-muted-foreground text-xs">
          Tela permanece ativa • Dados salvos localmente
        </p>
      </div>
    </div>
  );
}
