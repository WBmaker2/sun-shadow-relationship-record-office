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
  { id: "statements", short: "4", label: "문장 검수" },
  { id: "season", short: "5", label: "계절 확장" },
  { id: "result", short: "완료", label: "추론 기록" },
];

export function SunShadowApp() {
  const [step, setStep] = useState<StepId>("guide");
  const [furthestIndex, setFurthestIndex] = useState(0);
  const [dialog, setDialog] = useState<"updates" | "teacher" | null>(null);
  const mainHeadingRef = useRef<HTMLHeadingElement>(null);
  const stepIndex = steps.findIndex((item) => item.id === step);

  useEffect(() => {
    mainHeadingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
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

      <main id="learning-main" className="learning-main">
        <div className="step-kicker">기록 파일 {Math.min(stepIndex + 1, 6)} / 6</div>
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
        <p><strong>안전 약속</strong> 태양을 직접 보지 말고 그림자를 이용해요.</p>
        <p>v1.0.0 · 2026-07-17 · 개인정보와 학습 결과를 저장하지 않아요.</p>
      </footer>

      {dialog === "updates" && (
        <InfoDialog title="업데이트 내역" onClose={() => setDialog(null)}>
          <div className="update-entry">
            <strong>2026-07-17 · v1.0.0</strong>
            <p>관계 사건 5개와 추론 기록을 처음 만들었어요.</p>
            <p>세 그래프의 최고·최저 시각과 기온 시간차를 비교할 수 있어요.</p>
          </div>
        </InfoDialog>
      )}
      {dialog === "teacher" && (
        <InfoDialog title="교사용 안내" onClose={() => setDialog(null)}>
          <ul className="dialog-list">
            <li>이 앱은 실제 측정 대신 관계 해석을 연습합니다.</li>
            <li>야외 관측은 교사 감독 아래 그림자를 이용합니다.</li>
            <li>기온은 그늘지고 통풍되는 곳에서 측정합니다.</li>
            <li>세 그래프는 시간축만 같고 단위와 눈금은 다릅니다.</li>
          </ul>
        </InfoDialog>
      )}
    </div>
  );
}
