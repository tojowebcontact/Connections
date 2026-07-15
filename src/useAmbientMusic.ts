import { useCallback, useEffect, useRef } from 'react';
import * as Tone from 'tone';

export interface ChapterAmbiencePreset {
  /** 0-1, larger = longer, washier reverb tail (stands in for reverb decay time) */
  roomSize: number;
  /** 0-1, reverb dry/wet mix */
  wet: number;
  /** lowpass filter cutoff in Hz */
  filterFrequency: number;
  /** overall ambience volume in dB (very negative = very quiet) */
  volumeDb: number;
}

const NOTE_INTERVAL_SECONDS = 6;
const RAMP_SECONDS = 2.5;
const NOTES = ['C3', 'E3', 'G3', 'B3'];

/**
 * A very simple, very quiet ambient pad: one soft FM synth note every few seconds,
 * routed through Filter -> Reverb -> Destination. The note pattern never changes;
 * only the effect parameters do, via setAmbience(), to give each chapter its own mood.
 *
 * Uses Tone.Freeverb (roomSize/wet as ramping Signals) rather than Tone.Reverb, whose
 * `decay` requires regenerating the impulse response on every change - that would glitch
 * on the smooth chapter-to-chapter transitions this is meant to have.
 */
export function useAmbientMusic() {
  const synthRef = useRef<Tone.FMSynth | null>(null);
  const filterRef = useRef<Tone.Filter | null>(null);
  const reverbRef = useRef<Tone.Freeverb | null>(null);
  const volumeRef = useRef<Tone.Volume | null>(null);
  const loopRef = useRef<Tone.Loop | null>(null);
  const stepRef = useRef(0);
  const isRunningRef = useRef(false);

  const stop = useCallback(() => {
    if (!isRunningRef.current) return;
    loopRef.current?.stop(0);
    loopRef.current?.dispose();
    synthRef.current?.dispose();
    filterRef.current?.dispose();
    reverbRef.current?.dispose();
    volumeRef.current?.dispose();
    loopRef.current = null;
    synthRef.current = null;
    filterRef.current = null;
    reverbRef.current = null;
    volumeRef.current = null;
    isRunningRef.current = false;
  }, []);

  const start = useCallback(async () => {
    if (isRunningRef.current) return;
    await Tone.start();
    // A second caller could have started it while we were awaiting Tone.start().
    if (isRunningRef.current) return;

    const volume = new Tone.Volume(-34);
    const reverb = new Tone.Freeverb({ roomSize: 0.25, dampening: 3000 });
    reverb.wet.value = 0.25;
    const filter = new Tone.Filter(8000, 'lowpass');
    const synth = new Tone.FMSynth({
      harmonicity: 1.5,
      modulationIndex: 2,
      envelope: { attack: 2, decay: 1, sustain: 0.4, release: 4 },
      modulationEnvelope: { attack: 2, decay: 1, sustain: 0.4, release: 4 },
    });
    synth.chain(filter, reverb, volume, Tone.Destination);

    const loop = new Tone.Loop((time) => {
      const note = NOTES[stepRef.current % NOTES.length];
      stepRef.current += 1;
      synth.triggerAttackRelease(note, '2n', time, 0.35);
    }, NOTE_INTERVAL_SECONDS);
    loop.start(0);

    if (Tone.Transport.state !== 'started') {
      Tone.Transport.start();
    }

    synthRef.current = synth;
    filterRef.current = filter;
    reverbRef.current = reverb;
    volumeRef.current = volume;
    loopRef.current = loop;
    isRunningRef.current = true;
  }, []);

  const setAmbience = useCallback((preset: ChapterAmbiencePreset) => {
    if (!isRunningRef.current) return;
    reverbRef.current?.roomSize.rampTo(preset.roomSize, RAMP_SECONDS);
    reverbRef.current?.wet.rampTo(preset.wet, RAMP_SECONDS);
    filterRef.current?.frequency.rampTo(preset.filterFrequency, RAMP_SECONDS);
    volumeRef.current?.volume.rampTo(preset.volumeDb, RAMP_SECONDS);
  }, []);

  // Always dispose on unmount, even if the caller forgets to call stop().
  useEffect(() => stop, [stop]);

  return { start, stop, setAmbience };
}
