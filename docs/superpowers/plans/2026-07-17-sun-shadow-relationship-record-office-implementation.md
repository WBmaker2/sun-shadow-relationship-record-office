# 태양·그림자 관계 기록국 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 초등 5~6학년 학생이 검수된 하루 관측 자료를 시간순으로 복원하고, 태양 고도·그림자 길이·기온의 관계와 시간차를 표·그래프·근거 문장으로 설명하는 정적 교육용 웹앱을 완성합니다.

**Architecture:** Sites의 Vite·React·TypeScript 구조를 유지하되, 관측 콘텐츠와 순수 판정 함수, 학습 단계 화면, 작은 다중 그래프를 분리합니다. 사용자 진행 상태는 React 메모리에만 두며 저장소·권한·외부 데이터 요청은 사용하지 않습니다.

**Tech Stack:** Vite, React, TypeScript, CSS, Vitest, React Testing Library, Sites hosting

## Global Constraints

- 대상은 초등 5~6학년이며 한 문장은 가능한 한 30자 안팎으로 작성합니다.
- 태양을 직접 보거나 카메라·광학 기기를 태양으로 향하게 하지 않는 안전 안내를 첫 화면에 표시합니다.
- 같은 장소·날짜·50cm 수직 막대·평평한 바닥·그늘지고 통풍되는 기온 측정 조건을 고정합니다.
- 태양 고도·그림자 길이·기온은 같은 시간축을 쓰되 서로 다른 단위의 작은 그래프 세 개로 표시합니다.
- 드래그 없이 버튼, 라디오, 체크박스, 방향키로 모든 활동을 완료할 수 있어야 합니다.
- 로그인, 서버, 분석, 사용자 데이터 저장, 위치·카메라·센서 권한, 외부 CDN을 사용하지 않습니다.
- 화면에 `업데이트 내역` 버튼과 `2026-07-17 · v1.0.0` 최초 기록을 제공합니다.
- 모든 코드 파일은 500줄 미만으로 유지합니다.
- 이번 작업은 기본 비공개 Sites 게시까지 포함하며 GitHub·HVC 등록·정적 갤러리 동기화는 포함하지 않습니다.

---

### Task 1: 프로젝트 골격과 도메인 계약

**Files:**
- Create: `src/domain/types.ts`
- Create: `src/content/observationCase.ts`
- Create: `src/domain/observationRules.test.ts`
- Create: `src/domain/observationRules.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `ObservationPoint`, `DayObservationCase`, `SeasonRecord`, `RelationshipStatement`
- Produces: `sortObservationPoints(points)`, `findExtrema(points)`, `validateObservationCase(observationCase)`

- [ ] **Step 1: Write the failing domain tests**

```ts
it('sorts five observations by order', () => {
  expect(sortObservationPoints([...dayCase.points].reverse()).map((point) => point.clockTime))
    .toEqual(['08:30', '10:30', '12:30', '14:30', '16:30'])
})

it('finds the shared solar peak and shadow minimum plus delayed temperature peak', () => {
  expect(findExtrema(dayCase.points)).toEqual({
    solarPeakId: 'p-1230',
    shadowMinimumId: 'p-1230',
    temperaturePeakId: 'p-1430',
    temperatureLagMinutes: 120,
  })
})

