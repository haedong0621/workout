// 추가 기본 운동 그림 (v2.14.0): 하체·등·팔·어깨·복근 15종 (머신 3종은 machines.ts, 스미스·이지바는 variantArts.ts)
import type { Shape, V } from './iso.ts';
import { add, capsule, mul } from './iso.ts';
import { art, barbell, cable, cylA, dumbbell, flatBench, grounded, pad, place, type BodySpec, type LegSpec, type LimbSpec } from './kit.ts';
import { benchFor, box, grip, legs, pelvisOf, pullupFrame, seatPad, tower, type P } from './gear.ts';
import { SIT, stand } from './poses.ts';

const mid = (p: P): V => mul(add(p.hands.L, p.hands.R), 0.5);
const dbs = (axis: V) => (p: P): Shape[] => [...dumbbell(p.hands.L, axis), ...dumbbell(p.hands.R, axis)];
const HANG: LimbSpec = { ua: [2, 6], fa: [2, 6] };
const backBar = (p: P): V => add(add(p.shMid, mul(p.front, -0.75)), mul(p.spine, 0.35));
const BACK_ARM: LimbSpec = { hand: [-0.75, 3.7, 0.35], pole: [-0.4, 0.6, -1], rel: 'torso' };
const mat = (): Shape[] => [box([-1.5, 0, 0.12], [6.5, 2.6, 0.12], 'pad')];

// ── 1. 바벨 스모 데드리프트: 다리를 넓게, 손은 무릎 안쪽, 상체는 덜 숙임
const SUMO_DN: LegSpec = { th: [50, 48], sh: [-24, 40], ft: 40 };
const SUMO_UP: LegSpec = { th: [0, 26], sh: [0, 20] };
const SUMO_ARM: LimbSpec = { ua: [4, 2], fa: [4, 2] };
export const SUMO_DEADLIFT = art('barbell-sumo-deadlift',
  { body: grounded({ pelvis: [-0.6, 0, 6.4], lean: 34, head: 30, arm: SUMO_ARM, leg: SUMO_DN }), gear: (p) => barbell(mid(p)), yaw: -50 },
  { body: grounded({ pelvis: [0, 0, 9], lean: 2, head: 0, arm: { ua: [6, 2], fa: [6, 2] }, leg: SUMO_UP }), gear: (p) => barbell(mid(p)), yaw: -50 });

// ── 3. 바벨 굿모닝: 바를 등에 메고 엉덩이를 뒤로 빼며 숙임
const gm = (lean: number, knee: number): BodySpec => grounded({ pelvis: [-1.0, 0, 9], lean, head: lean > 30 ? 35 : 0, arm: BACK_ARM, leg: { th: [knee, 8], sh: [-knee * 0.6, 6] } });
export const GOOD_MORNING = art('barbell-good-morning',
  { body: gm(4, 2), gear: (p) => barbell(backBar(p)), yaw: -30 },
  { body: gm(72, 16), gear: (p) => barbell(backBar(p)), yaw: -30 });

// ── 4. 덤벨 스텝업: 박스에 한 발 올리고 → 올라서며 반대 무릎을 듦
const BOX_TOP = 4.2;
const stepBox = (): Shape[] => [box([2.6, 0.2, BOX_TOP / 2], [2.0, 2.4, BOX_TOP / 2], 'pad')];
const stepDn: BodySpec = { pelvis: [-0.4, 0, 8.6], lean: 14, head: 5, arm: HANG,
  leg: { L: { ankle: [2.6, 1.0, BOX_TOP + 0.9], pole: [1, 0, 0.4], ft: 0 }, R: { ankle: [-1.6, -1.0, 0.9], pole: [1, 0, 0], ft: 10 } } };
const stepUp: BodySpec = { pelvis: [2.3, 0, BOX_TOP + 8.6], lean: 4, head: 0, arm: HANG,
  leg: { L: { ankle: [2.6, 1.0, BOX_TOP + 0.9], pole: [1, 0, 0], ft: 0 }, R: { th: [70, 4], sh: [-70, 3], ft: 30 } } };
const STEP_CAM = { yaw: -30, center: [1, 0, 10] as V, floor: [7, 4.5] as [number, number], scale: 5.0 };
export const STEP_UP = art('dumbbell-step-up', { body: stepDn, gear: (p) => [...stepBox(), ...dbs([1, 0, 0])(p)], ...STEP_CAM }, { body: stepUp, gear: (p) => [...stepBox(), ...dbs([1, 0, 0])(p)], ...STEP_CAM });

