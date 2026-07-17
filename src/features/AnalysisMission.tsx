"use client";

import { useState } from "react";
import { dayCase } from "../content/observationCase";
import { SmallMultipleCharts } from "../visualization/SmallMultipleCharts";

type Props = { mode: "opposite" | "lag"; onBack: () => void; onComplete: () => void };

export function AnalysisMission({ mode, onBack, onComplete }: Props) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [highlighted, setHighlighted] = useState("p-1230");
  const [message, setMessage] = useState("그래프와 표에서 같은 시각을 함께 살펴보세요.");
  const [isComplete, setIsComplete] = useState(false);
  const isOpposite = mode === "opposite";

  function checkAnswer() {
    const correct = isOpposite
      ? selected.solar === "p-1230" && selected.shadow === "p-1230"
      : selected.solar === "p-1230" && selected.temperature === "p-1430";
    setMessage(correct
      ? isOpposite ? "고도 최고와 그림자 최저가 12:30으로 같아요!" : "기온 최고가 2시간 늦게 나타났어요!"
      : isOpposite ? "가장 높은 고도와 가장 짧은 그림자를 다시 찾아보세요." : "태양 고도와 기온의 가장 높은 값을 따로 찾아보세요.");
    setIsComplete(correct);
  }

  function updateSelection(key: string, value: string) {
    setSelected({ ...selected, [key]: value });
    setIsComplete(false);
  }

  return (
    <section className="analysis-mission" aria-labelledby="analysis-title">
      <div className="mission-heading-row">
        <div>
          <p className="mission-number">사건 {isOpposite ? "2" : "3"} · 그래프 관제판</p>
          <h2 id="analysis-title">{isOpposite ? "고도와 그림자의 반대 움직임" : "기온 최고점은 조금 늦어요"}</h2>
          <p>{isOpposite ? "두 값의 최고·최저가 만나는 시각을 찾아요." : "태양 고도와 기온의 최고 시각을 따로 비교해요."}</p>
        </div>
        <div className="legend-pills"><span>공통 시간축</span><span>서로 다른 단위</span></div>
      </div>
      <div className="analysis-grid">
        <SmallMultipleCharts selectedPointId={highlighted} onSelect={setHighlighted} />
        <aside className="question-panel">
          <span className="panel-tab">관계 판정표</span>
          <h3>{isOpposite ? "같은 시각을 찾으세요" : "최고 시각의 차이를 찾으세요"}</h3>
          <TimeQuestion label="태양 고도가 가장 높은 때" value={selected.solar} onChange={(value) => updateSelection("solar", value)} />
          {isOpposite
            ? <TimeQuestion label="그림자가 가장 짧은 때" value={selected.shadow} onChange={(value) => updateSelection("shadow", value)} />
            : <TimeQuestion label="기온이 가장 높은 때" value={selected.temperature} onChange={(value) => updateSelection("temperature", value)} />}
          <div className="reason-card">
            <strong>{isOpposite ? "관계 힌트" : "시간차 힌트"}</strong>
            <p>{isOpposite ? "태양 고도 60°와 그림자 29cm가 있는 열을 찾아보세요." : "12:30의 기온은 24°C, 14:30은 27°C예요."}</p>
          </div>
          {!isComplete && <button type="button" className="primary-button full" onClick={checkAnswer}>근거 확인하기</button>}
          <p className="live-message" aria-live="polite">{message}</p>
          {isComplete && <div className="completion-panel compact" role="status"><div><strong>관계 근거 확인 완료</strong><p>그래프와 표의 같은 시각을 다시 살펴봐도 좋아요.</p></div><button type="button" className="primary-button" onClick={onComplete}>다음 사건으로</button></div>}
        </aside>
      </div>
      <ObservationTable highlighted={highlighted} onSelect={setHighlighted} />
      <div className="step-actions"><button type="button" className="text-button" onClick={onBack}>← 이전 사건</button></div>
    </section>
  );
}

function TimeQuestion({ label, value, onChange }: { label: string; value?: string; onChange: (value: string) => void }) {
  return (
    <fieldset className="time-question"><legend>{label}</legend><div>
      {dayCase.points.map((point) => <label key={point.id}><input type="radio" name={label} value={point.id} checked={value === point.id} onChange={() => onChange(point.id)} /><span>{point.clockTime}</span></label>)}
    </div></fieldset>
  );
}

function ObservationTable({ highlighted, onSelect }: { highlighted: string; onSelect: (id: string) => void }) {
  return (
    <div className="table-wrap">
      <table><caption>같은 원자료 표</caption><thead><tr><th scope="col">시각</th><th scope="col">태양 고도</th><th scope="col">그림자 길이</th><th scope="col">기온</th></tr></thead>
        <tbody>{dayCase.points.map((point) => <tr key={point.id} className={highlighted === point.id ? "highlighted" : ""} onClick={() => onSelect(point.id)}><th scope="row"><button type="button" onClick={() => onSelect(point.id)}>{point.clockTime}</button></th><td>{point.solarElevationDeg}°</td><td>{point.shadowLengthCm}cm</td><td>{point.airTemperatureC}°C</td></tr>)}</tbody>
      </table>
    </div>
  );
}
