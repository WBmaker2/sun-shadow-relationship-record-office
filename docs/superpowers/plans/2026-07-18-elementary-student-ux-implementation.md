# 초등학생 자기주도 사용성 개선 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** 초등학교 5~6학년 학생이 모바일과 데스크톱에서 어려운 표현에 막히지 않고, 해야 할 일을 바로 이해하며, 오답 뒤 수정할 위치를 쉽게 찾도록 v1.2.0을 구현합니다.

**Architecture:** 기존 `SunShadowApp` 단계 상태와 기능별 React 컴포넌트 구조를 유지합니다. 화면별 문구와 정보 순서를 개선하고, 문장 활동에 첫 오답 포커스 이동만 추가하며, 새 서버 상태나 저장소는 만들지 않습니다.

**Tech Stack:** React 19, TypeScript 5.9, CSS, Node test runner, vinext, OpenAI Sites

## Global Constraints

- 초등학교 5~6학년 학생이 교사 도움 없이 읽고 진행할 수 있어야 합니다.
- 관측 자료의 시각, 태양 고도, 그림자 길이, 기온 값과 관계 정답은 바꾸지 않습니다.
- 과학 용어는 삭제하지 않고 학생 화면에서는 쉬운 풀이를 먼저 제공합니다.
- 모든 선택지는 키보드와 터치로 조작할 수 있고 최소 44px 터치 영역을 유지합니다.
- 학습 결과를 서버나 브라우저에 저장하지 않습니다.
- 기존 관측 기록실 콘셉트와 기본 색상 체계를 유지합니다.
- 각 코드 파일은 500줄 미만을 유지합니다.
- 버전은 `v1.2.0`, 업데이트 날짜는 `2026-07-18`로 기록합니다.
- 사용자가 현재 `main` 작업 공간에서 구현을 명시적으로 승인했으므로 인라인 방식으로 실행합니다.

---

## 파일 구조

| 파일 | 책임 |
|---|---|
| `tests/ux-contract.test.mjs` | 학생용 문구, 화면 순서, 오답 이동, 진행 상태, v1.2.0 기록 회귀 검사 |
| `src/features/SafetyGuide.tsx` | 안전 약속 진행 수와 시작 조건 안내 |
| `src/features/TimelineMission.tsx` | 기록 복원 과제 안내, 쉬운 조건표, 행동과 맞는 버튼 문구 |
| `src/features/AnalysisMission.tsx` | 그래프·숫자표·문제 순서와 세 단계 풀이 안내 |
| `src/features/StatementMission.tsx` | 쉬운 판정 문구, 첫 오답 계산, 스크롤과 포커스 이동 |
| `src/features/SeasonMission.tsx` | 가장 높은 태양 고도 표현과 구체적인 숫자 힌트 |
| `src/features/ResultRecord.tsx` | 쉬운 완료 기록과 발견 제목 |
| `src/content/observationCase.ts` | 과도한 일반화 문장을 초등학생이 이해할 수 있게 명료화 |
| `src/app/SunShadowApp.tsx` | 계절·결과 진행 상태 구분, 안전 문구, v1.2.0 업데이트 기록 |
| `app/globals.css` | 과제 안내, 자료 영역, 3열 문장 선택, 오답 포커스의 반응형 스타일 |
| `docs/2026-07-18-elementary-student-ux-implementation-record.md` | 구현, 검증, 자체 리뷰, 배포 결과 기록 |

### Task 1: 안전 약속과 기록 복원 안내

**Files:**
- Modify: `tests/ux-contract.test.mjs`
- Modify: `src/features/SafetyGuide.tsx`
- Modify: `src/features/TimelineMission.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: 기존 `checks`, `placedIds`, `dayCase.points`
- Produces: `checkedCount: number`, `.task-prompt`, 학생용 안전·기록 복원 문구

- [x] **Step 1: 실패하는 문구 계약 테스트 작성**

```js
test("시작과 기록 복원에서 해야 할 일과 진행 수를 알려 준다", async () => {
  const [guide, timeline] = await Promise.all([
    readSource("src/features/SafetyGuide.tsx"),
    readSource("src/features/TimelineMission.tsx"),
  ]);

  assert.match(guide, /안전 약속 .*\/3 확인/);
  assert.match(guide, /카메라·망원경·쌍안경/);
  assert.match(guide, /안전 약속 3가지를 모두 확인하면 시작할 수 있어요/);
  assert.match(timeline, /해야 할 일: 가장 이른 시각부터 카드를 눌러요/);
  assert.match(timeline, /기록판에 놓기/);
  assert.doesNotMatch(timeline, /검수된 모형 자료|남중 무렵|통풍되는 곳/);
});
```

- [x] **Step 2: 실패 확인**

Run: `node --test tests/ux-contract.test.mjs`

Expected: 새 테스트가 현재의 `광학 기기`, `기록 열기`, `남중 무렵` 때문에 실패합니다.

- [x] **Step 3: 최소 구현**

```tsx
const checkedCount = Object.values(checks).filter(Boolean).length;

