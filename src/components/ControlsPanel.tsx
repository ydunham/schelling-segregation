import { StoppedReason } from '../sim/types';

type ControlsPanelProps = {
  populationDensityPct: number;
  blueSharePct: number;
  totalAgents: number;
  thresholdRedPct: number;
  thresholdBluePct: number;
  seedInput: string;
  activeSeed: string;
  maxSteps: number;
  speed: number;
  running: boolean;
  hasStarted: boolean;
  stoppedReason: StoppedReason;
  controlsDisabled: boolean;
  onPopulationDensityChange: (value: number) => void;
  onSharedThresholdChange: (value: number) => void;
  onBlueShareChange: (value: number) => void;
  onThresholdRedChange: (value: number) => void;
  onThresholdBlueChange: (value: number) => void;
  onSeedChange: (value: string) => void;
  onMaxStepsChange: (value: number) => void;
  onSpeedChange: (value: number) => void;
  onStart: () => void;
  onPauseResume: () => void;
  onStep: () => void;
  onReset: () => void;
};

function parseInteger(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function ControlsPanel(props: ControlsPanelProps): JSX.Element {
  const {
    populationDensityPct,
    blueSharePct,
    totalAgents,
    thresholdRedPct,
    thresholdBluePct,
    seedInput,
    activeSeed,
    maxSteps,
    speed,
    running,
    hasStarted,
    stoppedReason,
    controlsDisabled,
    onPopulationDensityChange,
    onSharedThresholdChange,
    onBlueShareChange,
    onThresholdRedChange,
    onThresholdBlueChange,
    onSeedChange,
    onMaxStepsChange,
    onSpeedChange,
    onStart,
    onPauseResume,
    onStep,
    onReset
  } = props;

  const pauseResumeLabel = running ? 'Pause' : 'Resume';
  const canPauseResume = running || (hasStarted && stoppedReason === 'none');
  const thresholdsMatch = thresholdRedPct === thresholdBluePct;
  const sharedThresholdPct = thresholdsMatch ? thresholdRedPct : 50;

  return (
    <section className="panel controls-panel">
      <h2>Controls</h2>

      <div className="control-group">
        <div className="control-heading">
          <label htmlFor="population-density">Population density</label>
          <output>{populationDensityPct}%</output>
        </div>
        <input
          id="population-density"
          type="range"
          min={0}
          max={100}
          step={1}
          value={populationDensityPct}
          disabled={controlsDisabled}
          onChange={(event) => onPopulationDensityChange(parseInteger(event.target.value))}
        />
        <p className="control-hint">{totalAgents.toLocaleString()} of 10,000 cells occupied</p>
      </div>

      <div className="control-group">
        <div className="control-heading">
          <label htmlFor="shared-threshold">Similarity threshold</label>
          <output>{thresholdsMatch ? `${thresholdRedPct}%` : 'Mixed'}</output>
        </div>
        <input
          id="shared-threshold"
          type="range"
          min={0}
          max={100}
          step={1}
          value={sharedThresholdPct}
          disabled={controlsDisabled}
          onChange={(event) => onSharedThresholdChange(parseInteger(event.target.value))}
        />
        <p className="control-hint">Minimum share of occupied neighbors that must match</p>
      </div>

      <div className="control-group">
        <div className="control-heading">
          <label htmlFor="speed">Speed</label>
          <output>{speed} steps/sec</output>
        </div>
        <input
          id="speed"
          type="range"
          min={1}
          max={60}
          step={1}
          value={speed}
          onChange={(event) => onSpeedChange(parseInteger(event.target.value))}
        />
      </div>

      <details className="advanced-settings">
        <summary>Advanced settings</summary>
        <div className="advanced-content">
          <div className="control-group">
            <div className="control-heading">
              <label htmlFor="color-split">Red/blue split</label>
              <output>Blue: {blueSharePct}% &nbsp; Red: {100 - blueSharePct}%</output>
            </div>
            <input
              id="color-split"
              type="range"
              min={0}
              max={100}
              step={1}
              value={blueSharePct}
              disabled={controlsDisabled}
              onChange={(event) => onBlueShareChange(parseInteger(event.target.value))}
            />
            <div className="split-scale" aria-hidden="true">
              <span>100% Red</span>
              <span>50/50</span>
              <span>100% Blue</span>
            </div>
          </div>

          <div className="control-group">
            <div className="control-heading">
              <label htmlFor="threshold-red">Red threshold</label>
              <output>{thresholdRedPct}%</output>
            </div>
            <input
              id="threshold-red"
              type="range"
              min={0}
              max={100}
              step={1}
              value={thresholdRedPct}
              disabled={controlsDisabled}
              onChange={(event) => onThresholdRedChange(parseInteger(event.target.value))}
            />
          </div>

          <div className="control-group">
            <div className="control-heading">
              <label htmlFor="threshold-blue">Blue threshold</label>
              <output>{thresholdBluePct}%</output>
            </div>
            <input
              id="threshold-blue"
              type="range"
              min={0}
              max={100}
              step={1}
              value={thresholdBluePct}
              disabled={controlsDisabled}
              onChange={(event) => onThresholdBlueChange(parseInteger(event.target.value))}
            />
          </div>

          <div className="control-group">
            <label htmlFor="seed">Seed (optional)</label>
            <input
              id="seed"
              type="text"
              value={seedInput}
              disabled={controlsDisabled}
              onChange={(event) => onSeedChange(event.target.value)}
              placeholder="Random seed when blank"
            />
            <p className="control-hint">Active seed: <code>{activeSeed}</code></p>
          </div>

          <div className="control-group">
            <label htmlFor="max-steps">Maximum steps</label>
            <input
              id="max-steps"
              type="number"
              min={1}
              max={100000}
              step={1}
              value={maxSteps}
              disabled={controlsDisabled}
              onChange={(event) => onMaxStepsChange(parseInteger(event.target.value))}
            />
          </div>
        </div>
      </details>

      <div className="button-row">
        <button type="button" onClick={onStart} disabled={running || stoppedReason !== 'none'}>
          Start
        </button>
        <button type="button" onClick={onPauseResume} disabled={!canPauseResume || stoppedReason !== 'none'}>
          {pauseResumeLabel}
        </button>
        <button type="button" onClick={onStep} disabled={running || stoppedReason !== 'none'}>
          Step
        </button>
        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>

      <p className="controls-note">Change settings, then select Reset to create a new population.</p>
    </section>
  );
}
