import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const readSource = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("학생이 성공 피드백을 읽고 직접 다음 사건으로 이동한다", async () => {
  const sources = await Promise.all([
    "src/features/TimelineMission.tsx",
    "src/features/AnalysisMission.tsx",
    "src/features/StatementMission.tsx",
    "src/features/SeasonMission.tsx",
  ].map(readSource));
  const combined = sources.join("\n");

  assert.doesNotMatch(combined, /setTimeout\s*\(\s*onComplete/);
  assert.ok((combined.match(/다음 사건으로/g) ?? []).length >= 4);
});

test("세 그래프는 하나의 공통 시각 선택기를 사용한다", async () => {
  const source = await readSource("src/visualization/SmallMultipleCharts.tsx");

  assert.equal((source.match(/className="chart-time-buttons"/g) ?? []).length, 1);
  assert.match(source, /shared-time-selector/);
  assert.match(source, /공통 시각 선택/);
});

test("모바일 단계 요약과 최신 업데이트 기록을 제공한다", async () => {
  const [app, css] = await Promise.all([
    readSource("src/app/SunShadowApp.tsx"),
    readSource("app/globals.css"),
  ]);

  assert.match(app, /mobile-step-summary/);
  assert.match(app, /현재 .*단계/);
  assert.match(css, /@media \(max-width: 620px\)[\s\S]*\.step-rail\s*\{\s*display:\s*none/);
  assert.match(app, /2026-07-17 · v1\.1\.0/);
});

test("시간 기록판은 처음 틀린 위치를 구체적으로 알려 준다", async () => {
  const source = await readSource("src/features/TimelineMission.tsx");

  assert.match(source, /firstWrongIndex/);
  assert.match(source, /wrong-slot/);
  assert.match(source, /번째 자리/);
});

test("결과 기록에서 고도와 기온 최고 시각을 함께 비교한다", async () => {
  const source = await readSource("src/features/ResultRecord.tsx");

  assert.match(source, /lag-compare/);
  assert.match(source, /12:30 태양 고도 최고/);
  assert.match(source, /14:30 기온 최고/);
});

test("시작과 기록 복원에서 해야 할 일과 진행 수를 알려 준다", async () => {
  const [guide, timeline] = await Promise.all([
    readSource("src/features/SafetyGuide.tsx"),
    readSource("src/features/TimelineMission.tsx"),
  ]);

  assert.match(guide, /안전 약속 .*\/3 확인/);
  assert.match(guide, /카메라·망원경·쌍안경/);
  assert.match(guide, /안전 약속 3가지를 모두 확인하면 시작할 수 있어요/);
  assert.match(timeline, /해야 할 일:[\s\S]*가장 이른 시각부터 카드를 눌러요/);
  assert.match(timeline, /기록판에 놓기/);
  assert.doesNotMatch(timeline, /검수된 모형 자료|남중 무렵|통풍되는 곳/);
});

test("그래프 다음에 숫자표를 보고 세 단계로 답을 고른다", async () => {
  const source = await readSource("src/features/AnalysisMission.tsx");
  const charts = source.indexOf("<SmallMultipleCharts");
  const table = source.indexOf("<ObservationTable");
  const question = source.indexOf('<aside className="question-panel">');

  assert.ok(charts < table && table < question);
  assert.match(source, /가장 높은 값과 가장 낮은 값을 찾아요/);
  assert.match(source, /태양 고도와 기온의 가장 높은 값을 찾아요/);
  assert.match(source, /그 아래의 시각을 골라요/);
  assert.match(source, /답과 이유를 확인해요/);
  assert.match(source, /바꾼 답을 다시 확인해 보세요/);
  assert.match(source, /disabled={!canCheck}/);
  assert.doesNotMatch(source, /그래프 관제판|관계 판정표|같은 원자료 표|있는 열/);
});

test("문장 확인은 쉬운 세 선택지와 첫 오답 이동을 제공한다", async () => {
  const [mission, content, css] = await Promise.all([
    readSource("src/features/StatementMission.tsx"),
    readSource("src/content/observationCase.ts"),
    readSource("app/globals.css"),
  ]);

  assert.match(mission, /자료와 맞아요/);
  assert.match(mission, /자료만으로 알 수 없어요/);
  assert.match(mission, /모든 경우라고 말했어요/);
  assert.match(mission, /firstWrongIndex/);
  assert.match(mission, /scrollIntoView/);
  assert.match(mission, /tabIndex=\{-1\}/);
  assert.match(content, /태양이 가장 높은 시각/);
  assert.match(content, /태양 고도·그림자 길이·기온/);
  assert.match(css, /@media \(max-width: 620px\)[\s\S]*\.decision-buttons\s*\{[\s\S]*grid-template-columns:\s*repeat\(3,\s*1fr\)/);
  assert.match(css, /@media \(max-width: 620px\)[\s\S]*\.decision-buttons span\s*\{[\s\S]*min-height:\s*74px/);
  assert.match(css, /@media \(max-width: 620px\)[\s\S]*\.result-hero\s*\{[\s\S]*flex-wrap:\s*wrap/);
});

test("마지막 활동과 완료 화면을 구분하고 v1.3.0을 기록한다", async () => {
  const [app, season, result, packageJson] = await Promise.all([
    readSource("src/app/SunShadowApp.tsx"),
    readSource("src/features/SeasonMission.tsx"),
    readSource("src/features/ResultRecord.tsx"),
    readSource("package.json"),
  ]);

  assert.match(app, /마지막 활동/);
  assert.match(app, /다음 · 결과 보기/);
  assert.match(app, /모든 활동 완료/);
  assert.match(app, /2026-08-31 · v1\.3\.0/);
  assert.match(season, /가장 높은 태양 고도/);
  assert.match(season, /겨울 30°·10시간/);
  assert.match(result, /오늘의 관계 찾기 기록/);
  assert.doesNotMatch(result, /세 변량 관계 추론 기록|관측 모형|말할 수 있는 범위/);
  assert.equal(JSON.parse(packageJson).version, "1.3.0");
});

test("모바일 보조 메뉴도 44px 터치 높이를 제공한다", async () => {
  const css = await readSource("app/globals.css");

  assert.match(css, /@media \(max-width: 620px\)[\s\S]*\.quiet-button\s*\{[\s\S]*min-height:\s*44px/);
});


test("핵심 진행 버튼과 그래프 시간축이 다음 행동을 강조한다", async () => {
  const [app, guide, timeline, analysis, mission, season, charts, css] = await Promise.all([
    readSource("src/app/SunShadowApp.tsx"),
    readSource("src/features/SafetyGuide.tsx"),
    readSource("src/features/TimelineMission.tsx"),
    readSource("src/features/AnalysisMission.tsx"),
    readSource("src/features/StatementMission.tsx"),
    readSource("src/features/SeasonMission.tsx"),
    readSource("src/visualization/SmallMultipleCharts.tsx"),
    readSource("app/globals.css"),
  ]);
  const combined = [guide, timeline, analysis, mission, season].join("\n");

  assert.ok((combined.match(/gi-pulse/g) ?? []).length >= 7);
  assert.match(css, /@keyframes gi-pulse/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(app, /aria-label="학습 진행률"/);
  assert.match(charts, /className="time-label"/);
  assert.match(charts, /point\.clockTime/);
  assert.match(charts, /시간별 그래프/);
});

test("단계 이동과 선택 카드는 동작 줄이기와 키보드 포커스를 지원한다", async () => {
  const [app, css] = await Promise.all([
    readSource("src/app/SunShadowApp.tsx"),
    readSource("app/globals.css"),
  ]);

  assert.match(app, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.time-question input:focus-visible \+ span/);
  assert.match(css, /\.decision-buttons input:focus-visible \+ span/);
  assert.match(css, /\.large-choice-grid input:focus-visible \+ span/);
});
