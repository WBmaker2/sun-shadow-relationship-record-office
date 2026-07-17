# 태양·그림자 관계 기록국 기능·UI 개선 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 초등 5~6학년 학생이 성공 피드백을 자기 속도로 읽고, 더 적은 조작으로 세 그래프를 비교하며, 모바일에서도 현재 단계를 바로 이해하도록 개선합니다.

**Architecture:** 기존 단일 세션 상태와 기능별 컴포넌트 구조는 유지합니다. 자동 단계 전환을 명시적 완료 상태와 `다음 사건` 버튼으로 바꾸고, 그래프의 시각 선택기는 세 그래프가 공유하는 한 개의 컨트롤로 통합하며, 모바일 단계 표시는 별도 요약 컴포넌트로 제공합니다.

**Tech Stack:** React 19, TypeScript, CSS, Node test runner, vinext, Sites hosting

## Global Constraints

- 태양 안전 안내와 관측 자료의 과학·수학적 의미를 바꾸지 않습니다.
- 드래그 없이 키보드와 터치로 모든 활동을 완료할 수 있어야 합니다.
- 성공 피드백은 사용자가 다음 버튼을 누르기 전까지 사라지지 않아야 합니다.
- 세 그래프는 서로 다른 세로축과 단위를 유지하고 하나의 공통 시각 선택기를 사용합니다.
- 320px 너비에서도 단계 정보와 주요 버튼이 가로로 잘리지 않아야 합니다.
- 모든 코드 파일은 500줄 미만을 유지합니다.
- 앱 내부 `업데이트 내역`에 `2026-07-17 · v1.1.0` 개선 기록을 최신순으로 추가합니다.

---

## 1. 분석 결과

### 사용한 근거

- 데스크톱 첫 화면: `.gstack/design-reports/screenshots/first-impression.png`
- 모바일·태블릿·데스크톱 비교: `.gstack/design-reports/screenshots/baseline-guide-*.png`
- 기록 복원 화면: `.gstack/design-reports/screenshots/baseline-timeline.png`
- 렌더링 성능: 로컬 기준 전체 로드 약 110ms, 콘솔 오류 없음

### 발견한 문제

| 우선순위 | 문제 | 학생에게 미치는 영향 | 개선 방향 |
|---|---|---|---|
| 높음 | 정답 확인 뒤 0.6~0.9초 만에 자동으로 다음 사건으로 이동 | 성공 문장과 근거를 읽기 전에 화면이 바뀌며 스크린 리더 안내도 끊길 수 있음 | 성공 상태를 유지하고 명시적인 `다음 사건으로` 버튼 제공 |
| 높음 | 세 그래프마다 같은 시각 버튼 5개가 반복됨 | 같은 기능의 버튼이 15개가 되어 키보드 이동과 시각 탐색이 길어짐 | 세 그래프 아래에 공통 시각 선택기 1개만 제공 |
| 높음 | 모바일 단계표가 720px 고정 폭이라 오른쪽 단계가 화면 밖에 있음 | 현재 위치와 남은 사건을 한눈에 알기 어려움 | 모바일 전용 `현재 단계 / 전체 단계` 요약과 진행 막대 제공 |
| 중간 | 시간 카드 오답 피드백이 `앞뒤를 다시 확인`으로만 표시됨 | 어느 카드부터 고쳐야 하는지 알기 어려움 | 처음 어긋난 슬롯을 강조하고 구체적인 시각 힌트 제공 |
| 중간 | 모바일 상단의 교사용·업데이트 링크가 세로로 쌓여 제목과 경쟁함 | 학생용 핵심 제목보다 보조 메뉴가 먼저 눈에 띔 | 모바일에서 보조 메뉴를 작고 균형 잡힌 한 줄로 정리 |
| 다듬기 | 완료 결과에서 12:30만 그래프 기준선으로 표시 | 12:30→14:30 시간차를 결과 화면에서 다시 보기 어려움 | 결과 요약에서 두 시각을 함께 비교하는 배지 제공 |

### 디자인 판단

- 현재의 밝은 관측 기록실 콘셉트, 종이 카드, 청명한 하늘색, 남색 글자 체계는 유지합니다.
- 전체 재디자인보다 학습 속도 제어, 반복 컨트롤 축소, 모바일 정보 구조 개선이 효과가 큽니다.
- 장식 추가는 피하고 현재 콘텐츠의 우선순위와 피드백 상태를 더 명확하게 만듭니다.

## 2. 구현 작업

### Task 1: UX 계약 테스트

