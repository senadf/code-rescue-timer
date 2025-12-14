import { useCallback, useRef, useEffect } from 'react';

type SoundType = 'warning' | 'alarm' | 'click' | 'success';

// Generate audio using Web Audio API for reliable cross-device playback
function createOscillator(
  audioContext: AudioContext,
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine'
): { oscillator: OscillatorNode; gainNode: GainNode } {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

  return { oscillator, gainNode };
}

export function useAudio() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const alarmIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (alarmIntervalRef.current) {
        clearInterval(alarmIntervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  const playSound = useCallback((type: SoundType) => {
    const ctx = getAudioContext();

    switch (type) {
      case 'click': {
        const { oscillator } = createOscillator(ctx, 800, 0.05, 'sine');
        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.05);
        break;
      }
      case 'success': {
        const { oscillator: osc1 } = createOscillator(ctx, 523.25, 0.15, 'sine');
        const { oscillator: osc2 } = createOscillator(ctx, 659.25, 0.15, 'sine');
        const { oscillator: osc3 } = createOscillator(ctx, 783.99, 0.2, 'sine');
        
        osc1.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + 0.15);
        osc2.start(ctx.currentTime + 0.1);
        osc2.stop(ctx.currentTime + 0.25);
        osc3.start(ctx.currentTime + 0.2);
        osc3.stop(ctx.currentTime + 0.4);
        break;
      }
      case 'warning': {
        // Two quick beeps
        for (let i = 0; i < 2; i++) {
          const { oscillator } = createOscillator(ctx, 880, 0.2, 'square');
          oscillator.start(ctx.currentTime + i * 0.3);
          oscillator.stop(ctx.currentTime + 0.15 + i * 0.3);
        }
        break;
      }
      case 'alarm': {
        // Loud alternating alarm
        const playAlarmTone = () => {
          const ctx = getAudioContext();
          for (let i = 0; i < 3; i++) {
            const freq1 = 880;
            const freq2 = 660;
            const { oscillator: osc1 } = createOscillator(ctx, freq1, 0.3, 'square');
            const { oscillator: osc2 } = createOscillator(ctx, freq2, 0.3, 'square');
            
            osc1.start(ctx.currentTime + i * 0.6);
            osc1.stop(ctx.currentTime + 0.25 + i * 0.6);
            osc2.start(ctx.currentTime + 0.3 + i * 0.6);
            osc2.stop(ctx.currentTime + 0.55 + i * 0.6);
          }
        };
        playAlarmTone();
        break;
      }
    }
  }, [getAudioContext]);

  const startAlarm = useCallback(() => {
    if (alarmIntervalRef.current) return;
    
    playSound('alarm');
    alarmIntervalRef.current = window.setInterval(() => {
      playSound('alarm');
    }, 2000);
  }, [playSound]);

  const stopAlarm = useCallback(() => {
    if (alarmIntervalRef.current) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }
  }, []);

  return { playSound, startAlarm, stopAlarm };
}
