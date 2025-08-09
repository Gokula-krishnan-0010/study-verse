import { useRef, useEffect, useCallback } from 'react';

export interface SoundGenerator {
  id: string;
  name: string;
  start: () => void;
  stop: () => void;
  setVolume: (volume: number) => void;
  isPlaying: boolean;
}

export const useAmbientAudio = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const soundsRef = useRef<Map<string, SoundGenerator>>(new Map());

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const createWhiteNoise = useCallback((type: 'white' | 'pink' | 'brown' = 'white') => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.11;
        b6 = white * 0.115926;
      }
    } else if (type === 'brown') {
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }
    }

    return buffer;
  }, [initAudioContext]);

  const createRainSound = useCallback((intensity: number = 0.5) => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        // Simulate rain drops with random noise and filtering
        let sample = (Math.random() * 2 - 1) * intensity;
        
        // Add some crackling for heavier rain
        if (intensity > 0.7 && Math.random() < 0.001) {
          sample += (Math.random() * 2 - 1) * 0.3;
        }
        
        output[i] = sample * 0.3;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createOceanWaves = useCallback(() => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 8;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        // Create wave-like sound with multiple sine waves
        let sample = 0;
        sample += Math.sin(2 * Math.PI * 0.1 * t) * 0.3; // Base wave
        sample += Math.sin(2 * Math.PI * 0.3 * t) * 0.2; // Texture
        sample += Math.sin(2 * Math.PI * 0.7 * t) * 0.1; // High frequency texture
        
        // Add some white noise for foam
        sample += (Math.random() * 2 - 1) * 0.1;
        
        output[i] = sample * 0.4;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createWindSound = useCallback((strength: number = 0.5) => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 6;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      let lastOut = 0;
      
      for (let i = 0; i < bufferSize; i++) {
        // Low-pass filtered noise for wind
        const white = (Math.random() * 2 - 1) * strength;
        output[i] = lastOut + (white - lastOut) * 0.1;
        lastOut = output[i];
        output[i] *= 0.6;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createFireSound = useCallback(() => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 5;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        // Crackling fire sound with random pops
        let sample = (Math.random() * 2 - 1) * 0.3;
        
        // Add crackling
        if (Math.random() < 0.005) {
          sample += (Math.random() * 2 - 1) * 0.5;
        }
        
        output[i] = sample * 0.4;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createBirdsSound = useCallback(() => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 10;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        let sample = 0;
        
        // Random bird chirps
        if (Math.random() < 0.0002) {
          const chirpLength = 0.2;
          const chirpStart = i;
          const frequency = 1000 + Math.random() * 2000;
          
          for (let j = 0; j < chirpLength * ctx.sampleRate && (i + j) < bufferSize; j++) {
            const chirpT = j / ctx.sampleRate;
            const envelope = Math.exp(-chirpT * 5);
            output[i + j] += Math.sin(2 * Math.PI * frequency * chirpT) * envelope * 0.3;
          }
        }
        
        // Background forest ambience
        sample += (Math.random() * 2 - 1) * 0.05;
        output[i] += sample;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createTibetanBowls = useCallback(() => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 6;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        let sample = 0;
        
        // Fundamental frequencies for Tibetan bowls
        sample += Math.sin(2 * Math.PI * 220 * t) * Math.exp(-t * 0.8) * 0.4; // A3
        sample += Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t * 0.6) * 0.3; // E4
        sample += Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 0.4) * 0.2; // A4
        
        // Add gentle harmonics
        sample += Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 1.2) * 0.1;
        
        output[i] = sample * 0.6;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createAmbientPiano = useCallback(() => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 8;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        let sample = 0;
        
        // Sparse, gentle piano notes
        if (Math.random() < 0.0001) {
          const noteFreqs = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00]; // C major scale
          const freq = noteFreqs[Math.floor(Math.random() * noteFreqs.length)];
          const envelope = Math.exp(-t * 2);
          
          sample += Math.sin(2 * Math.PI * freq * t) * envelope * 0.3;
          sample += Math.sin(2 * Math.PI * freq * 2 * t) * envelope * 0.1; // Octave
        }
        
        output[i] = sample * 0.5;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createWaterDrops = useCallback(() => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        let sample = 0;
        
        // Random water drops
        if (Math.random() < 0.002) {
          const freq = 800 + Math.random() * 400;
          const envelope = Math.exp(-t * 8);
          sample += Math.sin(2 * Math.PI * freq * t) * envelope * 0.4;
        }
        
        // Gentle background water flow
        sample += (Math.random() * 2 - 1) * 0.1;
        
        output[i] = sample * 0.3;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createCrystalChimes = useCallback(() => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 6;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        let sample = 0;
        
        // Occasional chime sounds
        if (Math.random() < 0.0005) {
          const freq = 1000 + Math.random() * 1000;
          const envelope = Math.exp(-t * 3);
          sample += Math.sin(2 * Math.PI * freq * t) * envelope * 0.3;
          sample += Math.sin(2 * Math.PI * freq * 1.5 * t) * envelope * 0.2; // Fifth
        }
        
        output[i] = sample * 0.4;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createBrainwaves = useCallback((frequency: number) => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        
        // Create binaural beat effect with base frequency
        const baseFreq = 200;
        const leftFreq = baseFreq;
        const rightFreq = baseFreq + frequency;
        
        let sample = channel === 0 
          ? Math.sin(2 * Math.PI * leftFreq * t) * 0.3
          : Math.sin(2 * Math.PI * rightFreq * t) * 0.3;
        
        // Add gentle noise
        sample += (Math.random() * 2 - 1) * 0.1;
        
        output[i] = sample * 0.4;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createSpaceAmbient = useCallback(() => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 8;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        let sample = 0;
        
        // Deep space drones
        sample += Math.sin(2 * Math.PI * 40 * t) * 0.2; // Very low frequency
        sample += Math.sin(2 * Math.PI * 60 * t) * 0.15;
        sample += Math.sin(2 * Math.PI * 80 * t) * 0.1;
        
        // Add cosmic sparkles
        if (Math.random() < 0.0001) {
          const sparkleFreq = 2000 + Math.random() * 3000;
          const envelope = Math.exp(-t * 5);
          sample += Math.sin(2 * Math.PI * sparkleFreq * t) * envelope * 0.2;
        }
        
        output[i] = sample * 0.5;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createSoftHumming = useCallback(() => {
    const ctx = initAudioContext();
    const bufferSize = ctx.sampleRate * 6;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        let sample = 0;
        
        // Gentle harmonic humming
        sample += Math.sin(2 * Math.PI * 110 * t) * 0.3; // A2
        sample += Math.sin(2 * Math.PI * 220 * t) * 0.2; // A3
        sample += Math.sin(2 * Math.PI * 330 * t) * 0.1; // E4
        
        // Add gentle vibrato
        const vibrato = Math.sin(2 * Math.PI * 3 * t) * 0.02;
        sample *= (1 + vibrato);
        
        output[i] = sample * 0.4;
      }
    }
    
    return buffer;
  }, [initAudioContext]);

  const createSoundGenerator = useCallback((soundId: string, type: string): SoundGenerator => {
    const ctx = initAudioContext();
    let source: AudioBufferSourceNode | null = null;
    let gainNode: GainNode | null = null;
    let isPlaying = false;

    const getBuffer = () => {
      switch (type) {
        case 'rain-gentle':
          return createRainSound(0.2);
        case 'forest-birds':
          return createBirdsSound();
        case 'ocean-waves':
          return createOceanWaves();
        case 'wind-leaves':
          return createWindSound(0.25);
        case 'tibetan-bowls':
          return createTibetanBowls();
        case 'piano-ambient':
          return createAmbientPiano();
        case 'water-drops':
          return createWaterDrops();
        case 'crystal-chimes':
          return createCrystalChimes();
        case 'brown-noise':
          return createWhiteNoise('brown');
        case 'pink-noise':
          return createWhiteNoise('pink');
        case 'alpha-waves':
          return createBrainwaves(10);
        case 'theta-waves':
          return createBrainwaves(6);
        case 'space-ambient':
          return createSpaceAmbient();
        case 'soft-humming':
          return createSoftHumming();
        default:
          return createWhiteNoise('pink');
      }
    };

    const start = () => {
      if (isPlaying) return;

      try {
        // Resume audio context if suspended
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        
        source = ctx.createBufferSource();
        gainNode = ctx.createGain();
        
        source.buffer = getBuffer();
        source.loop = true;
        source.connect(gainNode);
        gainNode.connect(ctx.destination);
        gainNode.gain.value = 0.5;
        
        source.start(0);
        isPlaying = true;
      } catch (error) {
        console.error('Error starting sound:', error);
        // Reset audio context on error
        if (audioContextRef.current) {
          audioContextRef.current.close();
          audioContextRef.current = null;
        }
      }
    };

    const stop = () => {
      if (source && isPlaying) {
        try {
          source.stop(0);
          source.disconnect();
          if (gainNode) gainNode.disconnect();
        } catch (error) {
          console.error('Error stopping sound:', error);
        }
        isPlaying = false;
      }
    };

    const setVolume = (volume: number) => {
      if (gainNode) {
        gainNode.gain.value = Math.max(0, Math.min(1, volume / 100));
      }
    };

    return {
      id: soundId,
      name: type,
      start,
      stop,
      setVolume,
      get isPlaying() { return isPlaying; }
    };
  }, [initAudioContext, createWhiteNoise, createRainSound, createOceanWaves, createWindSound, createFireSound, createBirdsSound, createTibetanBowls, createAmbientPiano, createWaterDrops, createCrystalChimes, createBrainwaves, createSpaceAmbient, createSoftHumming]);

  const getSound = useCallback((soundId: string, type: string): SoundGenerator => {
    if (!soundsRef.current.has(soundId)) {
      soundsRef.current.set(soundId, createSoundGenerator(soundId, type));
    }
    return soundsRef.current.get(soundId)!;
  }, [createSoundGenerator]);

  const cleanup = useCallback(() => {
    soundsRef.current.forEach(sound => sound.stop());
    soundsRef.current.clear();
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return { getSound, cleanup };
};