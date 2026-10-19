export const soundSources = {
  correct: require('../../../assets/sounds/correct.wav'),
  complete: require('../../../assets/sounds/complete.wav'),
  saved: require('../../../assets/sounds/saved.wav'),
} as const;
export type SoundName = keyof typeof soundSources;
export const soundVolume = 0.5;
export interface SoundEngine {
  play(name: SoundName): Promise<boolean>;
  stop(): void;
  dispose(): void;
}
