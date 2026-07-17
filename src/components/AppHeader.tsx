type AppHeaderProps = {
  onOpenUpdates: () => void;
  onOpenTeacher: () => void;
};

export function AppHeader({ onOpenUpdates, onOpenTeacher }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="brand-block">
        <span className="brand-mark" aria-hidden="true"><span /></span>
        <div>
          <p className="eyebrow">푸른초 과학 관측실</p>
          <p className="brand-name">태양·그림자 관계 기록국</p>
          <p className="brand-tagline">하루 기록 세 줄에서 함께 변한 관계를 찾아요</p>
        </div>
      </div>
      <div className="header-actions">
        <button type="button" className="quiet-button" onClick={onOpenTeacher}>교사용 안내</button>
        <button type="button" className="quiet-button" onClick={onOpenUpdates}>업데이트 내역</button>
      </div>
    </header>
  );
}
