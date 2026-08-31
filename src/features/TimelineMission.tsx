"use client";

import { useState } from "react";
import { dayCase } from "../content/observationCase";

const shuffledIds = ["p-1230", "p-1630", "p-0830", "p-1430", "p-1030"];

type Props = { onBack: () => void; onComplete: () => void };

export function TimelineMission({ onBack, onComplete }: Props) {
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [message, setMessage] = useState("시각 카드를 오전부터 차례로 선택하세요.");
  const [isComplete, setIsComplete] = useState(false);
  const [firstWrongIndex, setFirstWrongIndex] = useState<number | null>(null);
  const available = shuffledIds.filter((id) => !placedIds.includes(id));

  function checkOrder() {
    const answer = dayCase.points.map((point) => point.id);
    const wrongIndex = placedIds.findIndex((id, index) => id !== answer[index]);
    const correct = wrongIndex === -1 && placedIds.length === answer.length;

    setIsComplete(correct);
    setFirstWrongIndex(correct ? null : wrongIndex);
    setMessage(correct
      ? "다섯 시각을 바르게 복원했어요! 성공 기록을 읽고 다음 사건으로 이동하세요."
      : `${wrongIndex + 1}번째 자리부터 다시 확인해요. 이 자리에는 ${dayCase.points[wrongIndex].clockTime} 기록이 와야 해요.`);
  }

  function placeCard(id: string, clockTime: string) {
    setPlacedIds([...placedIds, id]);
    setIsComplete(false);
    setFirstWrongIndex(null);
    setMessage(`${clockTime} 카드를 ${placedIds.length + 1}번째에 놓았어요.`);
  }

  function undoCard() {
    setPlacedIds(placedIds.slice(0, -1));
    setIsComplete(false);
    setFirstWrongIndex(null);
    setMessage("마지막 카드를 되돌렸어요.");
  }

  return (
    <section className="record-mission" aria-labelledby="timeline-title">
      <div className="mission-heading-row">
        <div><p className="mission-number">사건 1 · 시간 기록판</p><h2 id="timeline-title">뒤섞인 하루 기록 복원</h2><p>같은 시각의 세 값은 한 장의 기록 카드에 들어 있어요.</p></div>
        <span className="case-stamp">연습용 관측 기록</span>
      </div>
      <ConditionSheet />
      <div className="timeline-workspace">
        <div className="card-bank">
          <h3>흩어진 시각 카드</h3>
          <p className="task-prompt"><strong>해야 할 일:</strong> 가장 이른 시각부터 카드를 눌러요.</p>
          <div className="time-card-list">
            {available.map((id) => {
              const point = dayCase.points.find((item) => item.id === id)!;
              return <button key={id} type="button" className="time-card" onClick={() => placeCard(id, point.clockTime)}><strong>{point.clockTime}</strong><span>기록판에 놓기</span></button>;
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
                <li key={index} className={`${point ? "filled" : ""} ${firstWrongIndex === index ? "wrong-slot" : ""}`}>
                  <span className="slot-index">{index + 1}</span>
                  {point ? <><strong>{point.clockTime}</strong><span>고도 {point.solarElevationDeg}°</span><span>그림자 {point.shadowLengthCm}cm</span><span>기온 {point.airTemperatureC}°C</span></> : <span className="slot-empty">시각 카드를 선택하세요</span>}
                </li>
              );
            })}
          </ol>
          <div className="board-controls">
            <button type="button" className="secondary-button" disabled={!placedIds.length} onClick={undoCard}>한 장 되돌리기</button>
            <button type="button" className={`primary-button ${placedIds.length === 5 ? "gi-pulse" : ""}`} disabled={placedIds.length < 5} onClick={checkOrder}>순서 확인하기</button>
          </div>
          <p className="live-message" aria-live="polite">{message}</p>
          {isComplete && <div className="completion-panel" role="status"><div><strong>시간 기록판 검수 완료</strong><p>정답과 성공 문장을 충분히 확인한 뒤 이동해도 괜찮아요.</p></div><button type="button" className="primary-button gi-pulse" onClick={onComplete}>다음 사건으로</button></div>}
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
      <div><dt>기온</dt><dd>바람이 잘 통하는 그늘</dd></div>
      <div><dt>태양이 가장 높을 때</dt><dd>이 자료에서는 12:30</dd></div>
    </dl>
  );
}
