"use client";

import { useEffect, useRef, useState } from "react";
import { AppHeader } from "../components/AppHeader";
import { InfoDialog } from "../components/InfoDialog";
import { AnalysisMission } from "../features/AnalysisMission";
import { ResultRecord } from "../features/ResultRecord";
import { SafetyGuide } from "../features/SafetyGuide";
import { SeasonMission } from "../features/SeasonMission";
import { StatementMission } from "../features/StatementMission";
import { TimelineMission } from "../features/TimelineMission";

export type StepId = "guide" | "timeline" | "opposite" | "lag" | "statements" | "season" | "result";

const steps: { id: StepId; short: string; label: string }[] = [
  { id: "guide", short: "안전", label: "관측 준비" },
  { id: "timeline", short: "1", label: "기록 복원" },
  { id: "opposite", short: "2", label: "반대 변화" },
  { id: "lag", short: "3", label: "기온 시간차" },
  { id: "statements", short: "4", label: "문장 확인" },
  { id: "season", short: "5", label: "계절 비교" },
  { id: "result", short: "완료", label: "관계 찾기 기록" },
];

export function SunShadowApp() {
  const [step, setStep] = useState<StepId>("guide");
  const [furthestIndex, setFurthestIndex] = useState(0);
  const [dialog, setDialog] = useState<"updates" | "teacher" | null>(null);
  const mainHeadingRef = useRef<HTMLHeadingElement>(null);
  const stepIndex = steps.findIndex((item) => item.id === step);
  const currentStage = Math.min(stepIndex + 1, 6);
  const nextStep = stepIndex < steps.length - 1 ? steps[stepIndex + 1] : null;
  const progressLabel = step === "result" ? "모든 활동 완료" : step === "season" ? "마지막 활동" : `현재 ${currentStage}단계 / 6단계`;
  const nextLabel = step === "season" ? "다음 · 결과 보기" : nextStep ? `다음 · ${nextStep.label}` : "모든 활동 완료";
  const kickerLabel = step === "result" ? "모든 활동 완료" : step === "season" ? "마지막 활동 · 계절 비교" : `기록 파일 ${currentStage} / 6`;

  useEffect(() => {
    mainHeadingRef.current?.focus();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }, [step]);

  function advance(next: StepId) {
    const nextIndex = steps.findIndex((item) => item.id === next);
    setStep(next);
    setFurthestIndex((current) => Math.max(current, nextIndex));
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#learning-main">본문으로 바로가기</a>
      <AppHeader onOpenUpdates={() => setDialog("updates")} onOpenTeacher={() => setDialog("teacher")} />
      <nav className="step-rail" aria-label="학습 단계">
        <ol>
          {steps.map((item, index) => (
            <li key={item.id} className={index === stepIndex ? "current" : index < stepIndex ? "done" : ""}>
              <button
                type="button"
                onClick={() => index <= furthestIndex && setStep(item.id)}
                disabled={index > furthestIndex}
                aria-current={index === stepIndex ? "step" : undefined}
              >
                <span>{item.short}</span>{item.label}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <section className="mobile-step-summary" aria-label="현재 학습 단계">
        <div><strong>{progressLabel}</strong><span>{steps[stepIndex].label}</span></div>
        <progress max="6" value={currentStage} aria-label="학습 진행률">{currentStage} / 6</progress>
        <p>{nextLabel}</p>
      </section>

      <main id="learning-main" className="learning-main">
        <div className="step-kicker">{kickerLabel}</div>
        <h1 ref={mainHeadingRef} tabIndex={-1} className="sr-focus-heading">
          {steps[stepIndex].label}
        </h1>
        {step === "guide" && <SafetyGuide onComplete={() => advance("timeline")} />}
        {step === "timeline" && <TimelineMission onBack={() => setStep("guide")} onComplete={() => advance("opposite")} />}
        {step === "opposite" && <AnalysisMission mode="opposite" onBack={() => setStep("timeline")} onComplete={() => advance("lag")} />}
        {step === "lag" && <AnalysisMission mode="lag" onBack={() => setStep("opposite")} onComplete={() => advance("statements")} />}
        {step === "statements" && <StatementMission onBack={() => setStep("lag")} onComplete={() => advance("season")} />}
        {step === "season" && <SeasonMission onBack={() => setStep("statements")} onComplete={() => advance("result")} />}
        {step === "result" && <ResultRecord onBack={() => setStep("season")} onRestart={() => { setStep("guide"); setFurthestIndex(0); }} />}
      </main>

      <footer className="site-footer">
        <p><strong>안전 약속</strong> 태양을 직접 보지 않아요. 그림자를 이용해요.</p>
        <p>v1.3.0 · 2026-08-31 · 개인정보와 학습 결과를 저장하지 않아요.</p>
      </footer>

      {dialog === "updates" && (
        <InfoDialog title="업데이트 내역" onClose={() => setDialog(null)}>
          <div className="update-entry">
            <strong>2026-08-31 · v1.3.0</strong>
            <p>문장 선택지를 자료의 한계와 모든 경우의 말로 나누어 더 쉽게 읽도록 바꿨어요.</p>
            <p>그래프 시간축에 분까지 표시하고, 지금 눌러야 할 다음 버튼을 부드럽게 알려 줘요.</p>
            <p>좁은 화면에서도 선택지와 결과 제목을 편하게 읽도록 다듬었어요.</p>
          </div>
          <div className="update-entry previous">
            <strong>2026-07-18 · v1.2.0</strong>
            <p>어려운 과학 표현을 초등학생이 이해하기 쉬운 문장으로 바꿨어요.</p>
            <p>활동마다 해야 할 일을 먼저 보여 주고, 그래프 다음에 숫자표가 보이도록 정리했어요.</p>
            <p>문장 답을 확인하면 첫 번째로 다시 볼 문장으로 바로 이동해요.</p>
          </div>
          <div className="update-entry previous">
            <strong>2026-07-17 · v1.1.0</strong>
            <p>정답 뒤 자동 이동을 없애고 학생이 직접 다음 사건으로 이동하도록 바꿨어요.</p>
            <p>그래프 시각 버튼을 하나로 모으고 모바일 단계 안내와 구체적인 오답 힌트를 추가했어요.</p>
            <p>결과 기록에서 12:30과 14:30의 시간차를 한눈에 비교할 수 있어요.</p>
          </div>
          <div className="update-entry previous">
            <strong>2026-07-17 · v1.0.0</strong>
            <p>관계 사건 5개와 추론 기록을 처음 만들었어요.</p>
            <p>세 그래프에서 가장 높은 값과 가장 낮은 값의 시각, 기온 시간차를 비교할 수 있어요.</p>
          </div>
        </InfoDialog>
      )}
      {dialog === "teacher" && (
        <InfoDialog title="교사용 안내" onClose={() => setDialog(null)}>
          <ul className="dialog-list">
            <li>이 앱은 실제 측정 대신 관계 해석을 연습합니다.</li>
            <li>야외 관측은 교사 감독 아래 그림자를 이용합니다.</li>
            <li>기온은 바람이 잘 통하는 그늘에서 측정합니다.</li>
            <li>하루 중 태양이 가장 높이 보이는 때를 남중이라고 합니다.</li>
            <li>세 그래프는 시각만 같고 단위와 눈금은 다릅니다.</li>
          </ul>
        </InfoDialog>
      )}
    </div>
  );
}