// ── 6. 덤벨 인클라인 로우: 인클라인 벤치에 가슴을 대고 엎드려 양손 당기기
const IR_LEAN = 55;
const ir = (hand: V, pole: V): BodySpec => ({ pelvis: [0, 0, 8.0], lean: IR_LEAN, head: 20, arm: { hand, pole }, leg: { ankle: [-3.4, 1.5, 0.9], pole: [1, 0.2, 0], ft: 30 } });
const irBench = (p: P): Shape[] => {
  const pel = pelvisOf(p);
  const a = add(add(pel, mul(p.spine, 0.6)), mul(p.front, 1.05));
  const b = add(add(pel, mul(p.spine, 5.2)), mul(p.front, 1.05));
  return [pad(a, b, 2.6, 0.45), capsule(add(a, mul(p.front, 0.4)), [a[0] + 0.6, 0, 0.3], 0.3, 'steel'), capsule(add(b, mul(p.front, 0.4)), [b[0], 0, 0.3], 0.3, 'steel')];
};
export const INCLINE_ROW = art('dumbbell-incline-row',
  { body: ir([4.9, 2.3, 5.4], [-0.3, 1, 0]), gear: (p) => [...irBench(p), ...dbs([1, 0, 0])(p)], yaw: -35, center: [1.0, 0, 7.5], floor: [7.5, 4.5] },
  { body: ir([2.8, 2.5, 8.8], [-1, 0.5, 0.6]), gear: (p) => [...irBench(p), ...dbs([1, 0, 0])(p)], yaw: -35, center: [1.0, 0, 7.5], floor: [7.5, 4.5] });

// ── 8. 바벨 리버스 컬: 손등이 위(오버그립)로 바벨 컬
const RC_LO: LimbSpec = { hand: [1.2, 2.3, 10.0], pole: [-1, 0.2, 0] };
const RC_HI: LimbSpec = { hand: [1.9, 2.3, 13.9], pole: [-1, 0.2, -0.6] };
export const REVERSE_CURL = art('barbell-reverse-curl',
  { body: stand({ arm: RC_LO }), gear: (p) => barbell([p.hands.L[0], 0, p.hands.L[2]], 1), yaw: -30 },
  { body: stand({ arm: RC_HI }), gear: (p) => barbell([p.hands.L[0], 0, p.hands.L[2]], 1), yaw: -30 });

// ── 9. 덤벨 컨센트레이션 컬: 벤치에 앉아 팔꿈치를 허벅지 안쪽에 대고 한 팔 컬
const cc = (hand: V, pole: V): BodySpec => ({ pelvis: [0, 0, 5.4], lean: 38, head: 25,
  arm: { L: { hand, pole }, R: { hand: [2.6, -1.6, 6.6], pole: [-1, -0.5, 0] } }, leg: { L: { th: [86, 22], sh: [-6, 14] }, R: { th: [86, 22], sh: [-6, 14] } } });
const ccGear = (p: P): Shape[] => [...place(flatBench(-0.6, 3.4, 4.6), [], 90, [0, 0, 0]).shapes, ...dumbbell(p.hands.L, [0, 1, 0])];
export const CONCENTRATION_CURL = art('dumbbell-concentration-curl',
  { body: cc([3.4, 0.6, 2.4], [-0.6, 0.4, 0.2]), gear: ccGear, yaw: -50, center: [1, 0, 6.5], floor: [6.5, 5] },
  { body: cc([2.6, 0.5, 6.2], [0.2, 0.4, -1]), gear: ccGear, yaw: -50, center: [1, 0, 6.5], floor: [6.5, 5] });

// ── 10. 덤벨 프리처 컬: 프리처 패드에 위팔을 대고 한 팔
const pr = (arm: LimbSpec): BodySpec => ({ pelvis: [0, 0, 6.0], lean: 14, head: 10, arm: { L: arm, R: { hand: [2.6, -1.8, -1.4], pole: [0, -1, -0.4], rel: 'torso' } }, leg: SIT });
const preacherPad = (p: P): Shape => pad([p.shMid[0] + 0.7, 0, p.shMid[2] - 1.4], [p.shMid[0] + 3.0, 0, p.shMid[2] - 3.6], 3.0, 0.45);
const prGear = (p: P): Shape[] => { const pel = pelvisOf(p); return [...seatPad(p, 2.6), ...legs([pel[0] + 0.2], pel[2] - 1.7), preacherPad(p), capsule([p.shMid[0] + 2.4, 0, p.shMid[2] - 3.4], [p.shMid[0] + 2.4, 0, 0.3], 0.3, 'steel'), ...dumbbell(p.hands.L, [0, 1, 0])]; };
export const DB_PREACHER_CURL = art('dumbbell-preacher-curl',
  { body: pr({ hand: [4.4, 1.4, -3.8], pole: [-0.2, 0.2, 1], rel: 'torso' }), gear: prGear, yaw: -55, center: [1, 0, 8] },
  { body: pr({ hand: [2.0, 1.4, -0.6], pole: [0.5, 0.2, -1], rel: 'torso' }), gear: prGear, yaw: -55, center: [1, 0, 8] });

