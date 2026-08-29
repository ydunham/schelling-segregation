import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ControlsPanel from './components/ControlsPanel';
import GridCanvas from './components/GridCanvas';
import MetricsChart from './components/MetricsChart';
import ModelExplanation from './components/ModelExplanation';
import StatusBar from './components/StatusBar';
import {
  clampMaxSteps,
  clampSpeed,
  clampThresholdPercent,
  percentToFraction
} from './sim/params';
import { generateAutoSeed, SeededRNG } from './sim/rng';
import { initializeState, runOneTick } from './sim/schelling';
import { GRID_CELLS, SimParams, SimState } from './sim/types';

const DEFAULT_POPULATION_DENSITY = 80;
const DEFAULT_BLUE_SHARE = 50;
const DEFAULT_THRESHOLD = 40;
const DEFAULT_MAX_STEPS = 2000;
const DEFAULT_SPEED = 5;

function deriveColorCounts(populationDensityPct: number, blueSharePct: number): {
  totalAgents: number;
  nRed: number;
  nBlue: number;
} {
  const clampedDensity = clampThresholdPercent(populationDensityPct);
  const clampedBlueShare = clampThresholdPercent(blueSharePct);
  const totalAgents = Math.round((clampedDensity / 100) * GRID_CELLS);
  const nBlue = Math.round((clampedBlueShare / 100) * totalAgents);
  const nRed = totalAgents - nBlue;
  return { totalAgents, nRed, nBlue };
}

