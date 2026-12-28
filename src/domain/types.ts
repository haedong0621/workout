// 앱 전체에서 쓰는 데이터 모양. IndexedDB·백업 파일에 이 모양 그대로 저장됩니다.
// ⚠️ 필드 이름을 바꾸거나 지우면 기존 폰의 기록과 백업 파일을 못 읽어요.
//    바꿔야 하면 src/domain/migrations.ts 에 변환 단계를 추가하세요.

export type ExerciseKind = 'normal' | 'assist' | 'bodyweight';
/** 장비 토글 종류: bar = 바벨·스미스, ez = 바벨·이지바, machine = 핀·플레이트, body = 어시스트·중량 (domain/catalog.ts) */
export type ExerciseToggle = 'bar' | 'ez' | 'machine' | 'body';
export type SetType = 'N' | 'W' | 'F' | 'D';

export interface Exercise {
  id: string;
  name: string;
  part: string;
  equip: string;
  kind: ExerciseKind;
  /** 종목별 휴식(초). null이면 기본값 사용 */
  rest: number | null;
  imageId: string | null;
  memo: string;
  /** 메모를 마지막으로 고친 시각 */
  memoAt: number | null;
  fav: boolean;
  /** 고정해 둔 지난 기록(세션 id) */
  pinned: string[];
  /** 기본 제공 운동인지 */
  seed: boolean;
  /** 장비 토글 종류 (없으면 토글 없음) */
  toggle?: ExerciseToggle | null;
  /** 다른 이름 — 검색용 */
  aka?: string[];
  /** 토글 옵션별 메모(핀·플레이트 등). 옵션 메모가 없으면 memo(예전 메모)를 보여 줌 */
  memos?: Record<string, OptionMemo>;
  createdAt: number;
}

export interface OptionMemo {
  memo: string;
  memoAt: number | null;
}

export interface RoutineItem {
  exerciseId: string;
  setCount: number;
  /** 이 루틴에서 쓸 토글 옵션 (없으면 마지막에 쓴 옵션) */
  opt?: string;
}

export interface Routine {
  id: string;
  name: string;
  emoji: string;
  imageId: string | null;
  createdAt: number;
  items: RoutineItem[];
  /** 속한 그룹(Settings.routineGroups 의 id). 없으면 그룹 밖 */
  groupId?: string | null;
  /** 홈에서 끌어서 정한 순서(작을수록 위). 없으면 최근에 한 순 */
  order?: number;
  /** 고른 루틴 그림(routineArt.ts 의 id). 없으면 운동 부위로 자동 추천. 사진(imageId)이 있으면 사진이 우선 */
  art?: string | null;
}

/** 루틴 그룹 — 사용자가 직접 만들고 이름 짓는 묶음 */
export interface RoutineGroup {
  id: string;
  name: string;
}

export interface WorkoutSet {
  /** 입력 무게(kg). 어시스트는 핀 무게, 체중 운동은 추가 무게 */
  w: number;
  /** 횟수 */
  r: number;
  t: SetType;
  done: boolean;
  /** 실패(F) 세트: 원래 하려던 횟수 (실패로 바꾼 순간의 횟수) */
  goal?: number;
  /** 자세 무너짐: 횟수는 채웠지만 뒤쪽 동작이 무너짐 (웜업 말고 모든 종류). 볼륨은 그대로, 진행 판단에선 미달 */
  sloppy?: boolean;
}

/** 운동 기록 안의 종목. 이름·부위 등은 기록한 시점 값으로 복사해 둡니다. */
export interface SessionItem {
  exerciseId: string;
  name: string;
  part: string;
  equip: string;
  kind: ExerciseKind;
  /** 고른 토글 옵션 (바벨/스미스, 핀/플레이트, 어시스트/중량) — 기록은 옵션별로 따로 */
  opt?: string;
  sets: WorkoutSet[];
  /** 대체 운동: 원래 하려던(루틴의) 운동. 오늘만 이 운동으로 대신함 */
  sub?: SubstituteOf;
  /** 미실시: 운동을 마칠 때 세트를 하나도 안 한 운동 (sets는 비어 있음) */
  skipped?: boolean;
  /** 미실시일 때 계획했던 세트 수 */
  planned?: number;
}

export interface SubstituteOf {
  exerciseId: string;
  name: string;
  opt?: string;
}

export type SessionStatus = 'active' | 'done';

export interface Session {
  id: string;
  name: string;
  routineId: string | null;
  startedAt: number;
  endedAt: number | null;
  status: SessionStatus;
  /** 볼륨 계산에 쓴 체중 */
  bw: number;
  items: SessionItem[];
  /** 쉰 시간(ms): 끝낸 운동을 "이어서 하기"로 다시 열 때까지의 시간. 운동 시간에서 뺌 */
  pausedMs?: number;
}

export interface BodyEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  weight?: number;
  muscle?: number;
  fat?: number;
}

export type BodyMetric = 'weight' | 'muscle' | 'fat';

export type SoundMode = 'mix' | 'loud';

export interface Settings {
  restDefault: number;
  restAuto: boolean;
  sound: boolean;
  soundMode: SoundMode;
  notify: boolean;
  keepAwake: boolean;
  includeWarmup: boolean;
  lastBackupAt: number;
  activeSessionId: string | null;
  seeded: boolean;
  bodyweight: number;
  iosTipDismissed: boolean;
  /** 루틴 그룹 목록(보이는 순서) */
  routineGroups: RoutineGroup[];
  /** 접어 둔 그룹 id */
  collapsedGroups: string[];
}

export interface ImageRecord {
  id: string;
  blob: Blob;
  type: string;
}

/** 메모리에 올려 두는 전체 데이터 */
export interface AppData {
  exercises: Exercise[];
  routines: Routine[];
  sessions: Session[];
  body: BodyEntry[];
  settings: Settings;
}

export type CollectionName = 'exercises' | 'routines' | 'sessions' | 'body';
export interface CollectionMap {
  exercises: Exercise;
  routines: Routine;
  sessions: Session;
  body: BodyEntry;
}