// ── 11. 벤치 딥스: 벤치 끝을 손으로 짚고 엉덩이를 내림 → 팔 폄
const BD_Z = 4.7;
const bd = (z: number, lean: number): BodySpec => ({ pelvis: [0.6, 0, z], lean, head: 5, arm: { hand: [-0.9, 2.2, BD_Z + 0.2], pole: [-1, 0.3, 0] }, leg: { ankle: [6.8, 1.6, 1.0], pole: [0, 0.2, 1], ft: 100 } });
const bdGear = (): Shape[] => place(flatBench(-3.6, 2.6, BD_Z), [], 0, [0, 0, 0]).shapes;
export const BENCH_DIPS = art('bench-dips',
  { body: bd(6.6, -4), gear: bdGear, yaw: -35, center: [1.5, 0, 6], floor: [8, 4.5] },
  { body: bd(3.6, 4), gear: bdGear, yaw: -35, center: [1.5, 0, 6], floor: [8, 4.5] });

// ── 12. 덤벨 리스트 컬: 앉아서 아래팔을 허벅지에 올리고 손목만 말아 올림
const wc = (curl: boolean): BodySpec => ({ pelvis: [0, 0, 5.4], lean: 30, head: 25, arm: { hand: [4.6, 1.5, curl ? 6.9 : 6.0], pole: [-1, 0.3, 0.2] }, leg: SIT });
const wcGear = (curl: boolean) => (p: P): Shape[] => [...place(flatBench(-1.2, 3.0, 4.6), [], 90, [0, 0, 0]).shapes, ...[p.hands.L, p.hands.R].flatMap((h) => dumbbell(add(h, [0.3, 0, curl ? 0.35 : -0.35]), [0, 1, 0]))];
export const WRIST_CURL = art('dumbbell-wrist-curl', { body: wc(false), gear: wcGear(false), yaw: -40, center: [1.5, 0, 6.5], floor: [6.5, 5] }, { body: wc(true), gear: wcGear(true), yaw: -40, center: [1.5, 0, 6.5], floor: [6.5, 5] });

// ── 13. 케이블 Y 레이즈: 낮은 도르래 두 개(교차), 팔을 Y자로 들어 올림
const yr = (arm: LimbSpec): BodySpec => stand({ lean: 4, arm });
const yrGear = (p: P): Shape[] => [...tower(3.4, 6.2, 1.0), ...tower(3.4, -6.2, 1.0), cable(p.hands.L, [3.4, -5.6, 1.0])[0]!, cable(p.hands.R, [3.4, 5.6, 1.0])[0]!, ...grip(p.hands.L, [1, 0, 0], 0.45), ...grip(p.hands.R, [1, 0, 0], 0.45)];
export const CABLE_Y_RAISE = art('cable-y-raise',
  { body: yr({ hand: [1.6, 0.6, 9.4], pole: [-1, 0.2, 0] }), gear: yrGear, yaw: -70, center: [0.5, 0, 10.5], scale: 4.8, floor: [6, 8] },
  { body: yr({ hand: [2.2, 4.6, 19.6], pole: [-0.3, 0.3, 1] }), gear: yrGear, yaw: -70, center: [0.5, 0, 10.5], scale: 4.8, floor: [6, 8] });

// ── 14. 행잉 니 레이즈: 철봉에 매달려 무릎을 굽혀 가슴 쪽으로
const BAR_Z = 23.0;
const hk = (up: boolean): BodySpec => ({ pelvis: [-0.3 - (up ? 0.5 : 0), 0, BAR_Z - 10.3], lean: up ? -6 : 4, head: 10, arm: { hand: [0.2, 4.2, BAR_Z], pole: [0, 1, 0] },
  leg: up ? { th: [100, 4], sh: [-95, 3], ft: 40 } : { th: [6, 3], sh: [-20, 3], ft: 30 } });
export const HANGING_KNEE_RAISE = art('hanging-knee-raise',
  { body: hk(false), gear: () => pullupFrame(BAR_Z, 0.2, 6.2), yaw: -40, center: [0.5, 0, 13.5], scale: 4.5 },
  { body: hk(true), gear: () => pullupFrame(BAR_Z, 0.2, 6.2), yaw: -40, center: [0.5, 0, 13.5], scale: 4.5 });

