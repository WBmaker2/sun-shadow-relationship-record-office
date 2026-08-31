"use client";

import { useState } from "react";

export function SafetyGuide({ onComplete }: { onComplete: () => void }) {
  const [checks, setChecks] = useState({ eyes: false, camera: false, model: false });
  const allChecked = Object.values(checks).every(Boolean);
  const checkedCount = Object.values(checks).filter(Boolean).length;

  return (
    <section className="mission-layout" aria-labelledby="guide-title">
      <div className="mission-copy">
        <p className="mission-number">관측 준비</p>
        <h2 id="guide-title">태양·그림자·기온의<br />변화를 찾아요</h2>
        <p className="mission-lead">같은 시각의 태양 높이, 그림자 길이, 기온을 나란히 비교해요.</p>
        <div className="safety-callout">
          <span className="callout-icon" aria-hidden="true">!</span>
          <div>
            <strong>태양을 직접 보지 않아요. 그림자를 이용해요.</strong>
            <p>카메라·망원경·쌍안경도 태양 쪽으로 향하지 않아요.</p>
          </div>
        </div>
        <fieldset className="check-list">
          <legend>안전 약속 {checkedCount}/3 확인</legend>
          <label><input type="checkbox" checked={checks.eyes} onChange={(event) => setChecks({ ...checks, eyes: event.target.checked })} /><span>태양을 눈으로 직접 보지 않기</span></label>
          <label><input type="checkbox" checked={checks.camera} onChange={(event) => setChecks({ ...checks, camera: event.target.checked })} /><span>카메라·망원경·쌍안경을 태양 쪽으로 향하지 않기</span></label>
          <label><input type="checkbox" checked={checks.model} onChange={(event) => setChecks({ ...checks, model: event.target.checked })} /><span>연습용 숫자이며 실제 날씨가 아님을 알기</span></label>
        </fieldset>
        <p className="button-help" aria-live="polite">{allChecked ? "안전 약속을 모두 확인했어요." : "안전 약속 3가지를 모두 확인하면 시작할 수 있어요."}</p>
        <button type="button" className={`primary-button ${allChecked ? "gi-pulse" : ""}`} disabled={!allChecked} onClick={onComplete}>안전하게 시작하기 <span aria-hidden="true">→</span></button>
      </div>

      <div className="concept-board" aria-label="태양 고도와 그림자 개념 안내">
        <div className="board-label">관측 원리 한눈에 보기</div>
        <div className="sun-scene" aria-hidden="true">
          <div className="sun-disc" />
          <div className="angle-rays" />
          <div className="angle-badge">60°</div>
          <div className="ground-line" />
          <div className="gnomon" />
          <div className="shadow-shape" />
        </div>
        <div className="concept-note">
          <span className="note-number">01</span>
          <p><strong>태양 고도</strong>는 태양까지의 거리가 아니라 지평선에서 올려다본 각도예요.</p>
        </div>
        <div className="concept-note">
          <span className="note-number">02</span>
          <p>같은 막대에서는 태양 고도가 높을수록 그림자가 짧아져요.</p>
        </div>
        <div className="unit-strip">
          <span><b>고도</b> 각도 °</span><span><b>그림자</b> 길이 cm</span><span><b>기온</b> 온도 °C</span>
        </div>
      </div>
    </section>
  );
}
