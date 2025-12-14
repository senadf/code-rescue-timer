import { useCallback } from 'react';

type HapticPattern = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'alarm';

const patterns: Record<HapticPattern, number | number[]> = {
  light: 10,
  medium: 25,
  heavy: 50,
  success: [20, 50, 20],
  warning: [50, 30, 50, 30, 50],
  error: [100, 50, 100],
  alarm: [200, 100, 200, 100, 200, 100, 200],
};

export function useHaptic() {
  const vibrate = useCallback((pattern: HapticPattern = 'medium') => {
    if ('vibrate' in navigator) {
      navigator.vibrate(patterns[pattern]);
    }
  }, []);

  const stop = useCallback(() => {
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
  }, []);

  return { vibrate, stop };
}
