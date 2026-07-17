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
