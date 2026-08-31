"use client";

import { useState } from "react";
import { seasonRecords } from "../content/observationCase";

export function SeasonMission({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("같은 장소의 세 계절 기록을 비교하세요.");
  const [isComplete, setIsComplete] = useState(false);

  function check() {
    const correct = answer === "together";
    setIsComplete(correct);
    setMessage(correct ? "두 값이 함께 커지는 관계를 찾았어요!" : "겨울 30°·10시간 → 여름 75°·14시간 30분을 나란히 비교해 보세요.");
  }

  function updateAnswer(value: string) {
    setAnswer(value);
    setIsComplete(false);
  }

  return (
    <section className="season-mission" aria-labelledby="season-title">
      <div className="mission-heading-row"><div><p className="mission-number">마지막 활동 · 계절 비교</p><h2 id="season-title">같은 장소, 다른 계절</h2><p>가장 높은 태양 고도와 낮 길이가 어떻게 함께 달라지는지 찾아요.</p></div><span className="case-stamp">같은 연습 장소</span></div>
      <div className="season-cards">
        {seasonRecords.map((record, index) => <article key={record.seasonId} className={`season-card season-${index + 1}`}><div className="season-sky"><span className="season-sun" style={{ bottom: `${22 + record.solarNoonElevationDeg * 0.55}%` }} /><span className="season-horizon" /></div><p className="season-label">{record.label}</p><dl><div><dt>가장 높은 태양 고도</dt><dd>{record.solarNoonElevationDeg}°</dd></div><div><dt>낮 길이</dt><dd>{Math.floor(record.daylightMinutes / 60)}시간 {record.daylightMinutes % 60 ? `${record.daylightMinutes % 60}분` : ""}</dd></div></dl></article>)}
      </div>
      <div className="season-question"><h3>이 자료에서 찾을 수 있는 관계는?</h3><div className="large-choice-grid">
        <label><input type="radio" name="season-relation" value="together" checked={answer === "together"} onChange={(event) => updateAnswer(event.target.value)} /><span><strong>함께 커져요</strong>가장 높은 태양 고도가 큰 계절에 낮도 길어요.</span></label>
        <label><input type="radio" name="season-relation" value="opposite" checked={answer === "opposite"} onChange={(event) => updateAnswer(event.target.value)} /><span><strong>반대로 변해요</strong>가장 높은 태양 고도가 클수록 낮이 짧아요.</span></label>
        <label><input type="radio" name="season-relation" value="none" checked={answer === "none"} onChange={(event) => updateAnswer(event.target.value)} /><span><strong>관계가 없어요</strong>두 값은 서로 달라지지 않아요.</span></label>
      </div>{isComplete ? <div className="completion-panel" role="status"><div><strong>계절 관계 확인 완료</strong><p>세 계절의 가장 높은 태양 고도와 낮 길이를 함께 비교했어요.</p></div><button type="button" className="primary-button gi-pulse" onClick={onComplete}>결과 보기</button></div> : <button type="button" className={`primary-button ${answer ? "gi-pulse" : ""}`} disabled={!answer} onClick={check}>계절 관계 확인하기</button>}<p className="live-message" aria-live="polite">{message}</p></div>
      <div className="limitation-note"><strong>이 자료로 말할 수 있는 것</strong><p>같은 장소의 연습용 자료에서 찾은 관계예요. 세계 어느 곳의 낮 길이도 정확히 계산한다는 뜻은 아니에요.</p></div>
      <div className="step-actions"><button type="button" className="text-button" onClick={onBack}>← 이전 사건</button></div>
    </section>
  );
}
