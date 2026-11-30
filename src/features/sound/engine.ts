import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { soundSources, soundVolume, type SoundEngine, type SoundName } from './catalog';

export function createSoundEngine(canPlay: () => boolean): SoundEngine {
  const players = new Map<SoundName, AudioPlayer>();
  const generations = { tap: 0, feedback: 0 };
  let disposed = false;
  const prepared = setAudioModeAsync({
    playsInSilentMode: false,
    interruptionMode: 'mixWithOthers',
    allowsRecording: false,
    shouldPlayInBackground: false,
    shouldRouteThroughEarpiece: false,
  }).then(() => true, () => false);
  try {
    for (const name of Object.keys(soundSources) as SoundName[]) {
      const player = createAudioPlayer(soundSources[name], { downloadFirst: true });
      player.volume = soundVolume;
      players.set(name, player);
    }
  } catch {
    for (const player of players.values()) player.remove();
    players.clear();
  }
  function stopChannel(channel: keyof typeof generations) {
    generations[channel]++;
    for (const [name, player] of players) {
      if ((name === 'tap') !== (channel === 'tap')) continue;
      try { player.pause(); } catch { /* An interrupted player may already be released. */ }
    }
  }
  function stop() {
    stopChannel('tap');
    stopChannel('feedback');
  }
  return {
    async play(name) {
      if (disposed || !canPlay()) return false;
      const channel = name === 'tap' ? 'tap' : 'feedback';
      stopChannel(channel);
      const request = generations[channel];
      try {
        if (!await prepared || disposed || !canPlay() || request !== generations[channel]) return false;
        const player = players.get(name);
        if (!player?.isLoaded) return false;
        await player.seekTo(0);
        if (disposed || !canPlay() || request !== generations[channel]) return false;
        player.play();
        return true;
      } catch { return false; }
    },
    stop,
    dispose() {
      stop();
      disposed = true;
      for (const player of players.values()) player.remove();
      players.clear();
    },
  };
}
