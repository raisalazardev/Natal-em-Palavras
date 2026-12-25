import { useEffect, useRef, useState } from 'react';

const melody = [523.25, 587.33, 659.25, 783.99, 698.46, 587.33, 523.25, 493.88, 587.33, 659.25, 880, 783.99];
type SafariWindow = Window & { webkitAudioContext?: typeof AudioContext };

function playBell(context: AudioContext, destination: AudioNode, frequency: number, when: number, duration: number) {
  const oscillator = context.createOscillator();
  const voiceGain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, when);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.996, when + duration);
  voiceGain.gain.setValueAtTime(0.0001, when);
  voiceGain.gain.exponentialRampToValueAtTime(0.075, when + 0.055);
  voiceGain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  oscillator.connect(voiceGain);
  voiceGain.connect(destination);
  oscillator.start(when);
  oscillator.stop(when + duration + 0.06);
}

export default function MusicToggle() {
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolume] = useState(0.25);
  const [unsupported, setUnsupported] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);

  const stop = async () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    const context = contextRef.current;
    const gain = masterRef.current;
    contextRef.current = null;
    masterRef.current = null;
    setEnabled(false);
    if (context && gain) {
      try {
        gain.gain.setTargetAtTime(0.0001, context.currentTime, 0.18);
        window.setTimeout(() => { void context.close().catch(() => {}); }, 650);
      } catch {
        void context.close().catch(() => {});
      }
    }
  };

  const start = async () => {
    const audioWindow = window as SafariWindow;
    const Context = window.AudioContext || audioWindow.webkitAudioContext;
    if (!Context) {
      setUnsupported(true);
      return;
    }
    try {
      const context = new Context();
      const master = context.createGain();
      master.gain.setValueAtTime(0.0001, context.currentTime);
      master.connect(context.destination);
      master.gain.setTargetAtTime(volume * 0.34, context.currentTime, 0.55);
      await context.resume();

      const pad = context.createGain();
      pad.gain.setValueAtTime(0.0001, context.currentTime);
      pad.gain.setTargetAtTime(0.28, context.currentTime + 0.15, 0.9);
      pad.connect(master);
      [130.81, 164.81, 196, 261.63].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const voice = context.createGain();
        oscillator.type = index === 3 ? 'triangle' : 'sine';
        oscillator.frequency.value = frequency;
        voice.gain.value = index === 3 ? 0.22 : 0.18;
        oscillator.connect(voice);
        voice.connect(pad);
        oscillator.start();
      });

      contextRef.current = context;
      masterRef.current = master;
      let noteIndex = 0;
      timerRef.current = window.setInterval(() => {
        if (context.state === 'running') {
          playBell(context, master, melody[noteIndex % melody.length], context.currentTime + 0.03, noteIndex % 4 === 0 ? 2.7 : 1.8);
          noteIndex += 1;
        }
      }, 1100);
      playBell(context, master, melody[0], context.currentTime + 0.12, 2.7);
      setUnsupported(false);
      setEnabled(true);
    } catch {
      setUnsupported(true);
      await stop();
    }
  };

  const toggle = () => {
    if (enabled) void stop();
    else void start();
  };

  useEffect(() => {
    if (contextRef.current && masterRef.current) {
      masterRef.current.gain.setTargetAtTime(volume * 0.34, contextRef.current.currentTime, 0.14);
    }
  }, [volume]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    if (contextRef.current) void contextRef.current.close().catch(() => {});
  }, []);

  return (
    <div className="sound-controls">
      <button className="sound-toggle" type="button" aria-pressed={enabled} aria-label={enabled ? 'Desativar música de Natal' : 'Ativar música de Natal'} onClick={toggle}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13M9 18c0 1.1-1.34 2-3 2s-3-.9-3-2 1.34-2 3-2 3 .9 3 2Zm12-2c0 1.1-1.34 2-3 2s-3-.9-3-2 1.34-2 3-2 3 .9 3 2ZM9 9l12-2" /></svg>
        <span>{enabled ? 'Música ligada' : unsupported ? 'Som indisponível' : 'Som de Natal'}</span>
      </button>
      {enabled && (
        <label className="volume-control">
          <span className="sr-only">Volume da música</span>
          <input type="range" min="0" max="0.7" step="0.01" value={volume} aria-label="Volume da música" onChange={(event) => setVolume(Number(event.target.value))} />
        </label>
      )}
    </div>
  );
}
