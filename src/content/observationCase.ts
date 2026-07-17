import type {
  DayObservationCase,
  RelationshipStatement,
  SeasonRecord,
} from "../domain/types.ts";

export const dayCase: DayObservationCase = {
  id: "clear-sky-day",
  title: "맑은 날, 다섯 번의 기록",
  placeLabel: "푸른초 운동장 관측 구역",
  dateLabel: "가상 관측일 · 맑고 바람이 약한 날",
  gnomonHeightCm: 50,
  groundCondition: "flat-level",
  thermometerCondition: "shaded-ventilated",
  solarNoonLabel: "이 자료에서 태양이 가장 높은 때 · 12:30",
  limitationText: "연습용 관측 기록이며 실제 날씨 예보가 아니에요.",
  points: [
    { id: "p-0830", order: 1, clockTime: "08:30", solarElevationDeg: 20, shadowLengthCm: 137, airTemperatureC: 16, weatherCode: "clear", measurementValidity: "reviewed-model" },
    { id: "p-1030", order: 2, clockTime: "10:30", solarElevationDeg: 40, shadowLengthCm: 60, airTemperatureC: 20, weatherCode: "clear", measurementValidity: "reviewed-model" },
    { id: "p-1230", order: 3, clockTime: "12:30", solarElevationDeg: 60, shadowLengthCm: 29, airTemperatureC: 24, weatherCode: "clear", measurementValidity: "reviewed-model" },
    { id: "p-1430", order: 4, clockTime: "14:30", solarElevationDeg: 45, shadowLengthCm: 50, airTemperatureC: 27, weatherCode: "breezy-clear", measurementValidity: "reviewed-model" },
    { id: "p-1630", order: 5, clockTime: "16:30", solarElevationDeg: 25, shadowLengthCm: 107, airTemperatureC: 25, weatherCode: "thin-cloud", measurementValidity: "reviewed-model" },
  ],
};

export const statements: RelationshipStatement[] = [
  {
    id: "opposite-change",
    text: "태양 고도가 높아지는 동안 같은 막대의 그림자는 짧아졌어요.",
    status: "supported",
    requiredPointIds: ["p-0830", "p-1230"],
    explanation: "08:30과 12:30의 고도와 그림자를 함께 보면 확인할 수 있어요.",
  },
  {
    id: "temperature-lag",
    text: "이 자료에서 기온 최고는 태양 고도 최고보다 늦게 나타났어요.",
    status: "supported",
    requiredPointIds: ["p-1230", "p-1430"],
    explanation: "태양 고도는 12:30, 기온은 14:30에 가장 높아요.",
  },
  {
    id: "shadow-causes-temperature",
    text: "그림자가 짧아져서 기온이 올랐어요.",
    status: "not-supported",
    requiredPointIds: ["p-1230", "p-1430"],
    explanation: "함께 변해도 그림자가 기온의 원인이라고 정할 수는 없어요.",
  },
  {
    id: "solar-only-cause",
    text: "태양 고도 하나만으로 기온이 모두 정해져요.",
    status: "not-supported",
    requiredPointIds: ["p-1230", "p-1430"],
    explanation: "구름, 바람, 습도와 지면도 기온에 영향을 줘요.",
  },
  {
    id: "noon-always",
    text: "어느 장소에서나 태양이 가장 높은 시각은 언제나 12:30이에요.",
    status: "too-broad",
    requiredPointIds: ["p-1230"],
    explanation: "12:30은 이 연습용 자료에서 태양이 가장 높은 시각일 뿐이에요.",
  },
  {
    id: "all-clear-days",
    text: "모든 맑은 날에는 태양 고도·그림자 길이·기온이 이 기록과 똑같아요.",
    status: "too-broad",
    requiredPointIds: ["p-0830", "p-1630"],
    explanation: "하루의 자료를 모든 날과 장소로 넓힐 수는 없어요.",
  },
];

export const seasonRecords: SeasonRecord[] = [
  { seasonId: "winter-model", label: "겨울 무렵", placeLabel: "같은 가상 장소", solarNoonElevationDeg: 30, daylightMinutes: 600, sourceLabel: "reviewed-model" },
  { seasonId: "spring-model", label: "봄·가을 무렵", placeLabel: "같은 가상 장소", solarNoonElevationDeg: 55, daylightMinutes: 720, sourceLabel: "reviewed-model" },
  { seasonId: "summer-model", label: "여름 무렵", placeLabel: "같은 가상 장소", solarNoonElevationDeg: 75, daylightMinutes: 870, sourceLabel: "reviewed-model" },
];
