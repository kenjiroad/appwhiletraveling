// The 8 alarm sounds, composed by code for Debout (app/scripts/make-sounds.py): nothing borrowed.
// The same .wav files are copied into the iPhone app by the expo-notifications plugin (app.json), so
// AlarmKit and the backup notifications can ring with them; `require` is for listening in the app.

export type SoundId = 'aube' | 'marimba' | 'carillon' | 'bip' | 'retro' | 'fanfare' | 'tambours' | 'sirene';

export type Sound = { id: SoundId; name: string; file: number };

export const SOUND_GROUPS: { title: string; sounds: Sound[] }[] = [
  {
    title: 'Doux',
    sounds: [
      { id: 'aube', name: 'Aube', file: require('../../assets/sounds/aube.wav') },
      { id: 'marimba', name: 'Marimba', file: require('../../assets/sounds/marimba.wav') },
      { id: 'carillon', name: 'Carillon', file: require('../../assets/sounds/carillon.wav') },
    ],
  },
  {
    title: 'Classiques',
    sounds: [
      { id: 'bip', name: 'Bip', file: require('../../assets/sounds/bip.wav') },
      { id: 'retro', name: 'Réveil rétro', file: require('../../assets/sounds/retro.wav') },
    ],
  },
  {
    title: 'Énergiques',
    sounds: [
      { id: 'fanfare', name: 'Fanfare', file: require('../../assets/sounds/fanfare.wav') },
      { id: 'tambours', name: 'Tambours', file: require('../../assets/sounds/tambours.wav') },
    ],
  },
  { title: 'Brutal', sounds: [{ id: 'sirene', name: 'Sirène', file: require('../../assets/sounds/sirene.wav') }] },
];

export const SOUNDS = SOUND_GROUPS.flatMap((group) => group.sounds);

export const DEFAULT_SOUND: SoundId = 'aube';

/** File name inside the iPhone app, for AlarmKit and notifications. */
export function soundFileName(id: SoundId | undefined) {
  return `${SOUNDS.some((s) => s.id === id) ? id : DEFAULT_SOUND}.wav`;
}

export function soundName(id: SoundId | undefined) {
  return SOUNDS.find((s) => s.id === id)?.name ?? 'Aube';
}
