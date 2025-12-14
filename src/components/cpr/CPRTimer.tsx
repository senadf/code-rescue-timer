import { useEffect, useState, useCallback } from 'react';
import { FileText, Square } from 'lucide-react';
import { useCPRState } from '@/hooks/useCPRState';
import { useWakeLock } from '@/hooks/useWakeLock';
import { useHaptic } from '@/hooks/useHaptic';
import { useAudio } from '@/hooks/useAudio';
import { StartScreen } from './StartScreen';
import { CycleTimer } from './CycleTimer';
import { TotalTimer } from './TotalTimer';
import { AdrenalineButton } from './AdrenalineButton';
import { QuickActions } from './QuickActions';
import { EventLog } from './EventLog';
import { RhythmCheckModal } from './RhythmCheckModal';
import { HandoverModal } from './HandoverModal';

export function CPRTimer() {
  const {
    state,
    startCPR,
    endCycle,
    administerAdrenaline,
    administerAmiodarone,
    recordProcedure,
    stopCPR,
    resetCPR,
    generateReport,
    CYCLE_DURATION,
  } = useCPRState();

  const { requestWakeLock, releaseWakeLock } = useWakeLock();
  const { vibrate } = useHaptic();
  const { playSound, startAlarm, stopAlarm } = useAudio();

  const [showRhythmModal, setShowRhythmModal] = useState(false);
  const [showHandoverModal, setShowHandoverModal] = useState(false);

  // Manage wake lock based on CPR state
  useEffect(() => {
    if (state.isActive) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
  }, [state.isActive, requestWakeLock, releaseWakeLock]);

  const handleStart = (witnessed: boolean | null) => {
    startCPR(witnessed);
    playSound('click');
  };

  const handleCycleWarning = useCallback(() => {
    playSound('warning');
    vibrate('warning');
  }, [playSound, vibrate]);

  const handleCycleComplete = useCallback(() => {
    startAlarm();
    vibrate('alarm');
    setShowRhythmModal(true);
  }, [startAlarm, vibrate]);

  const handleRhythmChoice = (wasShock: boolean) => {
    stopAlarm();
    endCycle(wasShock);
    setShowRhythmModal(false);
    playSound('success');
  };

  const handleStop = () => {
    vibrate('medium');
    stopCPR();
    stopAlarm();
    setShowHandoverModal(true);
  };

  const handleReset = () => {
    resetCPR();
    setShowHandoverModal(false);
  };

  // Show start screen if not active and no previous session
  if (!state.isActive && !state.startTime) {
    return <StartScreen onStart={handleStart} />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col p-4 pb-safe-bottom pt-safe-top">
      {/* Total Timer Header */}
      <TotalTimer elapsed={state.totalElapsed} cycle={state.currentCycle} />

      {/* Main Cycle Timer */}
      <div className="flex-1 flex items-center justify-center py-6">
        <CycleTimer
          timeRemaining={state.cycleTimeRemaining}
          maxTime={CYCLE_DURATION}
          onWarning={handleCycleWarning}
          onComplete={handleCycleComplete}
          isActive={state.isActive}
        />
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        {/* Adrenaline */}
        <AdrenalineButton
          lastAdminTime={state.lastAdrenalineTime}
          onAdminister={administerAdrenaline}
          count={state.adrenalineCount}
        />

        {/* Quick Actions */}
        <QuickActions
          onProcedure={recordProcedure}
          onAmiodarone={administerAmiodarone}
        />

        {/* Stop/Report Button */}
        <div className="flex gap-2">
          <button
            onClick={handleStop}
            className="flex-1 h-14 rounded-xl bg-secondary border border-border text-foreground font-semibold
                       flex items-center justify-center gap-2 touch-target
                       active:scale-95 transition-transform"
          >
            <FileText className="w-5 h-5" />
            Relatório
          </button>
          {state.isActive && (
            <button
              onClick={() => {
                vibrate('heavy');
                stopCPR();
                stopAlarm();
              }}
              className="h-14 px-6 rounded-xl bg-destructive/20 border border-destructive text-destructive font-semibold
                         flex items-center justify-center gap-2 touch-target
                         active:scale-95 transition-transform"
            >
              <Square className="w-5 h-5" />
              Parar
            </button>
          )}
        </div>
      </div>

      {/* Event Log */}
      <EventLog events={state.events} startTime={state.startTime} />

      {/* Modals */}
      <RhythmCheckModal
        isOpen={showRhythmModal}
        onClose={handleRhythmChoice}
      />

      <HandoverModal
        isOpen={showHandoverModal}
        report={generateReport()}
        onClose={() => setShowHandoverModal(false)}
        onReset={handleReset}
      />
    </div>
  );
}
