import { AlertTriangle, RotateCcw, ArrowLeft } from 'lucide-react';
import { useHaptic } from '@/hooks/useHaptic';

interface ResetConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ResetConfirmModal({ isOpen, onConfirm, onCancel }: ResetConfirmModalProps) {
  const { vibrate } = useHaptic();

  if (!isOpen) return null;

  const handleConfirm = () => {
    vibrate('heavy');
    onConfirm();
  };

  const handleCancel = () => {
    vibrate('light');
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/95 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-card border border-destructive rounded-2xl p-6 animate-slide-up">
        {/* Warning Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-destructive" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-foreground text-center mb-2">
          Reiniciar RCP?
        </h2>

        {/* Message */}
        <p className="text-muted-foreground text-center mb-6">
          Tem certeza? Isso apagará <strong className="text-destructive">todos os dados</strong> desta RCP.
        </p>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={handleCancel}
            className="w-full h-14 rounded-xl bg-secondary border border-border text-foreground font-bold text-lg
                       flex items-center justify-center gap-2 touch-target
                       active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar à RCP
          </button>

          <button
            onClick={handleConfirm}
            className="w-full h-14 rounded-xl bg-destructive text-destructive-foreground font-bold text-lg
                       flex items-center justify-center gap-2 touch-target
                       active:scale-95 transition-transform"
          >
            <RotateCcw className="w-5 h-5" />
            Sim, Reiniciar
          </button>
        </div>
      </div>
    </div>
  );
}
