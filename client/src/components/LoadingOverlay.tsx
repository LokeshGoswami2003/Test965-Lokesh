type Props = {
  visible: boolean;
};

export function LoadingOverlay({ visible }: Props) {
  if (!visible) {
    return null;
  }

  return (
    <div className="loading-overlay" role="status" aria-live="polite">
      <div className="loading-card">
        <div className="spinner" />
        <p>Waking up server... this can take up to a minute on Render.</p>
      </div>
    </div>
  );
}