**Files:**
- Create: `tests/ux-contract.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Produces: 자동 전환 금지, 공통 시각 선택기, 모바일 단계 요약, 업데이트 기록을 검증하는 회귀 테스트

- [ ] **Step 1:** `setTimeout(onComplete`가 학습 사건 파일에 없고 `다음 사건으로` 문구가 존재해야 한다는 실패 테스트를 작성합니다.
- [ ] **Step 2:** `node --test tests/ux-contract.test.mjs`를 실행해 현재 코드에서 실패하는지 확인합니다.
- [ ] **Step 3:** 공통 선택기와 모바일 단계 요약의 존재를 확인하는 계약 테스트를 추가합니다.
- [ ] **Step 4:** `npm test`가 새 계약 테스트를 포함하도록 스크립트를 갱신합니다.

### Task 2: 학생 속도에 맞춘 단계 이동

**Files:**
- Modify: `src/features/TimelineMission.tsx`
- Modify: `src/features/AnalysisMission.tsx`
- Modify: `src/features/StatementMission.tsx`
- Modify: `src/features/SeasonMission.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Produces: 정답 확인 뒤 유지되는 완료 상태와 명시적 `다음 사건으로` 버튼

- [ ] **Step 1:** 각 사건에 `isComplete` 상태를 추가합니다.
- [ ] **Step 2:** 정답이면 피드백과 다음 버튼을 표시하고 자동 전환 호출을 제거합니다.
- [ ] **Step 3:** 답을 바꾸면 완료 상태가 해제되도록 하여 잘못된 상태가 남지 않게 합니다.
- [ ] **Step 4:** 성공 영역에 `role="status"`와 충분한 대비를 제공합니다.

### Task 3: 그래프 공통 시각 선택기

**Files:**
- Modify: `src/visualization/SmallMultipleCharts.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `selectedPointId`, `onSelect`
- Produces: 세 그래프 전체가 공유하는 시각 버튼 5개와 동기화된 기준선

- [ ] **Step 1:** 각 그래프 내부의 반복 시각 버튼을 제거합니다.
- [ ] **Step 2:** 세 그래프 아래에 `공통 시각 선택` 그룹을 한 번만 렌더링합니다.
- [ ] **Step 3:** 현재 시각의 고도·그림자·기온 값을 한 문장으로 함께 표시합니다.
- [ ] **Step 4:** 모바일에서도 5개 시각 버튼이 44px 이상 크기로 배치되도록 합니다.

### Task 4: 모바일 단계 요약과 구체적 피드백

**Files:**
- Modify: `src/app/SunShadowApp.tsx`
- Modify: `src/features/TimelineMission.tsx`
- Modify: `src/features/ResultRecord.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Produces: 모바일 현재 단계 요약, 첫 오류 슬롯 강조, 결과 시간차 배지

- [ ] **Step 1:** `현재 {n}단계 / 6단계`와 다음 단계 이름을 보여 주는 모바일 요약을 추가합니다.
- [ ] **Step 2:** 모바일에서는 넓은 단계 레일을 숨기고 요약과 진행 막대를 표시합니다.
- [ ] **Step 3:** 시간 카드 순서가 틀리면 처음 어긋난 슬롯에 오류 상태와 구체적 피드백을 표시합니다.
- [ ] **Step 4:** 결과 화면에 `12:30 고도 최고 → 14:30 기온 최고` 비교 배지를 추가합니다.

### Task 5: 업데이트 기록, 검증, 배포

**Files:**
- Modify: `src/app/SunShadowApp.tsx`
- Modify: `package.json`
- Update: `docs/2026-07-17-functional-ui-improvement-plan.md`

**Interfaces:**
- Produces: v1.1.0 업데이트 기록, 검증 결과, 새 Sites 버전

- [ ] **Step 1:** 앱 업데이트 내역에 `2026-07-17 · v1.1.0`과 개선 세 항목을 추가합니다.
- [ ] **Step 2:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`를 실행합니다.
- [ ] **Step 3:** 모바일·데스크톱 화면과 핵심 학습 흐름을 브라우저로 다시 점검합니다.
- [ ] **Step 4:** 문서에 실제 검증 결과와 남은 위험을 기록합니다.
- [ ] **Step 5:** 검증된 소스를 커밋하고 기존 비공개 Sites에 새 버전을 배포합니다.

## 3. 완료 기준

- 정답 뒤 화면이 자동으로 넘어가지 않고 학생이 직접 다음 버튼을 누릅니다.
- 그래프 시각 선택 버튼이 15개에서 5개로 줄어듭니다.
- 모바일에서 단계 레일 때문에 화면이 가로로 잘리지 않습니다.
- 잘못된 시간 순서의 첫 오류 위치를 시각과 문장으로 알 수 있습니다.
- 결과 화면에서 12:30과 14:30의 시간차를 다시 확인할 수 있습니다.
- 업데이트 내역에 v1.1.0이 최신순으로 표시됩니다.
- 타입 검사, 린트, 전체 테스트, 빌드가 모두 통과합니다.

## 4. 구현 기록

구현과 검증이 끝나면 실제 변경 내용, 검사 결과, 배포 주소를 이 절에 추가합니다.
