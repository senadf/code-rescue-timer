import { Copy, Check, ArrowLeft, StopCircle } from 'lucide-react';
import { useState } from 'react';
import { useHaptic } from '@/hooks/useHaptic';

interface HandoverModalProps {
  isOpen: boolean;
  report: string;
  onClose: () => void;
  onFinalize: () => void;
}

export function HandoverModal({ isOpen, report, onClose, onFinalize }: HandoverModalProps) {
  const [copied, setCopied] = useState(false);
  const [showFinalizeConfirm, setShowFinalizeConfirm] = useState(false);
  const { vibrate } = useHaptic();

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      vibrate('success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleBack = () => {
    vibrate('light');
    setShowFinalizeConfirm(false);
    onClose();
  };

  const handleFinalizeClick = () => {
    vibrate('medium');
    setShowFinalizeConfirm(true);
  };

  const handleFinalizeConfirm = () => {
    vibrate('heavy');
    setShowFinalizeConfirm(false);
    onFinalize();
  };

  // Confirmation sub-screen
  if (showFinalizeConfirm) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/95 backdrop-blur-sm animate-fade-in">
        <div className="w-full max-w-sm bg-card border border-destructive rounded-2xl p-6 animate-slide-up">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center">
              <StopCircle className="w-8 h-8 text-destructive" />
            </div>
          </div>

          <h2 className="text-xl font-bold text-foreground text-center mb-2">
            Finalizar PCR?
          </h2>

          <p className="text-muted-foreground text-center mb-6">
            Isso irá <strong className="text-destructive">parar o cronômetro</strong> e limpar todos os dados.
          </p>

          <div className="space-y-3">
            <button
              onClick={() => setShowFinalizeConfirm(false)}
              className="w-full h-14 rounded-xl bg-secondary border border-border text-foreground font-bold text-lg
                         flex items-center justify-center gap-2 touch-target
                         active:scale-95 transition-transform"
            >
              <ArrowLeft className="w-5 h-5" />
              Voltar
            </button>

            <button
              onClick={handleFinalizeConfirm}
              className="w-full h-14 rounded-xl bg-destructive text-destructive-foreground font-bold text-lg
                         flex items-center justify-center gap-2 touch-target
                         active:scale-95 transition-transform"
            >
              <StopCircle className="w-5 h-5" />
              Sim, Finalizar PCR
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/95 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-4 animate-slide-up max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="mb-4">
          <h2 className="text-xl font-bold text-foreground">
            Relatório de Passagem
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            O cronômetro continua rodando
          </p>
        </div>

        {/* Report Content */}
        <div className="flex-1 overflow-y-auto mb-4 custom-scrollbar">
          <pre className="text-sm text-foreground whitespace-pre-wrap font-mono bg-secondary/50 rounded-xl p-4">
            {report}
          </pre>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={handleCopy}
            className="w-full h-14 rounded-xl bg-cycle-cyan text-background font-bold text-lg
                       flex items-center justify-center gap-2 touch-target
                       active:scale-95 transition-transform"
          >
            {copied ? (
              <>
                <Check className="w-5 h-5" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                Copiar Relatório
              </>
            )}
          </button>

          <button
            onClick={handleBack}
            className="w-full h-14 rounded-xl bg-secondary border border-border text-foreground font-bold text-lg
                       flex items-center justify-center gap-2 touch-target
                       active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar à PCR
          </button>

          <button
            onClick={handleFinalizeClick}
            className="w-full h-12 rounded-xl bg-destructive/20 border border-destructive text-destructive font-semibold
                       flex items-center justify-center gap-2 touch-target
                       active:scale-95 transition-transform"
          >
            <StopCircle className="w-4 h-4" />
            Finalizar PCR
          </button>
        </div>
      </div>
    </div>
  );
}
