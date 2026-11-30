import { Asset } from 'expo-asset';
import { soundSources, soundVolume, type SoundEngine, type SoundName } from './catalog';

// Unlock one context on a user gesture, including for sounds after an API response.
// Web Audio provides consistent gain and catches browser autoplay rejection.
export function createSoundEngine(canPlay: () => boolean): SoundEngine {
  const context = new AudioContext();
  const gain = context.createGain();
  gain.gain.value = soundVolume;
  gain.connect(context.destination);
  let disposed = false;
  const tap = { generation: 0, source: null as AudioBufferSourceNode | null };
  const feedback = { generation: 0, source: null as AudioBufferSourceNode | null };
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
  function stopChannel(channel: typeof tap) {
    channel.generation++;
    channel.source?.stop();
    channel.source?.disconnect();
    channel.source = null;
  }
  function stop() { stopChannel(tap); stopChannel(feedback); }
  function visibility() { if (document.hidden) stop(); }
  function pointerDown(event: PointerEvent) {
    if (event.button === 0) void play('tap');
  }
  function click(event: MouseEvent) {
    if (event.detail === 0) void play('tap'); // Keyboard and assistive activation.
  }
  document.addEventListener('pointerdown', pointerDown, true);
  document.addEventListener('pointerup', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('click', click, true);
  document.addEventListener('visibilitychange', visibility);
  async function play(name: SoundName) {
    if (disposed || !canPlay() || document.hidden) return false;
    const channel = name === 'tap' ? tap : feedback;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      stopChannel(channel);
      const request = channel.generation;
      // Call resume before awaiting the asset to retain the user gesture.
      const resumed = context.state === 'running' ? Promise.resolve() : context.resume();
      const [buffer] = await Promise.race([
        Promise.all([buffers.get(name), resumed]),
        new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error('Audio not ready')), 1500); }),
      ]);
      if (!buffer || disposed || !canPlay() || document.hidden || request !== channel.generation || context.state !== 'running') return false;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(gain);
      source.onended = () => { source.disconnect(); if (channel.source === source) channel.source = null; };
      channel.source = source;
      source.start();
      return true;
    } catch { return false; }
    finally { clearTimeout(timeout); }
  }
  return {
    play,
    stop,
    dispose() {
      stop();
      disposed = true;
      document.removeEventListener('pointerdown', pointerDown, true);
      document.removeEventListener('pointerup', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      document.removeEventListener('click', click, true);
      document.removeEventListener('visibilitychange', visibility);
      gain.disconnect();
      void context.close().catch(() => {});
    },
  };
}
