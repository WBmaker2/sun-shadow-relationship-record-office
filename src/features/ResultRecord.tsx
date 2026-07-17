import { dayCase } from "../content/observationCase";
import { SmallMultipleCharts } from "../visualization/SmallMultipleCharts";

export function ResultRecord({ onBack, onRestart }: { onBack: () => void; onRestart: () => void }) {
  return (
    <section className="result-record" aria-labelledby="result-title">
      <div className="result-hero"><div><p className="mission-number">세 변량 관계 추론 기록</p><h2 id="result-title">하루 기록의 관계를<br />모두 찾았어요</h2><p>숫자, 시각, 그래프를 근거로 설명할 수 있어요.</p></div><div className="completion-seal"><span>관계 기록</span><strong>완료</strong><small>2026 · 관측 모형</small></div></div>
      <div className="finding-grid">
        <article><span>01</span><h3>고도와 그림자</h3><p>태양 고도가 높아질수록 같은 막대의 그림자는 짧아졌어요.</p><strong>근거 · 20° / 137cm → 60° / 29cm</strong></article>
        <article><span>02</span><h3>최고·최저 시각</h3><p>태양 고도 최고와 그림자 최저는 12:30으로 같았어요.</p><strong>근거 · 12:30</strong></article>
        <article><span>03</span><h3>기온의 시간차</h3><p>기온 최고는 태양 고도 최고보다 2시간 늦었어요.</p><strong>근거 · 12:30 → 14:30</strong></article>
        <article><span>04</span><h3>말할 수 있는 범위</h3><p>함께 변해도 한 값만이 다른 값의 원인이라고 정할 수 없어요.</p><strong>근거 · 이 장소·날짜의 자료</strong></article>
      </div>
      <div className="lag-compare" aria-label="태양 고도 최고와 기온 최고 시간차"><div><span>태양 고도 최고</span><strong>12:30 태양 고도 최고</strong></div><b>2시간 뒤 →</b><div><span>기온 최고</span><strong>14:30 기온 최고</strong></div></div>
      <SmallMultipleCharts selectedPointId="p-1230" />
      <div className="result-table-wrap"><h3>복원한 하루 기록</h3><div className="mobile-records">{dayCase.points.map((point) => <article key={point.id}><strong>{point.clockTime}</strong><span>고도 {point.solarElevationDeg}°</span><span>그림자 {point.shadowLengthCm}cm</span><span>기온 {point.airTemperatureC}°C</span></article>)}</div></div>
      <div className="next-activity"><div><span className="next-icon" aria-hidden="true">↗</span><div><strong>교실 밖에서도 확인해 볼까요?</strong><p>교사와 함께 같은 막대를 안전하게 관측하고, 가상 자료와 다른 점을 찾아보세요.</p></div></div><p>태양은 직접 보지 않아요 · 그늘에서 기온을 재요</p></div>
      <div className="result-actions"><button type="button" className="text-button" onClick={onBack}>← 계절 사건 다시 보기</button><button type="button" className="secondary-button" onClick={onRestart}>처음부터 다시 하기</button></div>
    </section>
  );
}
