import { useEffect, useRef, useCallback, useState } from 'react';

/**
 * Hook to manage emergency audio alarm
 * Plays a siren sound when emergency mode is active
 */
export function useEmergencyAlarm(isEmergency: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Initialize audio on mount
  useEffect(() => {
    // Create audio element with a synthesized alarm sound
    // Using Web Audio API to generate a siren sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Create an oscillating siren sound
    const createSiren = () => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.type = 'sawtooth';
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime); // Low volume
      
      // Siren frequency modulation
      const startFreq = 400;
      const endFreq = 800;
      const duration = 1; // 1 second cycle
      
      oscillator.frequency.setValueAtTime(startFreq, audioContext.currentTime);
      oscillator.frequency.linearRampToValueAtTime(endFreq, audioContext.currentTime + duration / 2);
      oscillator.frequency.linearRampToValueAtTime(startFreq, audioContext.currentTime + duration);
      
      return { oscillator, gainNode, audioContext };
    };

    // Store audio context for cleanup
    (audioRef as any).current = { audioContext, createSiren };

    return () => {
      if (audioContext.state !== 'closed') {
        audioContext.close();
      }
    };
  }, []);

  // Handle emergency state changes
  useEffect(() => {
    if (!audioRef.current) return;
    
    const { audioContext, createSiren } = audioRef.current as any;
    let oscillator: OscillatorNode | null = null;
    let gainNode: GainNode | null = null;
    let intervalId: NodeJS.Timeout | null = null;

    const playSiren = async () => {
      if (isMuted || audioContext.state === 'closed') return;
      
      // Resume audio context if suspended (browser autoplay policy)
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      // Create and play siren cycle
      const playOneCycle = () => {
        if (isMuted) return;
        
        try {
          oscillator = audioContext.createOscillator();
          gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.type = 'sawtooth';
          gainNode.gain.setValueAtTime(0.08, audioContext.currentTime);
          
          const startFreq = 400;
          const endFreq = 800;
          
          oscillator.frequency.setValueAtTime(startFreq, audioContext.currentTime);
          oscillator.frequency.linearRampToValueAtTime(endFreq, audioContext.currentTime + 0.5);
          oscillator.frequency.linearRampToValueAtTime(startFreq, audioContext.currentTime + 1);
          
          oscillator.start();
          oscillator.stop(audioContext.currentTime + 1);
        } catch (e) {
          console.log('[EmergencyAlarm] Audio error:', e);
        }
      };

      playOneCycle();
      intervalId = setInterval(playOneCycle, 1100);
      setIsPlaying(true);
    };

    const stopSiren = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      if (oscillator) {
        try {
          oscillator.stop();
        } catch (e) {
          // Oscillator may already be stopped
        }
      }
      setIsPlaying(false);
    };

    if (isEmergency && !isMuted) {
      playSiren();
    } else {
      stopSiren();
    }

    return () => {
      stopSiren();
    };
  }, [isEmergency, isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  return {
    isMuted,
    isPlaying,
    toggleMute,
  };
}
