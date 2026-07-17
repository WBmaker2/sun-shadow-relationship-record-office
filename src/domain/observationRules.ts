import type { DayObservationCase, ObservationPoint } from "./types.ts";

export function sortObservationPoints(points: ObservationPoint[]) {
  return [...points].sort((a, b) => a.order - b.order);
}

function clockTimeToMinutes(clockTime: string) {
  const [hours, minutes] = clockTime.split(":").map(Number);
  return hours * 60 + minutes;
}

export function findExtrema(points: ObservationPoint[]) {
  const solarPeak = points.reduce((best, point) =>
    point.solarElevationDeg > best.solarElevationDeg ? point : best,
  );
  const shadowMinimum = points.reduce((best, point) =>
    point.shadowLengthCm < best.shadowLengthCm ? point : best,
  );
  const temperaturePeak = points.reduce((best, point) =>
    point.airTemperatureC > best.airTemperatureC ? point : best,
  );

  return {
    solarPeakId: solarPeak.id,
    shadowMinimumId: shadowMinimum.id,
    temperaturePeakId: temperaturePeak.id,
    temperatureLagMinutes:
      clockTimeToMinutes(temperaturePeak.clockTime) - clockTimeToMinutes(solarPeak.clockTime),
  };
}

export function validateObservationCase(observationCase: DayObservationCase) {
  const errors: string[] = [];
  const points = sortObservationPoints(observationCase.points);
  const extrema = findExtrema(points);

  if (points.length !== 5) errors.push("관측점은 다섯 개여야 합니다.");
  if (extrema.solarPeakId !== extrema.shadowMinimumId) {
    errors.push("태양 고도 최고와 그림자 최저 시각이 다릅니다.");
  }

  points.forEach((point, index) => {
    if (index > 0 && point.order <= points[index - 1].order) {
      errors.push("관측 순서가 엄격히 증가하지 않습니다.");
    }
    const expectedShadow = observationCase.gnomonHeightCm
      / Math.tan((point.solarElevationDeg * Math.PI) / 180);
    if (Math.abs(expectedShadow - point.shadowLengthCm) > 2) {
      errors.push(`${point.clockTime} 그림자 길이가 허용 오차를 벗어납니다.`);
    }
  });

  return errors;
}
