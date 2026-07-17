import assert from "node:assert/strict";
import test from "node:test";

import { dayCase, seasonRecords, statements } from "../src/content/observationCase.ts";
import {
  findExtrema,
  sortObservationPoints,
  validateObservationCase,
} from "../src/domain/observationRules.ts";
import { judgeStatement } from "../src/domain/relationshipJudge.ts";

test("sorts the five observation points from morning to afternoon", () => {
  const sorted = sortObservationPoints([...dayCase.points].reverse());
  assert.deepEqual(
    sorted.map((point) => point.clockTime),
    ["08:30", "10:30", "12:30", "14:30", "16:30"],
  );
});

test("finds the shared solar peak and shadow minimum plus delayed temperature peak", () => {
  assert.deepEqual(findExtrema(dayCase.points), {
    solarPeakId: "p-1230",
    shadowMinimumId: "p-1230",
    temperaturePeakId: "p-1430",
    temperatureLagMinutes: 120,
  });
});

test("validates the reviewed observation model", () => {
  assert.deepEqual(validateObservationCase(dayCase), []);
});

test("requires the correct category and every evidence point", () => {
  const delayedPeak = statements.find((statement) => statement.id === "temperature-lag");
  assert.ok(delayedPeak);
  assert.equal(judgeStatement(delayedPeak, "supported", ["p-1230"]), false);
  assert.equal(
    judgeStatement(delayedPeak, "supported", ["p-1230", "p-1430"]),
    true,
  );
  assert.equal(
    judgeStatement(delayedPeak, "not-supported", ["p-1230", "p-1430"]),
    false,
  );
});

test("keeps the season extension at one reviewed place and in increasing order", () => {
  assert.equal(new Set(seasonRecords.map((record) => record.placeLabel)).size, 1);
  assert.deepEqual(
    seasonRecords.map((record) => record.solarNoonElevationDeg),
    [30, 55, 75],
  );
  assert.deepEqual(
    seasonRecords.map((record) => record.daylightMinutes),
    [600, 720, 870],
  );
});
