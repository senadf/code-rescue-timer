import { useState, useEffect, useCallback, useRef } from 'react';

export interface CPREvent {
  id: string;
  timestamp: number;
  type: 'start' | 'cycle_end' | 'shock' | 'no_shock' | 'adrenaline' | 'amiodarone' | 'iv_access' | 'airway' | 'custom';
  label: string;
}

export interface CPRState {
  isActive: boolean;
  startTime: number | null;
  totalElapsed: number;
  cycleTimeRemaining: number;
  currentCycle: number;
  events: CPREvent[];
  lastAdrenalineTime: number | null;
  shockCount: number;
  adrenalineCount: number;
  wasWitnessed: boolean | null;
}

const CYCLE_DURATION = 120; // 2 minutes in seconds
const STORAGE_KEY = 'cpr_timer_state';

const defaultState: CPRState = {
  isActive: false,
  startTime: null,
  totalElapsed: 0,
  cycleTimeRemaining: CYCLE_DURATION,
  currentCycle: 0,
  events: [],
  lastAdrenalineTime: null,
  shockCount: 0,
  adrenalineCount: 0,
  wasWitnessed: null,
};

function loadState(): CPRState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as CPRState;
      // Recalculate elapsed time if session was active
      if (parsed.isActive && parsed.startTime) {
        const now = Date.now();
        const elapsed = Math.floor((now - parsed.startTime) / 1000);
        const cycleElapsed = elapsed % CYCLE_DURATION;
        return {
          ...parsed,
          totalElapsed: elapsed,
          cycleTimeRemaining: CYCLE_DURATION - (cycleElapsed % CYCLE_DURATION),
          currentCycle: Math.floor(elapsed / CYCLE_DURATION) + 1,
        };
      }
      return parsed;
    }
  } catch (e) {
    console.error('Failed to load CPR state:', e);
  }
  return defaultState;
}

function saveState(state: CPRState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save CPR state:', e);
  }
}

export function useCPRState() {
  const [state, setState] = useState<CPRState>(loadState);
  const intervalRef = useRef<number | null>(null);

  // Update timer every second
  useEffect(() => {
    if (state.isActive && state.startTime) {
      intervalRef.current = window.setInterval(() => {
        setState(prev => {
          if (!prev.isActive || !prev.startTime) return prev;

          const now = Date.now();
          const totalElapsed = Math.floor((now - prev.startTime) / 1000);
          const cycleElapsed = totalElapsed - (prev.currentCycle - 1) * CYCLE_DURATION;
          const cycleTimeRemaining = Math.max(0, CYCLE_DURATION - cycleElapsed);

          const newState = {
            ...prev,
            totalElapsed,
            cycleTimeRemaining,
          };

          saveState(newState);
          return newState;
        });
      }, 100);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [state.isActive, state.startTime]);

  const startCPR = useCallback((witnessed: boolean | null = null) => {
    const now = Date.now();
    const newEvent: CPREvent = {
      id: crypto.randomUUID(),
      timestamp: now,
      type: 'start',
      label: 'RCP Iniciada' + (witnessed !== null ? (witnessed ? ' (Presenciada)' : ' (Não Presenciada)') : ''),
    };

    setState(prev => {
      const newState: CPRState = {
        ...defaultState,
        isActive: true,
        startTime: now,
        currentCycle: 1,
        events: [newEvent],
        wasWitnessed: witnessed,
      };
      saveState(newState);
      return newState;
    });
  }, []);

  const endCycle = useCallback((wasShock: boolean) => {
    const now = Date.now();
    const eventType = wasShock ? 'shock' : 'no_shock';
    const eventLabel = wasShock ? 'Choque Realizado' : 'Checagem de Ritmo (Sem Choque)';

    setState(prev => {
      const newEvent: CPREvent = {
        id: crypto.randomUUID(),
        timestamp: now,
        type: eventType,
        label: eventLabel,
      };

      const newState: CPRState = {
        ...prev,
        currentCycle: prev.currentCycle + 1,
        cycleTimeRemaining: CYCLE_DURATION,
        events: [...prev.events, newEvent],
        shockCount: wasShock ? prev.shockCount + 1 : prev.shockCount,
      };
      saveState(newState);
      return newState;
    });
  }, []);

  const administerAdrenaline = useCallback(() => {
    const now = Date.now();
    setState(prev => {
      const newEvent: CPREvent = {
        id: crypto.randomUUID(),
        timestamp: now,
        type: 'adrenaline',
        label: `Adrenalina 1mg (Dose ${prev.adrenalineCount + 1})`,
      };

      const newState: CPRState = {
        ...prev,
        lastAdrenalineTime: now,
        adrenalineCount: prev.adrenalineCount + 1,
        events: [...prev.events, newEvent],
      };
      saveState(newState);
      return newState;
    });
  }, []);

  const administerAmiodarone = useCallback((dose: number = 300) => {
    const now = Date.now();
    setState(prev => {
      const newEvent: CPREvent = {
        id: crypto.randomUUID(),
        timestamp: now,
        type: 'amiodarone',
        label: `Amiodarona ${dose}mg`,
      };

      const newState: CPRState = {
        ...prev,
        events: [...prev.events, newEvent],
      };
      saveState(newState);
      return newState;
    });
  }, []);

  const recordProcedure = useCallback((type: 'iv_access' | 'airway', label: string) => {
    const now = Date.now();
    setState(prev => {
      const newEvent: CPREvent = {
        id: crypto.randomUUID(),
        timestamp: now,
        type,
        label,
      };

      const newState: CPRState = {
        ...prev,
        events: [...prev.events, newEvent],
      };
      saveState(newState);
      return newState;
    });
  }, []);

  const stopCPR = useCallback(() => {
    setState(prev => {
      const newState: CPRState = {
        ...prev,
        isActive: false,
      };
      saveState(newState);
      return newState;
    });
  }, []);

  const resetCPR = useCallback(() => {
    setState(defaultState);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const generateReport = useCallback(() => {
    if (!state.startTime) return '';

    const startDate = new Date(state.startTime);
    const totalMinutes = Math.floor(state.totalElapsed / 60);
    const totalSeconds = state.totalElapsed % 60;

    const adrenalineMg = state.adrenalineCount;

    let report = `═══════════════════════════════════
RELATÓRIO DE RCP - PASSAGEM DE CASO
═══════════════════════════════════

📅 Data: ${startDate.toLocaleDateString('pt-BR')}
⏰ Início: ${startDate.toLocaleTimeString('pt-BR')}
⏱️ Duração Total: ${totalMinutes}min ${totalSeconds}s

📊 RESUMO:
• Ciclos completados: ${state.currentCycle - 1}
• Choques realizados: ${state.shockCount}
• Adrenalina total: ${adrenalineMg}mg
• RCP ${state.wasWitnessed === true ? 'Presenciada' : state.wasWitnessed === false ? 'Não Presenciada' : 'N/A'}

📋 CRONOLOGIA DOS EVENTOS:
`;

    state.events.forEach((event) => {
      const eventTime = new Date(event.timestamp);
      const elapsed = Math.floor((event.timestamp - state.startTime!) / 1000);
      const min = Math.floor(elapsed / 60);
      const sec = elapsed % 60;
      report += `[${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}] ${event.label}\n`;
    });

    report += `
═══════════════════════════════════`;

    return report;
  }, [state]);

  return {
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
  };
}