// ── 15. 앱 롤아웃: 무릎 꿇고 바퀴를 앞으로 굴려 몸을 폄
const wheel = (p: P): Shape[] => { const h = mid(p); const c: V = [h[0], 0, 0.75]; return [cylA(c, [0, 1, 0], 0.75, 0.35, 'plate'), cylA(c, [0, 1, 0], 0.14, 1.4, 'bar')]; };
const ro = (out: boolean): BodySpec => {
  const lean = out ? 72 : 30;
  const shx = 5.4 * Math.sin((lean * Math.PI) / 180), shz = 3.6 + 5.4 * Math.cos((lean * Math.PI) / 180);
  return { pelvis: [0, 0, 3.6], lean, head: out ? 30 : 40, arm: { hand: [shx + (out ? 4.4 : 1.2), 1.1, 0.75 + 0.15], pole: [0, 1, 0.6] }, leg: { th: [-6, 5], sh: [-95, 4], ft: -100 } };
  void shz;
};
export const AB_ROLLOUT = art('ab-rollout',
  { body: ro(false), gear: (p) => [...mat(), ...wheel(p)], yaw: -25, center: [2, 0, 3.5], floor: [8, 4] },
  { body: ro(true), gear: (p) => [...mat(), ...wheel(p)], yaw: -25, center: [2, 0, 3.5], floor: [8, 4] });

// ── 16. 싯업: 누워 무릎 세우고, 상체를 끝까지 일으킴 (크런치보다 크게)
const HEAD_HANDS: LimbSpec = { hand: [-0.1, 1.2, 2.0], pole: [0, 1, 0.2], rel: 'torso' };
const situp = (lean: number): BodySpec => ({ pelvis: [0, 0, 1.15], lean, head: 20, arm: HEAD_HANDS, leg: { ankle: [4.4, 1.3, 1.25], pole: [0, 0.2, 1], ft: 70 } });
export const SITUP = art('situp',
  { body: situp(-90), gear: mat, yaw: -25, center: [0, 0, 3.5], floor: [7, 4] },
  { body: situp(-10), gear: mat, yaw: -25, center: [0, 0, 3.5], floor: [7, 4] });

// ── 17. 러시안 트위스트: 앉아 상체를 뒤로 기울이고 원판(덤벨)을 좌우로
const rt = (side: 1 | -1): BodySpec => ({ pelvis: [0, 0, 1.15], lean: -40, head: 10, arm: { hand: [3.2, 2.4 * side, 1.4], pole: [0, side, -0.4], rel: 'torso' }, leg: { ankle: [4.0, 1.2, 1.1], pole: [0, 0.2, 1], ft: 70 } });
export const RUSSIAN_TWIST = art('russian-twist',
  { body: rt(1), gear: (p) => [...mat(), ...dumbbell(mid(p), [0, 1, 0])], yaw: -40, center: [1, 0, 3.8], floor: [7, 4] },
  { body: rt(-1), gear: (p) => [...mat(), ...dumbbell(mid(p), [0, 1, 0])], yaw: -40, center: [1, 0, 3.8], floor: [7, 4] });

// ── 18. 케이블 우드찹: 높은 도르래에서 반대쪽 허리 아래로 대각선으로 당김
const wcp = (hand: V, lean: number): BodySpec => stand({ lean, head: 5, arm: { hand, pole: [-0.4, 0.5, -1] }, leg: { th: [4, 12], sh: [-6, 9] } });
const wcpGear = (p: P): Shape[] => { const h = mid(p); return [...tower(2.0, 7.6, 18.0), ...cable(h, [2.0, 7.0, 18.0]), ...grip(h, [0, 0, 1], 0.5)]; };
export const WOODCHOP = art('cable-woodchop',
  { body: wcp([2.4, 3.8, 15.6], 2), gear: wcpGear, yaw: -75, center: [0.5, 1.5, 10], scale: 4.8, floor: [6, 8] },
  { body: wcp([2.4, -3.2, 7.8], 12), gear: wcpGear, yaw: -75, center: [0.5, 1.5, 10], scale: 4.8, floor: [6, 8] });

export const ARTS = [SUMO_DEADLIFT, GOOD_MORNING, STEP_UP, INCLINE_ROW, REVERSE_CURL, CONCENTRATION_CURL, DB_PREACHER_CURL, BENCH_DIPS, WRIST_CURL, CABLE_Y_RAISE, HANGING_KNEE_RAISE, AB_ROLLOUT, SITUP, RUSSIAN_TWIST, WOODCHOP];
void benchFor;
