import { GRID_CELLS, StoppedReason } from '../sim/types';

type StatusBarProps = {
  occupiedCount: number;
  step: number;
  happyPct: number;
  meanSimilarPct: number;
  running: boolean;
  hasStarted: boolean;
  stoppedReason: StoppedReason;
  maxSteps: number;
};

function getStatusLabel(running: boolean, hasStarted: boolean, stoppedReason: StoppedReason): string {
  if (running) {
    return 'Running';
  }
  if (stoppedReason !== 'none') {
    return 'Stopped';
  }
  if (hasStarted) {
    return 'Paused';
  }
  return 'Ready';
}

export default function StatusBar(props: StatusBarProps): JSX.Element {
  const {
    occupiedCount,
    step,
    happyPct,
    meanSimilarPct,
    running,
    hasStarted,
    stoppedReason,
    maxSteps
  } = props;

  const occupiedPct = (occupiedCount / GRID_CELLS) * 100;
  const statusLabel = getStatusLabel(running, hasStarted, stoppedReason);

  return (
    <section className="panel status-panel">
      <div className="status-heading">
        <h2>Current state</h2>
        <span className={`status-badge status-${statusLabel.toLowerCase()}`}>{statusLabel}</span>
      </div>
      <div className="metric-readout">
        <div><span>Step</span><strong>{step}</strong></div>
        <div><span>Happy</span><strong>{happyPct.toFixed(1)}%</strong></div>
        <div><span>Mean similar</span><strong>{meanSimilarPct.toFixed(1)}%</strong></div>
      </div>
      <p className="occupancy-note">{occupiedCount.toLocaleString()} agents · {occupiedPct.toFixed(0)}% occupied</p>
      {stoppedReason === 'maxSteps' ? <p className="stop-note">Stopped at maxSteps ({maxSteps})</p> : null}
    </section>
  );
}
