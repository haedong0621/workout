// 이어서 하기 · 옵션별 메모
import { describe, expect, it } from 'vitest';
import { seedExercises } from '@/domain/seed';
import { memoOf, withMemo } from '@/domain/memo';
import { normalizeExercise, normalizeSession } from '@/domain/normalize';
import type { Session, SessionItem } from '@/domain/types';
import { clockStart, sessionStats } from '@/domain/volume';
import * as W from '@/domain/workout';

const ex = seedExercises(0);
const press = ex.find((e) => e.id === 'seed-5')!; // 머신 체스트 프레스 (핀·플레이트)
const dips = ex.find((e) => e.toggle === 'body')!;
const day = (h: number, m = 0) => new Date(2026, 11, 18, h, m).getTime();

describe('이어서 하기', () => {
  const item = (sets: SessionItem['sets'], extra: Partial<SessionItem> = {}): SessionItem => ({ exerciseId: press.id, name: press.name, part: press.part, equip: press.equip, kind: 'normal', sets, ...extra });
  const done: Session = {
    id: 's', name: '가슴', routineId: null, startedAt: day(18), endedAt: day(19), status: 'done', bw: 80,
    items: [item([{ w: 40, r: 10, t: 'N', done: true }]), { ...item([]), exerciseId: dips.id, name: dips.name, kind: 'assist', opt: '어시스트', skipped: true, planned: 3 }],
  };
  it('오늘 끝낸 운동만 열 수 있음', () => {
    expect(W.canResume(done, day(21))).toBe(true);
    expect(W.canResume(done, day(21) + 86_400_000)).toBe(false);
    expect(W.canResume({ ...done, status: 'active', endedAt: null }, day(21))).toBe(false);
  });
  it('다시 열면 진행 중, 쉰 시간은 운동 시간에서 빠짐(두 번 쉬면 합쳐짐), 미실시 운동은 계획 세트 수만큼 살아남', () => {
    const r = W.resumeSession(done, day(19, 30), ex, [done]);
    expect(r).toMatchObject({ status: 'active', endedAt: null, pausedMs: 30 * 60_000 });
    expect(r.items[0]).toEqual(done.items[0]);
    expect(r.items[1]!.skipped).toBeUndefined();
    expect(r.items[1]!.sets).toHaveLength(3);
    expect(clockStart(r)).toBe(day(18, 30)); // 시계는 1시간부터 이어서
    const again = W.finalizeSession(W.updateSet(r, 1, 0, { done: true }), undefined, day(20));
    expect(sessionStats(again).durationSec).toBe(90 * 60); // 18:00~20:00 중 30분 쉼
    expect(W.resumeSession(again, day(20, 10), ex, [again]).pausedMs).toBe(40 * 60_000);
  });
  it('쉰 시간은 백업을 거쳐도 그대로', () => {
    expect(normalizeSession(JSON.parse(JSON.stringify({ ...done, pausedMs: 5000 })))!.pausedMs).toBe(5000);
    expect(normalizeSession(JSON.parse(JSON.stringify(done)))!.pausedMs).toBeUndefined();
  });
});

describe('토글 옵션별 메모', () => {
  const old = { ...press, memo: '시트 4번', memoAt: 100 };
  it('옵션 메모가 없으면 예전 메모가 두 옵션 모두에 보임', () => {
    expect(memoOf(old, '핀')).toEqual({ memo: '시트 4번', memoAt: 100 });
    expect(memoOf(old, '플레이트')).toEqual({ memo: '시트 4번', memoAt: 100 });
  });
  it('한 옵션을 고치면 그 옵션만 바뀌고 날짜도 따로, 예전 메모 칸은 그대로', () => {
    const e = withMemo(old, '플레이트', ' 시트 3번 · 손잡이 높게 ', 500);
    expect(memoOf(e, '플레이트')).toEqual({ memo: '시트 3번 · 손잡이 높게', memoAt: 500 });
    expect(memoOf(e, '핀')).toEqual({ memo: '시트 4번', memoAt: 100 });
    expect(e.memo).toBe('시트 4번');
    expect(withMemo(e, '핀', '시트 4번', 900)).toBe(e); // 같은 내용이면 날짜도 안 바뀜
    expect(memoOf(withMemo(e, '핀', '', 900), '핀')).toEqual({ memo: '', memoAt: null }); // 지우면 그 옵션만 빈 메모
  });
  it('맨몸(어시스트·중량)도 옵션별, 토글 없는 운동은 메모 하나', () => {
    expect(memoOf(withMemo({ ...dips, memo: '' }, '중량', '벨트 10kg', 1), '어시스트').memo).toBe('');
    const plain = ex.find((e) => !e.toggle)!;
    const p2 = withMemo(plain, '아무거나', '메모', 1);
    expect(p2.memo).toBe('메모');
    expect(p2.memos).toBeUndefined();
  });
  it('백업을 거쳐도 옵션 메모 그대로', () => {
    const e = withMemo(old, '플레이트', '시트 3번', 500);
    expect(normalizeExercise(JSON.parse(JSON.stringify(e)))!.memos).toEqual({ 플레이트: { memo: '시트 3번', memoAt: 500 } });
  });
});
