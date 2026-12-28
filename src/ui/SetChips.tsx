import type { WorkoutSet } from '@/domain/types';
import { fmtNum } from '@/lib/format';

export const setChipText = (x: Pick<WorkoutSet, 't' | 'w' | 'r'>): string => (x.t !== 'N' ? x.t + ' ' : '') + `${fmtNum(x.w)}×${x.r}`;

export function SetChips({ sets, big, onPick }: { sets: readonly WorkoutSet[]; big?: boolean; onPick?: (i: number) => void }) {
  return (
    <div class={'set-chips' + (big ? ' big' : '')}>
      {sets.map((x, i) => onPick
        ? <button key={i} class={'set-chip btn-chip t-' + x.t + (x.sloppy ? ' sloppy' : '')} type="button" onClick={() => onPick(i)} title={x.sloppy ? '자세 무너짐' : undefined}>{setChipText(x)}</button>
        : <span key={i} class={'set-chip t-' + x.t + (x.sloppy ? ' sloppy' : '')} title={x.sloppy ? '자세 무너짐' : undefined}>{setChipText(x)}</span>)}
    </div>
  );
}
