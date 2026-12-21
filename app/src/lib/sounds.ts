// The ringtones, composed for Debout (app/scripts/generer-sonneries.py): no copyright, no famous songs.
// Each file is bundled with the app (expo-notifications "sounds" in app.json) and lasts under 30 seconds,
// the most iOS plays for a notification.

export type SoundId = 'default' | 'aube' | 'marimba' | 'carillon' | 'bip' | 'retro' | 'fanfare' | 'tambours' | 'sirene';

export type Sound = { id: SoundId; label: string; mood: string; file: string | null };

export const SOUNDS: Sound[] = [
  { id: 'aube', label: 'Aube', mood: 'Doux', file: 'debout-aube.caf' },
  { id: 'marimba', label: 'Marimba', mood: 'Doux', file: 'debout-marimba.caf' },
  { id: 'carillon', label: 'Carillon', mood: 'Doux', file: 'debout-carillon.caf' },
  { id: 'default', label: 'Réveil iPhone', mood: 'Classiques', file: null },
  { id: 'bip', label: 'Bip bip', mood: 'Classiques', file: 'debout-bip.caf' },
  { id: 'retro', label: 'Réveil rétro', mood: 'Classiques', file: 'debout-retro.caf' },
  { id: 'fanfare', label: 'Fanfare', mood: 'Énergiques', file: 'debout-fanfare.caf' },
  { id: 'tambours', label: 'Tambours', mood: 'Énergiques', file: 'debout-tambours.caf' },
  { id: 'sirene', label: 'Sirène', mood: 'Sans pitié', file: 'debout-sirene.caf' },
];

export const MOODS = [...new Set(SOUNDS.map((s) => s.mood))];

export function soundFor(id: string | undefined): Sound {
  return SOUNDS.find((s) => s.id === id) ?? SOUNDS.find((s) => s.id === 'default')!;
}
