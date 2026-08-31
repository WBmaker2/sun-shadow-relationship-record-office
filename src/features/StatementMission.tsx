"use client";

import { useState } from "react";
import { statements } from "../content/observationCase";
import type { RelationStatus } from "../domain/types";

const labels: Record<RelationStatus, string> = {
  supported: "자료와 맞아요",
  "not-supported": "자료만으로 알 수 없어요",
  "too-broad": "모든 경우라고 말했어요",
};

const labelHints: Record<RelationStatus, string> = {
  supported: "표에 나온 내용과 맞아요",
  "not-supported": "다른 조건도 살펴봐야 해요",
  "too-broad": "이 자료 밖까지 모두 그렇다고 했어요",
};

export function StatementMission({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
  const [answers, setAnswers] = useState<Record<string, RelationStatus>>({});
  const [checked, setChecked] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [firstWrongIndex, setFirstWrongIndex] = useState(-1);
  const [reviewMessage, setReviewMessage] = useState("문장을 읽고 알맞은 답을 하나씩 골라요.");
  const correctCount = statements.filter((statement) => answers[statement.id] === statement.status).length;

  function check() {
    const wrongIndex = statements.findIndex((statement) => answers[statement.id] !== statement.status);
    setChecked(true);
    setFirstWrongIndex(wrongIndex);
    setIsComplete(wrongIndex === -1);
    setReviewMessage(wrongIndex === -1
      ? "여섯 문장의 답과 이유를 모두 확인했어요."
      : `${wrongIndex + 1}번 문장부터 다시 볼게요.`);

    if (wrongIndex >= 0) {
      requestAnimationFrame(() => {
        const card = document.getElementById(`statement-${statements[wrongIndex].id}`);
        card?.focus({ preventScroll: true });
        card?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "center",
        });
      });
    }
  }

  return (
    <section className="statement-mission" aria-labelledby="statement-title">
      <div className="mission-heading-row"><div><p className="mission-number">사건 4 · 문장 확인</p><h2 id="statement-title">이 문장을 자료로 확인할 수 있을까요?</h2><p>자료와 맞는지, 자료만으로 알 수 없는지, 모든 경우라고 말했는지 골라요.</p></div><div className="status-key"><span className="key-supported">자료와 맞아요</span><span className="key-caution">자료만으로 알 수 없어요</span><span className="key-wide">모든 경우라고 말했어요</span></div></div>
      <p className="statement-review-message" role="status" aria-live="polite">{reviewMessage}</p>
      <div className="statement-list">
        {statements.map((statement, index) => {
          const isCorrect = checked && answers[statement.id] === statement.status;
          const isWrong = checked && answers[statement.id] && !isCorrect;
          return (
            <article id={`statement-${statement.id}`} key={statement.id} tabIndex={-1} className={`statement-card ${isCorrect ? "correct" : ""} ${isWrong ? "incorrect" : ""} ${firstWrongIndex === index ? "first-wrong" : ""}`}>
              <span className="statement-index">{String(index + 1).padStart(2, "0")}</span>
              <div className="statement-body"><p>{statement.text}</p>
                <fieldset><legend className="sr-only">{index + 1}번 문장 답 고르기</legend><div className="decision-buttons">
                  {(Object.keys(labels) as RelationStatus[]).map((status) => <label key={status}><input type="radio" name={statement.id} checked={answers[statement.id] === status} onChange={() => { setAnswers({ ...answers, [statement.id]: status }); setChecked(false); setIsComplete(false); setFirstWrongIndex(-1); setReviewMessage("고친 답을 다시 확인해 보세요."); }} /><span><strong>{labels[status]}</strong><small>{labelHints[status]}</small></span></label>)}
                </div></fieldset>
                {checked && answers[statement.id] && <p className="answer-note">{isCorrect ? "✓ 이유 · " : "여기부터 다시 살펴봐요 · "}{statement.explanation}</p>}
              </div>
            </article>
          );
        })}
      </div>
      <div className={`submit-strip ${isComplete ? "complete" : ""}`} role={isComplete ? "status" : undefined}><div><strong>{checked ? `${correctCount} / ${statements.length}개 확인` : `선택 완료 ${Object.keys(answers).length} / ${statements.length}`}</strong><p>{isComplete ? "여섯 문장의 답과 이유를 모두 확인했어요." : checked && correctCount < statements.length ? "안내된 문장부터 답을 고쳐 보세요." : "함께 변해도 한 가지 값이 원인이라고 바로 말할 수는 없어요."}</p></div>{isComplete ? <button type="button" className="primary-button gi-pulse" onClick={onComplete}>다음 사건으로</button> : <button type="button" className={`primary-button ${Object.keys(answers).length === statements.length ? "gi-pulse" : ""}`} disabled={Object.keys(answers).length < statements.length} onClick={check}>답 확인하기</button>}</div>
      <div className="step-actions"><button type="button" className="text-button" onClick={onBack}>← 이전 사건</button></div>
    </section>
  );
}
