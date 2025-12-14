import { Copy, X, Check } from 'lucide-react';
import { useState } from 'react';
import { useHaptic } from '@/hooks/useHaptic';

interface HandoverModalProps {
  isOpen: boolean;
  report: string;
  onClose: () => void;
  onReset: () => void;
}

export function HandoverModal({ isOpen, report, onClose, onReset }: HandoverModalProps) {
  const [copied, setCopied] = useState(false);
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

  const handleReset = () => {
    vibrate('heavy');
    onReset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/95 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-4 animate-slide-up max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foreground">
            Relatório de Passagem
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <X className="w-6 h-6 text-muted-foreground" />
          </button>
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
            onClick={handleReset}
            className="w-full h-14 rounded-xl bg-destructive text-destructive-foreground font-bold text-lg
                       flex items-center justify-center gap-2 touch-target
                       active:scale-95 transition-transform"
          >
            Finalizar e Limpar Dados
          </button>
        </div>
      </div>
    </div>
  );
}
