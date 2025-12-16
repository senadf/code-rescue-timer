import { useEffect, useState } from 'react';
import { Syringe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useHaptic } from '@/hooks/useHaptic';
import { useAudio } from '@/hooks/useAudio';

interface AdrenalineButtonProps {
  lastAdminTime: number | null;
  onAdminister: () => void;
  count: number;
}

const COOLDOWN_SECONDS = 180; // 3 minutes

export function AdrenalineButton({ lastAdminTime, onAdminister, count }: AdrenalineButtonProps) {
  const [secondsSince, setSecondsSince] = useState<number | null>(null);
  const { vibrate } = useHaptic();
  const { playSound } = useAudio();

  useEffect(() => {
    if (!lastAdminTime) {
      setSecondsSince(null);
      return;
    }

    const update = () => {
      const elapsed = Math.floor((Date.now() - lastAdminTime) / 1000);
      setSecondsSince(elapsed);
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [lastAdminTime]);

  const isReady = secondsSince === null || secondsSince >= COOLDOWN_SECONDS;
  const progress = secondsSince !== null 
    ? Math.min((secondsSince / COOLDOWN_SECONDS) * 100, 100) 
    : 100;

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${String(sec).padStart(2, '0')}`;
  };

  const handleClick = () => {
    vibrate('success');
    playSound('success');
    onAdminister();
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "relative w-full rounded-xl font-bold text-lg transition-all duration-200",
        "flex flex-col items-center justify-center overflow-hidden touch-target-xl",
        "active:scale-95",
        isReady 
          ? "bg-success-green text-foreground h-20" 
          : "bg-warning-amber/20 text-warning-amber border-2 border-warning-amber h-20",
        // Pulse animation only when ready AND has been used before
        isReady && count > 0 && "pulse-ready"
      )}
    >
      {/* Progress bar for cooldown */}
      {!isReady && (
        <div 
          className="absolute inset-0 bg-warning-amber/30 transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      )}

      {/* Centered text content with icon positioned nearby */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="flex items-center">
          <Syringe className="w-6 h-6 mr-2" />
          <span>
            {isReady ? 'ADRENALINA' : `Aguardar ${formatTime(COOLDOWN_SECONDS - (secondsSince || 0))}`}
          </span>
        </div>
        {count > 0 && (
          <span className="text-xs opacity-80 pl-8">
            {count}mg administrado{count > 1 ? 's' : ''}
          </span>
        )}
        {/* Last adrenaline time - shown below with spacing */}
        {isReady && secondsSince !== null && (
          <span className="text-xs opacity-80 mt-1 pl-8">
            Última há {formatTime(secondsSince)}
          </span>
        )}
      </div>
    </button>
  );
}