<legend>안전 약속 {checkedCount}/3 확인</legend>
<p className="button-help">
  {allChecked ? "안전 약속을 모두 확인했어요." : "안전 약속 3가지를 모두 확인하면 시작할 수 있어요."}
</p>
```

`TimelineMission`에는 다음 과제 안내와 버튼 문구를 적용합니다.

```tsx
<p className="task-prompt"><strong>해야 할 일:</strong> 가장 이른 시각부터 카드를 눌러요.</p>
<span>기록판에 놓기</span>
```

- [x] **Step 4: 테스트 통과 확인**

Run: `node --test tests/ux-contract.test.mjs`

Expected: 모든 UX 계약 테스트가 통과합니다.

- [x] **Step 5: 커밋**

```bash
git add tests/ux-contract.test.mjs src/features/SafetyGuide.tsx src/features/TimelineMission.tsx app/globals.css
git commit -m "feat: clarify student task guidance"
```

### Task 2: 그래프와 숫자표의 학습 순서 개선

**Files:**
- Modify: `tests/ux-contract.test.mjs`
- Modify: `src/features/AnalysisMission.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `SmallMultipleCharts`, `ObservationTable`, `highlighted`, `setHighlighted`
- Produces: `.analysis-data-column`, `.task-steps`, 그래프 다음에 오는 숫자표

- [x] **Step 1: 실패하는 화면 순서 테스트 작성**

```js
test("그래프 다음에 숫자표를 보고 세 단계로 답을 고른다", async () => {
  const source = await readSource("src/features/AnalysisMission.tsx");
  const charts = source.indexOf("<SmallMultipleCharts");
  const table = source.indexOf("<ObservationTable");
  const question = source.indexOf('<aside className="question-panel">');

  assert.ok(charts < table && table < question);
  assert.match(source, /가장 높은 값과 가장 낮은 값을 찾아요/);
  assert.match(source, /그 아래의 시각을 골라요/);
  assert.match(source, /답과 이유를 확인해요/);
  assert.doesNotMatch(source, /그래프 관제판|관계 판정표|같은 원자료 표|있는 열/);
});
```

- [x] **Step 2: 실패 확인**

Run: `node --test tests/ux-contract.test.mjs`

Expected: 숫자표가 질문 뒤에 있고 기존 어려운 표현이 남아 있어 실패합니다.

- [x] **Step 3: 자료 영역과 문제 영역 재배치**

```tsx
<div className="analysis-grid">
  <div className="analysis-data-column">
    <SmallMultipleCharts selectedPointId={highlighted} onSelect={setHighlighted} />
    <ObservationTable highlighted={highlighted} onSelect={setHighlighted} />
  </div>
  <aside className="question-panel">
    <ol className="task-steps" aria-label="문제 푸는 순서">
      <li>가장 높은 값과 가장 낮은 값을 찾아요.</li>
      <li>그 아래의 시각을 골라요.</li>
      <li>답과 이유를 확인해요.</li>
    </ol>
  </aside>
</div>
```

- [x] **Step 4: 테스트 통과 확인**

Run: `node --test tests/ux-contract.test.mjs`

Expected: 화면 순서와 쉬운 문구 계약이 통과합니다.

- [x] **Step 5: 커밋**

```bash
git add tests/ux-contract.test.mjs src/features/AnalysisMission.tsx app/globals.css
git commit -m "feat: align graph evidence with questions"
```

### Task 3: 문장 활동 압축과 첫 오답 이동

