import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Vehicle = 'bicycle' | 'scooter';
type Cue = 'start' | 'checkpoint' | 'warning' | 'brake' | 'arrived' | 'collision' | 'phone' | 'bell';

const listeningLevel = 0.38;

function noiseBuffer(context: AudioContext) {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = buffer.getChannelData(0);
  let seed = 31;
  for (let index = 0; index < samples.length; index++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    samples[index] = (seed / 0x100000000 - 0.5) * 2;
  }
  return buffer;
}

function startAudio(context: AudioContext, audible: boolean) {
  const master = context.createGain();
  master.gain.value = audible ? listeningLevel : 0;
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -23;
  compressor.ratio.value = 4;
  master.connect(compressor).connect(context.destination);

  const noise = noiseBuffer(context);
  const road = context.createBufferSource();
  road.buffer = noise;
  road.loop = true;
  const roadFilter = context.createBiquadFilter();
  roadFilter.type = 'bandpass';
  roadFilter.frequency.value = 550;
  roadFilter.Q.value = 0.55;
  const roll = context.createGain();
  roll.gain.value = 0;
  road.connect(roadFilter).connect(roll).connect(master);
  road.start();

  function motor(type: OscillatorType) {
    const source = context.createOscillator();
    source.type = type;
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(gain).connect(master);
    source.start();
    return { source, gain };
  }

  const scooter = motor('triangle');
  const truck = motor('sine');
  let lastDrive = -Infinity;
  const lastCue = new Map<Cue, number>();

  function adjust(param: AudioParam, value: number, now: number, time = 0.09) {
    param.cancelScheduledValues(now);
    param.setTargetAtTime(value, now, time);
  }

  function envelope(level: number, at: number, length: number, attack: number) {
    const gain = context.createGain();
    gain.connect(master);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    return gain;
  }

  function note(at: number, frequency: number, length: number, level: number, endFrequency = frequency) {
    const oscillator = context.createOscillator();
    const gain = envelope(level, at, length, 0.012);
    oscillator.frequency.setValueAtTime(frequency, at);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, at + length);
    oscillator.connect(gain);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(at);
    oscillator.stop(at + length);
  }

  function scuff(at: number, length: number, level: number, frequency: number) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(frequency, at);
    filter.frequency.exponentialRampToValueAtTime(100, at + length);
    const gain = envelope(level, at, length, 0.024);
    source.connect(filter).connect(gain);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    source.start(at, 0.43, length);
  }

  function play(cue: Cue) {
    const at = context.currentTime;
    const interval = cue === 'warning' ? 0.75 : cue === 'bell' ? 0.35 : 0.22;
    if (at - (lastCue.get(cue) ?? -Infinity) < interval) return;
    lastCue.set(cue, at);
    switch (cue) {
      case 'start':
        note(at, 392, 0.17, 0.14);
        note(at + 0.11, 523.25, 0.23, 0.16);
        break;
      case 'checkpoint':
        note(at, 523.25, 0.16, 0.13);
        note(at + 0.09, 659.25, 0.21, 0.15);
        break;
      case 'warning':
        note(at, 415, 0.17, 0.16);
        note(at + 0.16, 330, 0.24, 0.14);
        break;
      case 'brake':
        scuff(at, 0.33, 0.20, 1900);
        break;
      case 'arrived':
        [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
          note(at + index * 0.11, frequency, 0.29, 0.14);
        });
        break;
      case 'collision':
        scuff(at, 0.24, 0.22, 500);
        note(at, 115, 0.28, 0.15, 46);
        break;
      case 'phone':
        note(at, 587.33, 0.16, 0.13);
        note(at + 0.08, 880, 0.16, 0.09);
        break;
      case 'bell':
        note(at, 790, 0.50, 0.18, 780);
        note(at, 1587, 0.29, 0.05);
        note(at + 0.066, 980, 0.26, 0.05);
        break;
    }
  }

  return {
    context,
    setAudible(value: boolean) {
      adjust(master.gain, value ? listeningLevel : 0, context.currentTime, 0.025);
    },
    drive(vehicle: Vehicle, speed: number, truckNear: number) {
      const at = context.currentTime;
      if (at - lastDrive < 0.05) return;
      lastDrive = at;
      const travel = Math.min(1, Math.max(0, speed / 12));
      const nearby = Math.min(1, Math.max(0, truckNear));
      adjust(roadFilter.frequency, 480 + travel * 1050, at);
      adjust(roll.gain, travel * (vehicle === 'bicycle' ? 0.12 : 0.10), at);
      adjust(scooter.source.frequency, 47 + travel * 62, at);
      adjust(scooter.gain.gain, vehicle === 'scooter' ? 0.024 + travel * 0.10 : 0, at);
      adjust(truck.source.frequency, 41 + nearby * 22, at);
      adjust(truck.gain.gain, nearby * nearby * 0.18, at);
    },
    quiet() {
      const at = context.currentTime;
      adjust(roll.gain, 0, at);
      adjust(scooter.gain.gain, 0, at);
      adjust(truck.gain.gain, 0, at);
    },
    play,
  };
}

export function useGameAudio() {
  const [enabled, setEnabled] = useState(true);
  const preference = useRef(true);
  const audio = useRef<ReturnType<typeof startAudio> | null>(null);

  const activate = useCallback(() => {
    const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Audio || !preference.current) return;
    try {
      audio.current ??= startAudio(new Audio(), true);
      void audio.current.context.resume().catch(() => {});
    } catch {
      // Một số thiết bị không có đầu ra âm thanh hoặc khóa Web Audio.
    }
  }, []);

  const toggle = useCallback(() => {
    preference.current = !preference.current;
    setEnabled(preference.current);
    if (preference.current) activate();
    audio.current?.setAudible(preference.current);
  }, [activate]);

  const drive = useCallback((vehicle: Vehicle, speed: number, truckNear: number) => {
    audio.current?.drive(vehicle, speed, truckNear);
  }, []);
  const quiet = useCallback(() => audio.current?.quiet(), []);
  const play = useCallback((cue: Cue) => {
    if (preference.current) audio.current?.play(cue);
  }, []);

  useEffect(() => () => {
    const current = audio.current;
    audio.current = null;
    if (current) void current.context.close().catch(() => {});
  }, []);

  return useMemo(() => ({ enabled, activate, toggle, drive, quiet, play }),
    [enabled, activate, toggle, drive, quiet, play]);
}
