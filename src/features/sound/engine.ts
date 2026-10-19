import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { soundSources, soundVolume, type SoundEngine, type SoundName } from './catalog';

export function createSoundEngine(canPlay: () => boolean): SoundEngine {
  const players = new Map<SoundName, AudioPlayer>();
  let generation = 0;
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
  function stop() {
    generation++;
    for (const player of players.values()) {
      try { player.pause(); } catch { /* An interrupted player may already be released. */ }
    }
  }
  return {
    async play(name) {
      if (disposed || !canPlay()) return false;
      stop();
      const request = generation;
      try {
        if (!await prepared || disposed || !canPlay() || request !== generation) return false;
        const player = players.get(name);
        if (!player?.isLoaded) return false;
        await player.seekTo(0);
        if (disposed || !canPlay() || request !== generation) return false;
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
