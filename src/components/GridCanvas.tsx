import { useEffect, useRef } from 'react';
import { Cell, GRID_HEIGHT, GRID_WIDTH, Grid } from '../sim/types';

type GridCanvasProps = {
  grid: Grid;
};

const COLOR_EMPTY: [number, number, number] = [242, 244, 246];
const COLOR_RED: [number, number, number] = [214, 74, 74];
const COLOR_BLUE: [number, number, number] = [67, 105, 214];

export default function GridCanvas({ grid }: GridCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageDataRef = useRef<ImageData | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      return;
    }

    if (!imageDataRef.current) {
      imageDataRef.current = context.createImageData(GRID_WIDTH, GRID_HEIGHT);
    }

    const imageData = imageDataRef.current;
    const pixels = imageData.data;

    for (let i = 0; i < grid.length; i += 1) {
      const offset = i * 4;
      const cell = grid[i];
      const color =
        cell === Cell.Red ? COLOR_RED : cell === Cell.Blue ? COLOR_BLUE : COLOR_EMPTY;

      pixels[offset] = color[0];
      pixels[offset + 1] = color[1];
      pixels[offset + 2] = color[2];
      pixels[offset + 3] = 255;
    }

    context.putImageData(imageData, 0, 0);
  });

  return (
    <section className="panel grid-panel">
      <div className="panel-title-row">
        <h2>Population</h2>
      </div>
      <div className="grid-legend" aria-label="Grid legend">
        <span><i className="legend-dot legend-red" />Red</span>
        <span><i className="legend-dot legend-blue" />Blue</span>
        <span><i className="legend-dot legend-empty" />Empty</span>
      </div>
      <canvas
        ref={canvasRef}
        className="grid-canvas"
        width={GRID_WIDTH}
        height={GRID_HEIGHT}
        aria-label="Schelling simulation grid"
      />
    </section>
  );
}
