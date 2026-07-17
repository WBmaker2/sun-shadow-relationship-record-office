"use client";

import { useState } from "react";
import { statements } from "../content/observationCase";
import type { RelationStatus } from "../domain/types";

const labels: Record<RelationStatus, string> = {
  supported: "자료가 지지함",
  "not-supported": "자료만으로 어려움",
  "too-broad": "범위가 너무 넓음",
};

export function StatementMission({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
  const [answers, setAnswers] = useState<Record<string, RelationStatus>>({});
  const [checked, setChecked] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const correctCount = statements.filter((statement) => answers[statement.id] === statement.status).length;

  function check() {
    setChecked(true);
    setIsComplete(correctCount === statements.length);
  }

  return (
    <section className="statement-mission" aria-labelledby="statement-title">
      <div className="mission-heading-row"><div><p className="mission-number">사건 4 · 관계 문장실</p><h2 id="statement-title">자료가 말해 주는 만큼만</h2><p>함께 변한 관계와 지나친 원인·일반화를 구분해요.</p></div><div className="status-key"><span className="key-supported">근거 있음</span><span className="key-caution">판단 조심</span><span className="key-wide">범위 확인</span></div></div>
      <div className="statement-list">
        {statements.map((statement, index) => {
          const isCorrect = checked && answers[statement.id] === statement.status;
          const isWrong = checked && answers[statement.id] && !isCorrect;
          return (
            <article key={statement.id} className={`statement-card ${isCorrect ? "correct" : ""} ${isWrong ? "incorrect" : ""}`}>
              <span className="statement-index">{String(index + 1).padStart(2, "0")}</span>
              <div className="statement-body"><p>{statement.text}</p>
                <fieldset><legend className="sr-only">문장 판정</legend><div className="decision-buttons">
                  {(Object.keys(labels) as RelationStatus[]).map((status) => <label key={status}><input type="radio" name={statement.id} checked={answers[statement.id] === status} onChange={() => { setAnswers({ ...answers, [statement.id]: status }); setChecked(false); setIsComplete(false); }} /><span>{labels[status]}</span></label>)}
                </div></fieldset>
                {checked && answers[statement.id] && <p className="answer-note">{isCorrect ? "✓ " : "다시 생각해요 · "}{statement.explanation}</p>}
              </div>
            </article>
          );
        })}
      </div>
      <div className={`submit-strip ${isComplete ? "complete" : ""}`} role={isComplete ? "status" : undefined}><div><strong>{checked ? `${correctCount} / ${statements.length}개 확인` : `판정 완료 ${Object.keys(answers).length} / ${statements.length}`}</strong><p>{isComplete ? "여섯 문장의 근거를 모두 바르게 구분했어요." : checked && correctCount < statements.length ? "설명을 읽고 선택을 고쳐도 괜찮아요." : "관계가 보여도 원인이라고 바로 말할 수는 없어요."}</p></div>{isComplete ? <button type="button" className="primary-button" onClick={onComplete}>다음 사건으로</button> : <button type="button" className="primary-button" disabled={Object.keys(answers).length < statements.length} onClick={check}>문장 검수하기</button>}</div>
      <div className="step-actions"><button type="button" className="text-button" onClick={onBack}>← 이전 사건</button></div>
    </section>
  );
}
