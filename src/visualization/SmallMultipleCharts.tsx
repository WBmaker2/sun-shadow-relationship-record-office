"use client";

import { dayCase } from "../content/observationCase";

type SeriesKey = "solarElevationDeg" | "shadowLengthCm" | "airTemperatureC";

const series = [
  { key: "solarElevationDeg" as SeriesKey, label: "태양 고도", unit: "°", color: "#d98900", min: 0, max: 70, dash: "" },
  { key: "shadowLengthCm" as SeriesKey, label: "그림자 길이", unit: "cm", color: "#3a6577", min: 0, max: 150, dash: "8 5" },
  { key: "airTemperatureC" as SeriesKey, label: "기온", unit: "°C", color: "#c95036", min: 10, max: 30, dash: "2 5" },
];

export function SmallMultipleCharts({ selectedPointId, onSelect }: { selectedPointId?: string; onSelect?: (id: string) => void }) {
  const selectedPoint = dayCase.points.find((point) => point.id === selectedPointId) ?? dayCase.points[0];

  return (
    <div className="small-multiples">
      {series.map((item) => {
        const coords = dayCase.points.map((point, index) => ({
          x: 40 + index * 75,
          y: 108 - ((point[item.key] - item.min) / (item.max - item.min)) * 82,
          point,
        }));
        const path = coords.map((coord, index) => `${index ? "L" : "M"}${coord.x},${coord.y}`).join(" ");
        return (
          <section className="chart-card" key={item.key}>
            <div className="chart-label"><strong>{item.label}</strong><span>{item.unit}</span></div>
            <svg role="img" aria-label={`${item.label} 시간별 그래프. 가로축은 시각, 세로축은 ${item.unit}입니다.`} viewBox="0 0 380 150" preserveAspectRatio="none">
              <title>{item.label} 시간별 꺾은선그래프</title>
              <line x1="40" y1="108" x2="340" y2="108" className="axis-line" />
              <line x1="40" y1="22" x2="40" y2="108" className="axis-line" />
              {coords.map(({ x, point }) => selectedPointId === point.id && <line key={`guide-${point.id}`} x1={x} y1="18" x2={x} y2="112" className="selected-guide" />)}
              <path d={path} fill="none" stroke={item.color} strokeWidth="3.5" strokeDasharray={item.dash} vectorEffect="non-scaling-stroke" />
              {coords.map(({ x, y, point }) => (
                <g key={point.id}>
                  <circle cx={x} cy={y} r={selectedPointId === point.id ? 7 : 5} fill="#fffdf6" stroke={item.color} strokeWidth="3" vectorEffect="non-scaling-stroke" />
                  <text x={x} y="130" textAnchor="middle" className="time-label">{point.clockTime}</text>
                  <text x={x} y={Math.max(15, y - 10)} textAnchor="middle" className="value-label">{point[item.key]}{item.unit}</text>
                </g>
              ))}
            </svg>
          </section>
        );
      })}
      {onSelect && <div className="shared-time-selector" aria-describedby="shared-time-help">
        <div className="shared-time-heading"><div><strong>공통 시각 선택</strong><p id="shared-time-help">한 시각을 누르면 세 그래프의 기준선이 함께 움직여요.</p></div><span><b>{selectedPoint.clockTime}</b> · 고도 {selectedPoint.solarElevationDeg}° · 그림자 {selectedPoint.shadowLengthCm}cm · 기온 {selectedPoint.airTemperatureC}°C</span></div>
        <div className="chart-time-buttons" aria-label="세 그래프 공통 시각 선택">
          {dayCase.points.map((point) => <button key={point.id} type="button" aria-label={`${point.clockTime} 자료 선택`} aria-pressed={selectedPointId === point.id} onClick={() => onSelect(point.id)}>{point.clockTime}</button>)}
        </div>
      </div>}
    </div>
  );
}
