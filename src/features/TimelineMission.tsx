"use client";

import { useState } from "react";
import { dayCase } from "../content/observationCase";

const shuffledIds = ["p-1230", "p-1630", "p-0830", "p-1430", "p-1030"];

type Props = { onBack: () => void; onComplete: () => void };

export function TimelineMission({ onBack, onComplete }: Props) {
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [message, setMessage] = useState("시각 카드를 오전부터 차례로 선택하세요.");
  const available = shuffledIds.filter((id) => !placedIds.includes(id));

  function checkOrder() {
    const answer = dayCase.points.map((point) => point.id);
    const correct = placedIds.every((id, index) => id === answer[index]);
    setMessage(correct ? "다섯 시각을 바르게 복원했어요!" : "시간의 앞뒤를 다시 확인해 보세요.");
    if (correct) window.setTimeout(onComplete, 650);
  }

  return (
    <section className="record-mission" aria-labelledby="timeline-title">
      <div className="mission-heading-row">
        <div><p className="mission-number">사건 1 · 시간 기록판</p><h2 id="timeline-title">뒤섞인 하루 기록 복원</h2><p>같은 시각의 세 값은 한 장의 기록 카드에 들어 있어요.</p></div>
        <span className="case-stamp">검수된 모형 자료</span>
      </div>
      <ConditionSheet />
      <div className="timeline-workspace">
        <div className="card-bank">
          <h3>흩어진 시각 카드</h3>
          <div className="time-card-list">
            {available.map((id) => {
              const point = dayCase.points.find((item) => item.id === id)!;
              return <button key={id} type="button" className="time-card" onClick={() => { setPlacedIds([...placedIds, id]); setMessage(`${point.clockTime} 카드를 ${placedIds.length + 1}번째에 놓았어요.`); }}><strong>{point.clockTime}</strong><span>기록 열기</span></button>;
            })}
            {available.length === 0 && <p className="empty-bank">모든 카드를 기록판에 놓았어요.</p>}
          </div>
        </div>
        <div className="ordered-board">
          <h3>오전 → 오후 기록판</h3>
          <ol className="placed-list">
            {Array.from({ length: 5 }).map((_, index) => {
              const point = dayCase.points.find((item) => item.id === placedIds[index]);
              return (
                <li key={index} className={point ? "filled" : ""}>
                  <span className="slot-index">{index + 1}</span>
                  {point ? <><strong>{point.clockTime}</strong><span>고도 {point.solarElevationDeg}°</span><span>그림자 {point.shadowLengthCm}cm</span><span>기온 {point.airTemperatureC}°C</span></> : <span className="slot-empty">시각 카드를 선택하세요</span>}
                </li>
              );
            })}
          </ol>
          <div className="board-controls">
            <button type="button" className="secondary-button" disabled={!placedIds.length} onClick={() => { setPlacedIds(placedIds.slice(0, -1)); setMessage("마지막 카드를 되돌렸어요."); }}>한 장 되돌리기</button>
            <button type="button" className="primary-button" disabled={placedIds.length < 5} onClick={checkOrder}>순서 확인하기</button>
          </div>
          <p className="live-message" aria-live="polite">{message}</p>
        </div>
      </div>
      <div className="step-actions"><button type="button" className="text-button" onClick={onBack}>← 이전 안내</button></div>
    </section>
  );
}

function ConditionSheet() {
  return (
    <dl className="condition-sheet">
      <div><dt>장소</dt><dd>{dayCase.placeLabel}</dd></div>
      <div><dt>막대</dt><dd>50cm 수직 막대</dd></div>
      <div><dt>바닥</dt><dd>같은 평평한 바닥</dd></div>
      <div><dt>기온</dt><dd>그늘지고 통풍되는 곳</dd></div>
      <div><dt>남중 무렵</dt><dd>이 자료에서는 12:30</dd></div>
    </dl>
  );
}
