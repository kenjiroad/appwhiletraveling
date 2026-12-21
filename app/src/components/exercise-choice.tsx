import { router } from 'expo-router';

import { ChoiceRow } from '@/components/choice-row';
import { useProLocked } from '@/lib/purchases';
import type { Exercise } from '../../modules/rep-counter';

/** Push-ups or squats. Squats are part of Debout Pro: without it, tapping them opens the paywall instead. */
export function ExerciseChoice({ value, onChange }: { value: Exercise; onChange: (exercise: Exercise) => void }) {
  const squatsLocked = useProLocked();
  return (
    <ChoiceRow
      value={value}
      onChange={(exercise) => (exercise === 'squat' && squatsLocked ? router.push('/paywall') : onChange(exercise))}
      options={[
        { value: 'pushup', label: 'Pompes' },
        { value: 'squat', label: squatsLocked ? 'Squats · Pro' : 'Squats' },
      ]}
    />
  );
}
