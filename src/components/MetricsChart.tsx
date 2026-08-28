type MetricsChartProps = {
  steps: number[];
  happy: number[];
  similar: number[];
};

const WIDTH = 460;
const HEIGHT = 220;
const MARGIN = { top: 20, right: 20, bottom: 34, left: 44 };

function scaleX(step: number, minStep: number, maxStep: number): number {
  const drawableWidth = WIDTH - MARGIN.left - MARGIN.right;
  const range = Math.max(1, maxStep - minStep);
  return MARGIN.left + ((step - minStep) / range) * drawableWidth;
}

function scaleY(value: number): number {
  const drawableHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  return MARGIN.top + ((100 - value) / 100) * drawableHeight;
}

function makePath(steps: number[], values: number[]): string {
  if (steps.length === 0 || values.length === 0) {
    return '';
  }

  const maxStep = steps[steps.length - 1];
  const minStep = steps[0];

  let path = '';
  for (let i = 0; i < steps.length; i += 1) {
    const x = scaleX(steps[i], minStep, maxStep);
    const y = scaleY(values[i]);
    path += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)} `;
  }

  return path.trim();
}

export default function MetricsChart({ steps, happy, similar }: MetricsChartProps): JSX.Element {
  const happyPath = makePath(steps, happy);
  const similarPath = makePath(steps, similar);

  const minStep = steps.length > 0 ? steps[0] : 0;
  const maxStep = steps.length > 0 ? steps[steps.length - 1] : 1;

  return (
    <section className="panel chart-panel">
      <h2>Metrics</h2>
      <svg className="metrics-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Metrics chart">
        <rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="#fcfcff" />

        <line
          x1={MARGIN.left}
          y1={MARGIN.top}
          x2={MARGIN.left}
          y2={HEIGHT - MARGIN.bottom}
          stroke="#2f3745"
          strokeWidth="1.5"
        />
        <line
          x1={MARGIN.left}
          y1={HEIGHT - MARGIN.bottom}
          x2={WIDTH - MARGIN.right}
          y2={HEIGHT - MARGIN.bottom}
          stroke="#2f3745"
          strokeWidth="1.5"
        />

        {[0, 25, 50, 75, 100].map((tick) => (
          <g key={tick}>
            <line
              x1={MARGIN.left}
              y1={scaleY(tick)}
              x2={WIDTH - MARGIN.right}
              y2={scaleY(tick)}
              stroke="#d7dce3"
              strokeWidth="1"
            />
            <text x={10} y={scaleY(tick) + 4} fontSize="11" fill="#2f3745">
              {tick}
            </text>
          </g>
        ))}

        <text x={WIDTH / 2 - 30} y={HEIGHT - 6} fontSize="12" fill="#2f3745">
          Step ({minStep}..{maxStep})
        </text>
        <text x={8} y={12} fontSize="12" fill="#2f3745">
          Percent
        </text>

        <path d={happyPath} fill="none" stroke="#1b8a5a" strokeWidth="2.5" />
        <path d={similarPath} fill="none" stroke="#d47924" strokeWidth="2.5" />

        <g transform={`translate(${WIDTH - 158}, 18)`}>
          <rect x="0" y="0" width="152" height="42" fill="#ffffff" stroke="#ccd2db" rx="5" />
          <line x1="10" y1="14" x2="30" y2="14" stroke="#1b8a5a" strokeWidth="2.5" />
          <text x="36" y="18" fontSize="11" fill="#2f3745">
            % Happy
          </text>
          <line x1="10" y1="30" x2="30" y2="30" stroke="#d47924" strokeWidth="2.5" />
          <text x="36" y="34" fontSize="11" fill="#2f3745">
            Mean % Similar
          </text>
        </g>
      </svg>
    </section>
  );
}
