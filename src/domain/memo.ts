// 운동 메모: 토글 운동은 옵션(핀·플레이트, 바벨·스미스 …)마다 따로.
// 옵션 메모를 아직 안 고쳤으면 예전 메모(memo)를 보여 줌 → 처음엔 "두 옵션 모두에 복사"된 것과 같음.
// 예전 memo 칸은 지우지 않음(이전 버전 앱·백업 호환).
import type { Exercise, OptionMemo } from './types';

type MemoSrc = Pick<Exercise, 'toggle' | 'memo' | 'memoAt' | 'memos'>;

/** 이 옵션에서 보일 메모 */
export function memoOf(ex: MemoSrc, opt?: string | null): OptionMemo {
  const m = ex.toggle && opt ? ex.memos?.[opt] : undefined;
  return m ?? { memo: ex.memo || '', memoAt: ex.memoAt ?? null };
}

/** 메모 고치기: 토글 운동이면 그 옵션 메모만. 내용이 같으면 그대로(날짜도 안 바뀜) */
export function withMemo<T extends MemoSrc>(ex: T, opt: string | null | undefined, text: string, now: number): T {
  const next = text.trim();
  if (next === memoOf(ex, opt).memo) return ex;
  const m: OptionMemo = { memo: next, memoAt: next ? now : null };
  if (ex.toggle && opt) return { ...ex, memos: { ...ex.memos, [opt]: m } };
  return { ...ex, ...m };
}
