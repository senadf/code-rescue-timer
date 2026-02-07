import { useEffect, useState, useCallback } from 'react';
import { FileText, RotateCcw } from 'lucide-react';
import { useCPRState } from '@/hooks/useCPRState';
import { useWakeLock } from '@/hooks/useWakeLock';
import { useHaptic } from '@/hooks/useHaptic';
import { useAudio } from '@/hooks/useAudio';
import { useMetronome } from '@/hooks/useMetronome';
import { StartScreen } from './StartScreen';
import { CycleTimer } from './CycleTimer';
import { TotalTimer } from './TotalTimer';
import { AdrenalineButton } from './AdrenalineButton';
import { QuickActions } from './QuickActions';
import { EventLog } from './EventLog';
import { RhythmCheckModal } from './RhythmCheckModal';
import { HandoverModal } from './HandoverModal';
import { ResetConfirmModal } from './ResetConfirmModal';

export function CPRTimer() {
  const {
    state,
    startCPR,
    pauseCycle,
    endCycle,
    administerAdrenaline,
    administerAmiodarone,
    recordProcedure,
    recordHGT,
    restartCycle,
    resetCPR,
    generateReport,
    CYCLE_DURATION,
  } = useCPRState();

  const { requestWakeLock, releaseWakeLock } = useWakeLock();
  const { vibrate } = useHaptic();
  const { playSound, startAlarm, stopAlarm } = useAudio();
  const metronome = useMetronome();

  const [showRhythmModal, setShowRhythmModal] = useState(false);
  const [showHandoverModal, setShowHandoverModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  // Manage wake lock based on CPR state
  useEffect(() => {
    if (state.isActive) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
  }, [state.isActive, requestWakeLock, releaseWakeLock]);

  // Start metronome automatically when CPR is active
  useEffect(() => {
    if (state.isActive && !state.isPaused && !metronome.isPlaying) {
      metronome.start();
    } else if (!state.isActive || state.isPaused) {
      // Don't stop during pause - just continue
    }
  }, [state.isActive, state.isPaused]);

  const handleStart = (witnessed: boolean | null) => {
    startCPR(witnessed);
    playSound('click');
  };

  const handleCycleWarning = useCallback(() => {
    playSound('warning');
    vibrate('warning');
  }, [playSound, vibrate]);

  const handleCycleComplete = useCallback(() => {
    pauseCycle(); // Pause the cycle timer
    startAlarm();
    vibrate('alarm');
    setShowRhythmModal(true);
  }, [pauseCycle, startAlarm, vibrate]);

  const handleRhythmChoice = (wasShock: boolean) => {
    stopAlarm();
    endCycle(wasShock);
    setShowRhythmModal(false);
    playSound('success');
  };

  const handleOpenReport = () => {
    vibrate('light');
    setShowHandoverModal(true);
  };

  const handleOpenReset = () => {
    vibrate('medium');
    setShowResetModal(true);
  };

  const handleFinalize = () => {
    stopAlarm();
    metronome.stop();
    resetCPR();
    setShowHandoverModal(false);
  };

  const handleReset = () => {
    stopAlarm();
    metronome.stop();
    resetCPR();
    setShowResetModal(false);
  };

  // Show start screen if not active and no previous session
  if (!state.isActive && !state.startTime) {
    return <StartScreen onStart={handleStart} />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col p-4 pb-safe-bottom pt-safe-top">
      {/* Total Timer Header */}
      <TotalTimer elapsed={state.totalElapsed} cycle={state.currentCycle} shockCount={state.shockCount} />

      {/* Main Cycle Timer */}
      <div className="flex-1 flex items-center justify-center py-6">
        <CycleTimer
          timeRemaining={state.cycleTimeRemaining}
          maxTime={CYCLE_DURATION}
          onWarning={handleCycleWarning}
          onComplete={handleCycleComplete}
          isActive={state.isActive}
          isMuted={metronome.isMuted}
          onToggleMute={metronome.toggleMute}
          onRestartCycle={restartCycle}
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
          onHGT={recordHGT}
        />

        {/* Report and Reset Buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleOpenReport}
            className="flex-1 h-14 rounded-xl bg-secondary border border-border text-foreground font-semibold
                       flex items-center justify-center gap-2 touch-target
                       active:scale-95 transition-transform"
          >
            <FileText className="w-5 h-5" />
            Relatório
          </button>
          
          <button
            onClick={handleOpenReset}
            className="h-14 px-5 rounded-xl bg-destructive/20 border border-destructive text-destructive font-semibold
                       flex items-center justify-center gap-2 touch-target
                       active:scale-95 transition-transform"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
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
        onFinalize={handleFinalize}
      />

      <ResetConfirmModal
        isOpen={showResetModal}
        onConfirm={handleReset}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
}
