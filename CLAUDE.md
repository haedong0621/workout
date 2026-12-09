# 운동 일지 — 작업 규칙

아이폰 홈 화면에 추가해서 쓰는 개인 운동 기록 PWA. 서버 없음, 기록은 폰의 IndexedDB에만 저장.
기능 목록·아이폰 문제 이력·미결 사항은 `HANDOFF.md`를 먼저 읽는다.

## 명령어

```bash
npm ci              # 설치
npm run dev         # 개발 서버 (src/index.html)
npm run check       # 타입 검사 + 단위 테스트 + 빌드  ← 커밋 전에 항상
npm run e2e         # 빌드 후 화면 테스트(Playwright, 아이폰 크기 Chromium)
```

## 구조 (의존 방향: 위 → 아래만 import)

```
src/features/*   화면별 기능 (home, workout, routine, library, history, body, settings, exercises)
src/app/         뼈대: App.tsx(탭바·미니바), router.ts(해시 라우터), routes.ts(화면 등록표)
src/ui/          공용 컴포넌트 (시트·대화상자·토스트·차트·칩·썸네일) — 데이터 변경 코드 없음
src/store/       상태(@preact/signals) + 변경 함수(actions). 모든 저장은 여기서만
src/services/    브라우저 기능: 시계, 휴식 타이머, 소리, 알림, 화면 켜짐, 뷰포트 보정, 파일, SW
src/data/        저장소(IndexedDB / 메모리) + 읽기·마이그레이션 적용
src/domain/      순수 로직과 타입 (DOM 없음 → tests/unit 에서 테스트)
src/lib/         형식·숫자·id 도우미
```

- `domain/`은 DOM·store를 import하지 않는다. 계산·변환 로직은 여기에 순수 함수로 두고 테스트한다.
- 화면 코드는 `@/store`(index.ts)만 통해 상태를 읽고 바꾼다. 배열·객체를 직접 고치지 말고 actions(새 객체로 교체)를 쓴다.
- 저장은 `store/core.ts`의 `track()` 줄에 순서대로 들어간다. 새 저장 함수도 `track(() => repo.xxx())` 형태로.
- 시트는 `openSheet()` / `confirmSheet()` / `promptSheet()` / `choiceSheet()` (Promise로 결과 반환).

## 기능 추가 방법

- **새 화면**: `src/features/<이름>/<Name>Page.tsx` 작성 → `src/app/routes.ts`에 한 줄 추가 (탭이면 `TABS`에도).
- **기록에 새 필드**: `domain/types.ts`에 선택 필드(`?`)로 추가 → `domain/normalize.ts`에서 기본값 처리 → 테스트.
  기존 기록을 변환해야 하면 `domain/migrations.ts`에 단계 추가(+ `tests/unit/data.test.ts`에 이전→새 형식 테스트).
- **새 설정**: `Settings` 타입 + `DEFAULT_SETTINGS`에 추가하면 저장·백업·복원이 자동으로 따라온다.
- **새 저장소(store) 종류**가 필요하면 `data/schema.ts`의 `DB_VERSION`을 올려야 한다 — 되돌리기가 어려우니 사용자와 상의.

## 운동 분류 규칙 (사용자와 확정 — 바꾸려면 먼저 상의)

- 원본: `src/domain/catalog.ts` (기본 운동 목록 97개 + 규칙), 테스트 `tests/unit/catalog.test.ts`.
- **이름 = [장비] + 운동 이름**, 생략 없음(바벨 벤치 프레스, 케이블 랫 풀다운, 머신 핵 스쿼트). 맨몸 운동만 장비 말 없이(딥스, 풀업).
- **토글 옵션은 항상 2개**: 바(직선 운동 = 바벨·스미스 / 바가 호를 그리는 운동 = 바벨·이지바: 컬·프리처 컬·라트익·업라이트 로우) · 머신(핀·플레이트) · 맨몸(어시스트·중량, 0kg = 체중).
- **덤벨·케이블은 토글 없이 각자 별도 운동.** 이지바는 바 토글 안의 옵션. 그립·자세가 다르면(인클라인, 리버스 그립, 해머 …) 별도 운동.
- 토글을 고르면 제목이 바뀜: 바벨 런지 → 스미스 런지 / 바벨 컬 → 이지바 컬 / 머신 레그 프레스 (핀) / 어시스트 딥스. **목록에는 마지막에 쓴 옵션 이름으로 보임.**
- 기록은 옵션별로 따로(기록 항목 `opt`). 맨몸만 어시스트·중량이 체중 기준 한 줄로 이어짐.
- 다른 이름(`aka`)으로도 검색되고, 예전 백업을 옮길 때도 씀. 예전 백업 변환: `node scripts/convert-backup.ts 원본 결과 [답.json]`.
- id: 예전 seed id 유지, 새 운동은 맨 뒤 번호로만. 합쳐진 예전 id는 `RETIRED_SEEDS`.
- 기본 운동을 새로 추가하면 이미 쓰던 폰에는 자동으로 안 들어감(기본 목록은 처음 설치 때만) → `domain/migrations.ts`에 `addSeeds(d, ['seed-N'])` 단계를 추가(CURRENT_SCHEMA +1). 그림도 같이(`catalogArt.ts` + `npm run ex-art <그림id...>`).

## 데이터 호환 (깨면 사용자 기록이 사라짐)

