import { Asset } from 'expo-asset';
import { soundSources, soundVolume, type SoundEngine, type SoundName } from './catalog';

// Unlock one context on a user gesture, including for sounds after an API response.
// Web Audio provides consistent gain and catches browser autoplay rejection.
export function createSoundEngine(canPlay: () => boolean): SoundEngine {
  const context = new AudioContext();
  const gain = context.createGain();
  gain.gain.value = soundVolume;
  gain.connect(context.destination);
  let generation = 0;
  let disposed = false;
  let current: AudioBufferSourceNode | null = null;
  const buffers = new Map<SoundName, Promise<AudioBuffer | null>>();
  for (const name of Object.keys(soundSources) as SoundName[]) {
    const uri = Asset.fromModule(soundSources[name]).uri;
    buffers.set(name, fetch(uri).then(response => {
      if (!response.ok) throw new Error('Sound asset unavailable');
      return response.arrayBuffer();
    }).then(data => context.decodeAudioData(data)).catch(() => null));
  }
  function unlock() {
    if (!disposed && canPlay() && !document.hidden && context.state === 'suspended') void context.resume().catch(() => {});
  }
  function stop() {
    generation++;
    current?.stop();
    current?.disconnect();
    current = null;
  }
  function visibility() { if (document.hidden) stop(); }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('visibilitychange', visibility);
  return {
    async play(name) {
      if (disposed || !canPlay() || document.hidden) return false;
      stop();
      const request = generation;
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        // Call resume before awaiting the asset to retain the user gesture.
        const resumed = context.state === 'running' ? Promise.resolve() : context.resume();
        const [buffer] = await Promise.race([
          Promise.all([buffers.get(name), resumed]),
          new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error('Audio not ready')), 1500); }),
        ]);
        if (!buffer || disposed || !canPlay() || document.hidden || request !== generation || context.state !== 'running') return false;
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(gain);
        source.onended = () => { source.disconnect(); if (current === source) current = null; };
        current = source;
        source.start();
        return true;
      } catch { return false; }
      finally { clearTimeout(timeout); }
    },
    stop,
    dispose() {
      stop();
      disposed = true;
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      document.removeEventListener('visibilitychange', visibility);
      gain.disconnect();
      void context.close().catch(() => {});
    },
  };
}