**Files:**
- Modify: `tests/ux-contract.test.mjs`
- Modify: `src/features/StatementMission.tsx`
- Modify: `src/content/observationCase.ts`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `statements`, `answers`, `RelationStatus`
- Produces: `firstWrongIndex: number`, `statement-${id}` 포커스 대상, 쉬운 3열 판정 선택지

- [x] **Step 1: 실패하는 오답 복귀 테스트 작성**

```js
test("문장 확인은 쉬운 세 선택지와 첫 오답 이동을 제공한다", async () => {
  const [mission, content, css] = await Promise.all([
    readSource("src/features/StatementMission.tsx"),
    readSource("src/content/observationCase.ts"),
    readSource("app/globals.css"),
  ]);

  assert.match(mission, /자료와 맞아요/);
  assert.match(mission, /이 자료만으로는 몰라요/);
  assert.match(mission, /너무 넓게 말했어요/);
  assert.match(mission, /firstWrongIndex/);
  assert.match(mission, /scrollIntoView/);
  assert.match(mission, /tabIndex=\{-1\}/);
  assert.match(content, /태양이 가장 높은 시각/);
  assert.match(content, /태양 고도·그림자 길이·기온/);
  assert.match(css, /@media \(max-width: 620px\)[\s\S]*\.decision-buttons\s*\{[\s\S]*grid-template-columns:\s*repeat\(3,\s*1fr\)/);
});
```

- [x] **Step 2: 실패 확인**

Run: `node --test tests/ux-contract.test.mjs`

Expected: 기존 판정 문구와 모바일 단일 열 배치 때문에 실패합니다.

- [x] **Step 3: 첫 오답 계산과 이동 구현**

```tsx
function check() {
  const wrongIndex = statements.findIndex((statement) => answers[statement.id] !== statement.status);
  setChecked(true);
  setFirstWrongIndex(wrongIndex);
  setIsComplete(wrongIndex === -1);

  if (wrongIndex >= 0) {
    requestAnimationFrame(() => {
      const card = document.getElementById(`statement-${statements[wrongIndex].id}`);
      card?.focus({ preventScroll: true });
      card?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "center",
      });
    });
  }
}
```

각 문장 카드는 `id`, `tabIndex={-1}`, 첫 오답 안내를 받고 선택지는 승인된 쉬운 문구를 사용합니다.

- [x] **Step 4: 테스트 통과 확인**

Run: `node --test tests/ux-contract.test.mjs`

Expected: 문장 표현, 오답 이동, 모바일 3열 계약이 통과합니다.

- [x] **Step 5: 커밋**

```bash
git add tests/ux-contract.test.mjs src/features/StatementMission.tsx src/content/observationCase.ts app/globals.css
git commit -m "feat: guide students back to first wrong statement"
```

### Task 4: 계절·결과·진행 상태와 v1.2.0 기록

**Files:**
- Modify: `tests/ux-contract.test.mjs`
- Modify: `src/features/SeasonMission.tsx`
- Modify: `src/features/ResultRecord.tsx`
- Modify: `src/app/SunShadowApp.tsx`
- Modify: `package.json`

**Interfaces:**
- Consumes: 기존 `step`, `stepIndex`, `seasonRecords`, `dayCase`
- Produces: `progressLabel`, `nextLabel`, 학생용 계절·결과 문구, `v1.2.0`

- [x] **Step 1: 실패하는 단계·버전 테스트 작성**

```js
test("마지막 활동과 완료 화면을 구분하고 v1.2.0을 기록한다", async () => {
  const [app, season, result, packageJson] = await Promise.all([
    readSource("src/app/SunShadowApp.tsx"),
    readSource("src/features/SeasonMission.tsx"),
    readSource("src/features/ResultRecord.tsx"),
    readSource("package.json"),
  ]);

  assert.match(app, /마지막 활동/);
  assert.match(app, /다음 · 결과 보기/);
  assert.match(app, /모든 활동 완료/);
  assert.match(app, /2026-07-18 · v1\.2\.0/);
  assert.match(season, /가장 높은 태양 고도/);
  assert.match(season, /겨울 30°·10시간/);
  assert.match(result, /오늘의 관계 찾기 기록/);
  assert.doesNotMatch(result, /세 변량 관계 추론 기록|관측 모형|말할 수 있는 범위/);
  assert.equal(JSON.parse(packageJson).version, "1.2.0");
});
```

