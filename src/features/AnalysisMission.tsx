"use client";

import { useState } from "react";
import { dayCase } from "../content/observationCase";
import { SmallMultipleCharts } from "../visualization/SmallMultipleCharts";

type Props = { mode: "opposite" | "lag"; onBack: () => void; onComplete: () => void };

export function AnalysisMission({ mode, onBack, onComplete }: Props) {
  const isOpposite = mode === "opposite";
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [highlighted, setHighlighted] = useState("p-1230");
  const [message, setMessage] = useState(isOpposite
    ? "그래프에서 가장 높은 값과 가장 짧은 값을 찾아 시각을 골라요."
    : "그래프에서 태양 고도와 기온이 가장 높은 시각을 골라요.");
  const [isComplete, setIsComplete] = useState(false);
  const canCheck = isOpposite ? Boolean(selected.solar && selected.shadow) : Boolean(selected.solar && selected.temperature);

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
    setMessage("바꾼 답을 다시 확인해 보세요.");
  }

  return (
    <section className="analysis-mission" aria-labelledby="analysis-title">
      <div className="mission-heading-row">
        <div>
          <p className="mission-number">사건 {isOpposite ? "2" : "3"} · 그래프 살펴보기</p>
          <h2 id="analysis-title">{isOpposite ? "태양이 높을수록 그림자는 어떻게 될까요?" : "기온은 언제 가장 높을까요?"}</h2>
          <p>{isOpposite ? "태양이 높아질 때 그림자 길이가 어떻게 바뀌는지 찾아요." : "태양 고도와 기온이 가장 높은 시각을 따로 찾아요."}</p>
        </div>
        <div className="legend-pills"><span>시각은 같아요</span><span>단위는 달라요</span></div>
      </div>
      <div className="analysis-grid">
        <div className="analysis-data-column">
          <SmallMultipleCharts selectedPointId={highlighted} onSelect={setHighlighted} />
          <ObservationTable highlighted={highlighted} onSelect={setHighlighted} />
        </div>
        <aside className="question-panel">
          <span className="panel-tab">답 고르기</span>
          <h3>{isOpposite ? "같은 시각을 찾으세요" : "최고 시각의 차이를 찾으세요"}</h3>
          <ol className="task-steps" aria-label="문제 푸는 순서">
            <li>{isOpposite ? "가장 높은 값과 가장 낮은 값을 찾아요." : "태양 고도와 기온의 가장 높은 값을 찾아요."}</li>
            <li>그 아래의 시각을 골라요.</li>
            <li>답과 이유를 확인해요.</li>
          </ol>
          <TimeQuestion label="태양 고도가 가장 높은 때" value={selected.solar} onChange={(value) => updateSelection("solar", value)} />
          {isOpposite
            ? <TimeQuestion label="그림자가 가장 짧은 때" value={selected.shadow} onChange={(value) => updateSelection("shadow", value)} />
            : <TimeQuestion label="기온이 가장 높은 때" value={selected.temperature} onChange={(value) => updateSelection("temperature", value)} />}
          <div className="reason-card">
            <strong>{isOpposite ? "숫자표 도움말" : "시간차 도움말"}</strong>
            <p>{isOpposite ? "숫자표에서 60°와 29cm가 있는 가로줄을 찾아요." : "12:30의 기온은 24°C, 14:30은 27°C예요."}</p>
          </div>
          {!isComplete && <button type="button" className={`primary-button full ${canCheck ? "gi-pulse" : ""}`} disabled={!canCheck} onClick={checkAnswer}>답과 이유 확인하기</button>}
          <p className="live-message" aria-live="polite">{message}</p>
          {isComplete && <div className="completion-panel compact" role="status"><div><strong>답과 이유 확인 완료</strong><p>그래프와 숫자표의 같은 시각을 다시 살펴봐도 좋아요.</p></div><button type="button" className="primary-button gi-pulse" onClick={onComplete}>다음 사건으로</button></div>}
        </aside>
      </div>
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
      <table><caption>같은 기록을 숫자로 보기</caption><thead><tr><th scope="col">시각</th><th scope="col">태양 고도</th><th scope="col">그림자 길이</th><th scope="col">기온</th></tr></thead>
        <tbody>{dayCase.points.map((point) => <tr key={point.id} className={highlighted === point.id ? "highlighted" : ""} onClick={() => onSelect(point.id)}><th scope="row"><button type="button" onClick={() => onSelect(point.id)}>{point.clockTime}</button></th><td>{point.solarElevationDeg}°</td><td>{point.shadowLengthCm}cm</td><td>{point.airTemperatureC}°C</td></tr>)}</tbody>
      </table>
    </div>
  );
}