- IndexedDB 이름 `workout-log`, 버전 1, 저장소 `exercises/routines/sessions/body/images/meta` 유지.
- 필드 이름 변경·삭제 금지. 기본 운동 id(`seed-0`…) 변경 금지. 휴식 타이머 localStorage 키 `workout-log-rest` 유지.
- 백업 파일 형식 `{ app:'workout-log', version:1, schema, data }` — 이전 앱(v1.x)도 읽을 수 있게 `version`은 1 유지.
- 기록에는 운동 이름·부위·장비·종류를 저장 시점 값으로 복사해 둔다(이름을 바꿔도 과거 기록 표기 유지).
- 호환 확인용 픽스처: `tests/fixtures/v1-backup.json` (이전 앱 v1.0.6이 실제로 만든 백업).

## 배포

- **작업 순서(사용자 결정, 반드시 지킴)**:
  1. 피그마 디자인 먼저 반영 → 2. 앱 코드 반영(작업 브랜치에만 커밋·푸시) → 3. `npm run check`·`npm run e2e` 통과
  → 4. **사용자에게 결과(앱 스크린샷 등)를 보여 주고 배포해도 되는지 확인받기** → 5. 승인받은 뒤에만 main에 푸시(=배포).
- main 푸시는 PR 없이 바로 해도 되지만, 4번 확인 없이는 절대 하지 않는다.
- `main`에 푸시 → GitHub Actions(`.github/workflows/deploy.yml`)가 검사 후 `dist/`를 GitHub Pages에 배포.
  (저장소 Settings → Pages → Source = **GitHub Actions** 이어야 함)
- 서비스 워커(`sw.js`)는 빌드 때 자동 생성, 버전도 파일 해시로 자동. 손으로 올릴 필요 없음.
- 설정 화면에 보이는 버전은 `package.json`의 `version` — 기능을 바꿔 배포할 때 올린다.
- 새 버전이 배포되면 앱에 "새 버전이 준비됐어요 → 새로고침" 안내가 뜬다.
- 저장소 맨 위에 `index.html`을 두지 않는다(진입 페이지는 `src/index.html`). Pages 설정이 예전 방식이어도 폰의 앱이 깨진 화면을 캐시하지 않게 하려는 것.

## 브랜드(아이콘·스플래시)

- 앱 아이콘·이름 픽셀아트 원본: `src/brand/pixelArt.ts`. 고친 뒤 `npm run icons`로 PNG를 다시 만들고 커밋.
- 스플래시는 `build/splash-plugin.ts`가 빌드 때 `src/index.html`의 `<!--splash-->` 자리에 넣고, `services/splash.ts`가 최소 0.8초 뒤 숨김.
- 기본 운동 그림(사용자 확정 규칙): 기본 운동 97개 전부 + 토글 옵션별(스미스 = 스미스 머신, 플레이트 = 레버에 원판, 핀 = 중량 스택, 이지바 = W자 바, 맨몸 옵션은 한 장) = 145장, 2프레임.
  - 같은 운동은 사람 자세·카메라 각도가 같고 장비만 다름. 머신 레버는 회전축에서 한 덩어리로 돌기만 함(`lever.ts`, 모양이 바뀌면 안 됨).
  - 기본 운동은 사진·움짤을 바꿀 수 없고 항상 이 그림(옵션 바꾸면 그림도 바뀜). 직접 만든 운동만 사진·움짤.
  - 원본 `src/brand/exercises/`: `kit.ts`(자세 IK·회전·장면) · `machine.ts`(프레임·스택·스미스 부품) · `lever.ts` · 부위별 파일 · `machines.ts`(핀/플레이트) · `variantArts.ts`(스미스/이지바). 연결표 `catalogArt.ts`(카탈로그 id → 그림 id, 옵션 접미사). 고친 뒤 `npm run ex-art`로 `public/exercises/*.png` 다시 만들고 커밋(전체 15분 정도).
- 루틴 그림(11종 픽셀 근육 지도): 원본 `src/brand/routines/pictogram.ts`(그리는 법) + `src/domain/routineArt.ts`(목록·자동 추천 규칙). 고친 뒤 `npm run routine-art`로 `public/routines/*.png`를 다시 만들고 커밋. 스타일(사용자 확정): 레퍼런스 정면·뒷모습 근육도 비율(등 = 승모 마름모·어깨뼈·광배 날개·허리 마름모·옆구리), 연한 몸 바탕 한 색 + 그보다 살짝 진한 조각(근육·머리·목·손·발)을 2칸 틈으로 퍼즐처럼 배치(선 없음), 강조는 산호색. 조각은 단순하게.
- 디자인 작업 순서: 피그마(`00 브랜드`, `01 화면 플로우`)를 먼저 고치고 → 코드 반영.

## 아이폰 주의

- 하단 탭바·안전영역 보정(`services/viewport.ts`, `styles/layout.css`)은 실기기 스크린샷으로만 확인 가능. 바꿀 땐 사용자에게 확인 요청.
- 소리: 기본 'mix'(WebAudio + audioSession ambient)로 다른 앱 음악을 끊지 않게 함.
- iOS 15 대응: `structuredClone` 대신 `lib/clone.ts`, 빌드 타깃 safari15.

## 사용자 선호

- 한국어, 짧고 쉬운 설명. 확인되지 않은 것은 "추정"이라고 밝힌다.
- 공개 저장소: 개인 정보(이메일 등)를 파일·커밋에 넣지 않는다.
- 다른 앱의 이름·로고·고유 디자인·콘텐츠는 복제하지 않는다.