- [x] **Step 2: 실패 확인**

Run: `node --test tests/ux-contract.test.mjs`

Expected: 기존 6/6 진행 표현, 계절 용어, 결과 제목, v1.1.0 때문에 실패합니다.

- [x] **Step 3: 단계 파생 문구와 쉬운 결과 문구 구현**

```tsx
const progressLabel = step === "result" ? "모든 활동 완료" : step === "season" ? "마지막 활동" : `현재 ${currentStage}단계 / 6단계`;
const nextLabel = step === "season" ? "다음 · 결과 보기" : nextStep ? `다음 · ${nextStep.label}` : "모든 활동 완료";
```

`package.json`, 푸터, 업데이트 내역은 `v1.2.0 · 2026-07-18`로 맞추고 기존 v1.1.0 기록은 아래에 보존합니다.

- [x] **Step 4: 테스트 통과 확인**

Run: `node --test tests/ux-contract.test.mjs`

Expected: 단계, 쉬운 계절·결과 문구, 버전 계약이 통과합니다.

- [x] **Step 5: 커밋**

```bash
git add tests/ux-contract.test.mjs src/features/SeasonMission.tsx src/features/ResultRecord.tsx src/app/SunShadowApp.tsx package.json package-lock.json
git commit -m "feat: complete student friendly v1.2 flow"
```

### Task 5: 구현 기록, 전체 검증, 배포

**Files:**
- Create: `docs/2026-07-18-elementary-student-ux-implementation-record.md`
- Modify: `docs/superpowers/plans/2026-07-18-elementary-student-ux-implementation.md`

**Interfaces:**
- Consumes: Tasks 1~4의 검증된 UI와 v1.2.0
- Produces: 검증·자체 리뷰·배포 결과 기록과 새 Sites 버전

- [x] **Step 1: 정적 검사와 전체 자동 검사**

Run:

```bash
npm run typecheck
npm run lint
npm test
```

Expected: 타입 오류 0건, 린트 오류 0건, 모든 자동 테스트와 빌드 통과.

- [x] **Step 2: 모바일·태블릿·데스크톱 실사용 검증**

검증 화면은 375×812, 768×1024, 1280×900으로 확인합니다. 모바일에서 안전 약속, 기록 오배치, 그래프 오답, 문장 오답 자동 이동, 계절 오답, 결과 완료를 직접 진행합니다. 키보드 포커스, 가로 넘침, 콘솔 오류도 확인합니다.

- [x] **Step 3: 승인 설계와 구현 비교 검토**

`docs/superpowers/specs/2026-07-18-elementary-student-ux-design.md`의 완료 조건 9개를 구현과 대조합니다. 누락은 수정하고 관련 검사를 다시 실행합니다.

- [x] **Step 4: 구현 기록 작성**

문서에 다음 표를 실제 결과로 채웁니다.

```md
| 검사 | 결과 |
|---|---|
| 타입 검사 | 통과 |
| 린트 | 통과 |
| 자동 테스트·빌드 | 통과 |
| 375×812 전체 흐름 | 통과 |
| 첫 오답 이동 | 통과 |
| 콘솔 오류 | 0건 |
```

- [x] **Step 5: 구현과 기록 커밋**

```bash
git add docs/2026-07-18-elementary-student-ux-implementation-record.md docs/superpowers/plans/2026-07-18-elementary-student-ux-implementation.md
git commit -m "test: verify elementary student ux improvements"
```

- [x] **Step 6: 원격 소스 푸시와 기존 Sites 배포**

`main` 구현 커밋을 Sites 소스 원격에 푸시하고 `.openai/hosting.json`의 기존 Sites 프로젝트에 새 버전을 저장·배포했습니다. 운영 주소에서 HTTP 200, `v1.2.0`, 쉬운 안전 안내를 다시 확인했습니다. 이 작업 폴더에는 일반 GitHub 원격이 설정되어 있지 않아 별도 GitHub 푸시는 생략했습니다.

- [x] **Step 7: 최종 완료 표시**

이 계획의 모든 체크박스를 완료로 바꾸고 배포 주소, Sites version 3, 남은 실제 학생·Safari 실기기 확인 범위를 구현 기록에 추가했습니다.
