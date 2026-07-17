export type ObservationPoint = {
  id: string;
  order: number;
  clockTime: string;
  solarElevationDeg: number;
  shadowLengthCm: number;
  airTemperatureC: number;
  weatherCode: "clear" | "thin-cloud" | "breezy-clear";
  measurementValidity: "reviewed-model";
};

export type DayObservationCase = {
  id: string;
  title: string;
  placeLabel: string;
  dateLabel: string;
  gnomonHeightCm: number;
  groundCondition: "flat-level";
  thermometerCondition: "shaded-ventilated";
  solarNoonLabel: string;
  points: ObservationPoint[];
  limitationText: string;
};

export type SeasonRecord = {
  seasonId: "winter-model" | "spring-model" | "summer-model";
  label: string;
  placeLabel: string;
  solarNoonElevationDeg: number;
  daylightMinutes: number;
  sourceLabel: "reviewed-model";
};

export type RelationStatus = "supported" | "not-supported" | "too-broad";

export type RelationshipStatement = {
  id: string;
  text: string;
  status: RelationStatus;
  requiredPointIds: string[];
  explanation: string;
};