export default function App(): JSX.Element {
  const [populationDensityPct, setPopulationDensityPct] = useState(DEFAULT_POPULATION_DENSITY);
  const [blueSharePct, setBlueSharePct] = useState(DEFAULT_BLUE_SHARE);
  const [thresholdRedPct, setThresholdRedPct] = useState(DEFAULT_THRESHOLD);
  const [thresholdBluePct, setThresholdBluePct] = useState(DEFAULT_THRESHOLD);
  const [maxSteps, setMaxSteps] = useState(DEFAULT_MAX_STEPS);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [seedInput, setSeedInput] = useState('');

  const [simState, setSimState] = useState<SimState | null>(null);
  const [runParams, setRunParams] = useState<SimParams | null>(null);
  const [running, setRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [activeSeed, setActiveSeed] = useState('');

  const simStateRef = useRef<SimState | null>(null);
  const runParamsRef = useRef<SimParams | null>(null);
  const rngRef = useRef(new SeededRNG('bootstrap'));

  const runningRef = useRef(false);
  const speedRef = useRef(speed);
  const frameRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const stepAccumulatorRef = useRef(0);
  const pendingCounts = useMemo(
    () => deriveColorCounts(populationDensityPct, blueSharePct),
    [blueSharePct, populationDensityPct]
  );

  const commitSimState = useCallback((nextState: SimState) => {
    simStateRef.current = nextState;
    setSimState(nextState);
  }, []);

  const applyReset = useCallback(() => {
    const resolvedSeed = seedInput.trim().length > 0 ? seedInput.trim() : generateAutoSeed();

    const nextParams: SimParams = {
      nRed: pendingCounts.nRed,
      nBlue: pendingCounts.nBlue,
      thresholdRed: percentToFraction(thresholdRedPct),
      thresholdBlue: percentToFraction(thresholdBluePct),
      maxSteps,
      seed: resolvedSeed
    };

    const nextRng = new SeededRNG(resolvedSeed);
    const initialState = initializeState(nextParams, nextRng);

    rngRef.current = nextRng;
    runParamsRef.current = nextParams;

    setActiveSeed(resolvedSeed);
    setRunParams(nextParams);
    setRunning(false);
    setHasStarted(false);
    runningRef.current = false;
    stepAccumulatorRef.current = 0;
    lastFrameTimeRef.current = null;
    commitSimState(initialState);
  }, [commitSimState, maxSteps, pendingCounts.nBlue, pendingCounts.nRed, seedInput, thresholdBluePct, thresholdRedPct]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    const initialSeed = generateAutoSeed();
    const initialCounts = deriveColorCounts(DEFAULT_POPULATION_DENSITY, DEFAULT_BLUE_SHARE);

    const params: SimParams = {
      nRed: initialCounts.nRed,
      nBlue: initialCounts.nBlue,
      thresholdRed: DEFAULT_THRESHOLD / 100,
      thresholdBlue: DEFAULT_THRESHOLD / 100,
      maxSteps: DEFAULT_MAX_STEPS,
      seed: initialSeed
    };

    const rng = new SeededRNG(initialSeed);
    const initialState = initializeState(params, rng);

    rngRef.current = rng;
    runParamsRef.current = params;
    setRunParams(params);
    setActiveSeed(initialSeed);
    commitSimState(initialState);
  }, [commitSimState]);

  useEffect(() => {
    if (!running) {
      runningRef.current = false;
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      stepAccumulatorRef.current = 0;
      lastFrameTimeRef.current = null;
      return;
    }

    runningRef.current = true;

    const frame = (timestamp: number): void => {
      if (!runningRef.current) {
        return;
      }

      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = timestamp;
      }

      const deltaSeconds = (timestamp - (lastFrameTimeRef.current ?? timestamp)) / 1000;
      lastFrameTimeRef.current = timestamp;
      stepAccumulatorRef.current += deltaSeconds * speedRef.current;

      const stepsToRun = Math.min(10, Math.floor(stepAccumulatorRef.current));
      if (stepsToRun > 0) {
        stepAccumulatorRef.current -= stepsToRun;

        const params = runParamsRef.current;
        let currentState = simStateRef.current;

        if (params && currentState) {
          if (!currentState.running) {
            currentState = { ...currentState, running: true };
          }

          for (let i = 0; i < stepsToRun; i += 1) {
            currentState = runOneTick(currentState, params, rngRef.current);
            if (currentState.stoppedReason !== 'none') {
              currentState = { ...currentState, running: false };
              runningRef.current = false;
              setRunning(false);
              break;
            }
          }

          commitSimState(currentState);
        }
      }

      if (runningRef.current) {
        frameRef.current = requestAnimationFrame(frame);
      }
    };

    frameRef.current = requestAnimationFrame(frame);

    return () => {
      runningRef.current = false;
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [commitSimState, running]);

  const handleStart = useCallback(() => {
    const currentState = simStateRef.current;
    if (!currentState || currentState.stoppedReason !== 'none') {
      return;
    }

    setHasStarted(true);
    setRunning(true);
    runningRef.current = true;
    commitSimState({ ...currentState, running: true });
  }, [commitSimState]);

  const handlePauseResume = useCallback(() => {
    const currentState = simStateRef.current;
    if (!currentState || currentState.stoppedReason !== 'none') {
      return;
    }

    if (runningRef.current) {
      runningRef.current = false;
      setRunning(false);
      commitSimState({ ...currentState, running: false });
      return;
    }

    if (!hasStarted) {
      return;
    }

    runningRef.current = true;
    setRunning(true);
    commitSimState({ ...currentState, running: true });
  }, [commitSimState, hasStarted]);

  const handleStep = useCallback(() => {
    const currentState = simStateRef.current;
    const params = runParamsRef.current;
    if (!currentState || !params || currentState.stoppedReason !== 'none') {
      return;
    }

    runningRef.current = false;
    setRunning(false);
    setHasStarted(true);

    const stepped = runOneTick({ ...currentState, running: false }, params, rngRef.current);
    commitSimState({ ...stepped, running: false });
  }, [commitSimState]);

  const currentStep = simState?.step ?? 0;
  const historyLength = simState?.history.steps.length ?? 0;
  const currentHappy = historyLength > 0 ? simState?.history.happy[historyLength - 1] ?? 0 : 0;
  const currentSimilar = historyLength > 0 ? simState?.history.similar[historyLength - 1] ?? 0 : 0;

  const occupiedCount = useMemo(() => {
    if (runParams) {
      return runParams.nRed + runParams.nBlue;
    }
    return pendingCounts.totalAgents;
  }, [pendingCounts.totalAgents, runParams]);

  return (
    <div className="app-root">
      <header className="app-header">
        <p className="eyebrow">Interactive model</p>
        <h1>Schelling Segregation</h1>
        <p>Explore how local preferences can produce large-scale spatial patterns.</p>
      </header>

      <div className="app-layout">
        <ControlsPanel
          populationDensityPct={populationDensityPct}
          blueSharePct={blueSharePct}
          totalAgents={pendingCounts.totalAgents}
          thresholdRedPct={thresholdRedPct}
          thresholdBluePct={thresholdBluePct}
          seedInput={seedInput}
          activeSeed={activeSeed || '(none)'}
          maxSteps={maxSteps}
          speed={speed}
          running={running}
          hasStarted={hasStarted}
          stoppedReason={simState?.stoppedReason ?? 'none'}
          controlsDisabled={running}
          onPopulationDensityChange={(value) => setPopulationDensityPct(clampThresholdPercent(value))}
          onSharedThresholdChange={(value) => {
            const threshold = clampThresholdPercent(value);
            setThresholdRedPct(threshold);
            setThresholdBluePct(threshold);
          }}
          onBlueShareChange={(value) => setBlueSharePct(clampThresholdPercent(value))}
          onThresholdRedChange={(value) => setThresholdRedPct(clampThresholdPercent(value))}
          onThresholdBlueChange={(value) => setThresholdBluePct(clampThresholdPercent(value))}
          onSeedChange={(value) => setSeedInput(value)}
          onMaxStepsChange={(value) => setMaxSteps(clampMaxSteps(value))}
          onSpeedChange={(value) => setSpeed(clampSpeed(value))}
          onStart={handleStart}
          onPauseResume={handlePauseResume}
          onStep={handleStep}
          onReset={applyReset}
        />

        <main className="main-column">
          <div className="simulation-row">
            {simState ? <GridCanvas grid={simState.grid} /> : null}
            <div className="side-column">
              <MetricsChart
                steps={simState?.history.steps ?? []}
                happy={simState?.history.happy ?? []}
                similar={simState?.history.similar ?? []}
              />
              <StatusBar
                occupiedCount={occupiedCount}
                step={currentStep}
                happyPct={currentHappy}
                meanSimilarPct={currentSimilar}
                running={running}
                hasStarted={hasStarted}
                stoppedReason={simState?.stoppedReason ?? 'none'}
                maxSteps={runParams?.maxSteps ?? maxSteps}
              />
              <ModelExplanation />
            </div>
          </div>
        </main>
      </div>

      <footer className="model-sources">
        <div>
          <p className="eyebrow">Model &amp; sources</p>
          <h2>From individual preferences to collective patterns</h2>
        </div>
        <p>
          Inspired by Thomas C. Schelling's{' '}
          <a href="https://doi.org/10.1080/0022250X.1971.9989794" target="_blank" rel="noreferrer">
            <cite>Dynamic Models of Segregation</cite> (1971)
          </a>{' '}
          and adapted from Uri Wilensky's{' '}
          <a href="https://ccl.netlogo.org/netlogo/models/Segregation" target="_blank" rel="noreferrer">
            NetLogo Segregation model (1997)
          </a>.
        </p>
        <p className="source-note">
          This browser implementation uses a 100 x 100 grid, occupied-neighbor similarity, color-specific
          thresholds, and synchronous relocation. These implementation choices differ in some respects from the
          referenced NetLogo model.
        </p>
      </footer>
    </div>
  );
}