it('accepts shadow lengths within the rounded geometry tolerance', () => {
  expect(validateObservationCase(dayCase)).toEqual([])
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- src/domain/observationRules.test.ts`

Expected: FAIL because `observationRules` and the representative case do not exist yet.

- [ ] **Step 3: Implement the minimal domain functions and fixed data**

```ts
export function findExtrema(points: ObservationPoint[]) {
  const solarPeak = maxBy(points, (point) => point.solarElevationDeg)
  const shadowMinimum = minBy(points, (point) => point.shadowLengthCm)
  const temperaturePeak = maxBy(points, (point) => point.airTemperatureC)
  return {
    solarPeakId: solarPeak.id,
    shadowMinimumId: shadowMinimum.id,
    temperaturePeakId: temperaturePeak.id,
    temperatureLagMinutes: minutesBetween(solarPeak.clockTime, temperaturePeak.clockTime),
  }
}
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- src/domain/observationRules.test.ts`

Expected: PASS with three domain tests.

### Task 2: 단계 상태와 관계 판정

**Files:**
- Create: `src/app/sessionReducer.ts`
- Create: `src/app/sessionReducer.test.ts`
- Create: `src/domain/relationshipJudge.ts`
- Create: `src/domain/relationshipJudge.test.ts`
- Create: `src/content/statements.ts`

**Interfaces:**
- Consumes: `ObservationPoint`, `RelationshipStatement`
- Produces: `SessionState`, `SessionAction`, `sessionReducer(state, action)`
- Produces: `judgeStatement(statement, decision, evidencePointIds)`

- [ ] **Step 1: Write failing reducer and relationship tests**

```ts
it('does not open the activity until safety and conditions are confirmed', () => {
  const first = sessionReducer(initialSessionState, { type: 'START_CASE' })
  expect(first.step).toBe('model-and-safety-guide')
})

it('resets dependent answers when a timeline choice changes', () => {
  const next = sessionReducer(completedAnalysisState, {
    type: 'PLACE_TIME_CARD', slotId: 'slot-1', pointId: 'p-0830',
  })
  expect(next.selectedExtrema).toEqual({ solar: null, shadow: null, temperature: null })
  expect(next.statementDecisions).toEqual({})
})

it('requires the evidence points declared by a supported statement', () => {
  expect(judgeStatement(supportedStatement, 'supported', ['p-1230'])).toBe(false)
  expect(judgeStatement(supportedStatement, 'supported', ['p-1230', 'p-1430'])).toBe(true)
})
```

- [ ] **Step 2: Run the focused tests and verify RED**

Run: `npm test -- src/app/sessionReducer.test.ts src/domain/relationshipJudge.test.ts`

Expected: FAIL because reducer transitions and relationship evidence rules are missing.

- [ ] **Step 3: Implement guarded transitions and evidence checking**

```ts
export function judgeStatement(
  statement: RelationshipStatement,
  decision: RelationshipStatement['status'],
  evidencePointIds: string[],
) {
  return decision === statement.status
    && statement.requiredPointIds.every((id) => evidencePointIds.includes(id))
}
```

- [ ] **Step 4: Run the focused tests and verify GREEN**

Run: `npm test -- src/app/sessionReducer.test.ts src/domain/relationshipJudge.test.ts`

Expected: PASS with guarded navigation, dependent-state reset, and evidence validation covered.

### Task 3: 학생 학습 화면과 작은 그래프

**Files:**
- Create: `src/app/App.tsx`
- Create: `src/app/App.test.tsx`
- Create: `src/features/guide/SafetyGuide.tsx`
- Create: `src/features/timeline/TimelineBoard.tsx`
- Create: `src/features/analysis/RelationshipLab.tsx`
- Create: `src/features/season/SeasonExtension.tsx`
- Create: `src/features/result/InferenceRecord.tsx`
- Create: `src/visualization/AlignedSmallMultiples.tsx`
- Create: `src/visualization/ObservationTable.tsx`
- Create: `src/components/AppDialog.tsx`
- Create: `src/components/UpdateHistory.tsx`

**Interfaces:**
- Consumes: the fixed observation case, session reducer, extrema result, relationship statements
- Produces: accessible guide, timeline, three aligned graphs, statement review, season extension, and result record

- [ ] **Step 1: Write failing accessible-flow tests**

```tsx
it('requires the safety agreement before opening the record board', async () => {
  render(<App />)
  expect(screen.queryByRole('heading', { name: '하루 기록 복원' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('checkbox', { name: /태양을 직접 보지 않/ }))
  await user.click(screen.getByRole('button', { name: '안전하게 시작하기' }))
  expect(screen.getByRole('heading', { name: '하루 기록 복원' })).toBeInTheDocument()
})

it('opens update history without losing the current step', async () => {
  render(<App />)
  await user.click(screen.getByRole('button', { name: '업데이트 내역' }))
  expect(screen.getByText('2026-07-17 · v1.0.0')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run the component test and verify RED**

Run: `npm test -- src/app/App.test.tsx`

Expected: FAIL because the app flow and dialogs do not exist.

- [ ] **Step 3: Implement the complete staged learning flow**

```tsx
<main id="main-content">
  <ProgressHeader currentStep={state.step} />
  {state.step === 'model-and-safety-guide' && <SafetyGuide state={state} dispatch={dispatch} />}
  {state.step === 'timeline-reconstruction' && <TimelineBoard points={dayCase.points} state={state} dispatch={dispatch} />}
  {analysisSteps.includes(state.step) && <RelationshipLab points={dayCase.points} state={state} dispatch={dispatch} />}
  {state.step === 'season-extension' && <SeasonExtension records={seasonRecords} state={state} dispatch={dispatch} />}
  {state.step === 'result' && <InferenceRecord state={state} points={dayCase.points} />}
</main>
```

- [ ] **Step 4: Run the component test and verify GREEN**

Run: `npm test -- src/app/App.test.tsx`

Expected: PASS for safety gating, keyboard-operable actions, update history, and state preservation.

### Task 4: 시각 디자인, 반응형, 문서와 메타데이터

**Files:**
- Create: `src/styles/globals.css`
- Create: `src/styles/components.css`
- Modify: `app/page.tsx`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Create: `README.md`
- Create: `docs/curriculum-alignment.md`
- Create: `docs/observation-model.md`
- Create: `docs/privacy-and-safety.md`
- Create: `docs/teacher-guide.md`

**Interfaces:**
- Consumes: all product components and Sites metadata contract
- Produces: a clear paper-card observation-office interface at 320px through desktop widths

- [ ] **Step 1: Add a failing structural test for metadata and responsive hooks**

```ts
it('uses product metadata and three separate graph regions', () => {
  expect(document.title).toContain('태양·그림자 관계 기록국')
  expect(screen.getAllByRole('img', { name: /그래프/ })).toHaveLength(3)
})
```

- [ ] **Step 2: Run the structural test and verify RED**

Run: `npm test -- src/app/App.test.tsx`

Expected: FAIL until metadata, graph names, and product styles are wired.

- [ ] **Step 3: Implement the product visual system and documentation**

```css
:root {
  --sky: #dff3ff;
  --ink: #16324a;
  --paper: #fffdf6;
  --sun: #f4b942;
  --shadow: #52677a;
  --temperature: #d8583b;
  --focus: #5b3fd3;
}

button, input, [role='button'] { min-height: 44px; }
@media (max-width: 560px) { .observation-grid { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto; transition: none !important; } }
```

- [ ] **Step 4: Run the full component suite and verify GREEN**

Run: `npm test`

Expected: PASS with no failed tests.

### Task 5: 최종 검증과 Sites 게시

**Files:**
- Modify: `.openai/hosting.json` only if the generated Sites configuration requires project metadata
- Create: `public/og.png` only when the generated social card passes text inspection

**Interfaces:**
- Consumes: complete app and Sites project configuration
- Produces: verified static build and deployed private Sites URL

- [ ] **Step 1: Run content, test, and build verification**

Run: `npm test`

Expected: all tests pass.

Run: `npm run build`

Expected: exit code 0 and Cloudflare Worker-compatible ESM output.

- [ ] **Step 2: Review requirements and file sizes**

Run: `find app src -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' \) -print0 | xargs -0 wc -l`

Expected: every code file remains below 500 lines.

- [ ] **Step 3: Review the final diff and visible learning contract**

Confirm: safety gate, fixed conditions, time ordering, three separate graph axes, shared 12:30 extrema, delayed 14:30 temperature peak, statement limits, season extension, keyboard controls, update history, and no persistence or permissions.

- [ ] **Step 4: Publish with Sites and verify the resulting URL**

Expected: the deployment completes and the returned URL opens the finished app.

