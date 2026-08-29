export default function ModelExplanation(): JSX.Element {
  return (
    <details className="panel model-explanation">
      <summary>How the model works</summary>
      <div className="model-explanation-content">
        <p>
          The model represents red and blue agents living on a grid. Each occupied cell contains one agent,
          while empty cells are available as possible destinations.
        </p>

        <ol>
          <li>
            <strong>Agents observe their neighborhoods.</strong> Each agent examines the eight cells immediately
            surrounding it: above, below, left, right, and the four diagonals.
          </li>
          <li>
            <strong>Agents calculate local similarity.</strong> Each agent calculates the percentage of its occupied
            neighbors that have the same color. Empty neighboring cells are not included.
          </li>
          <li>
            <strong>Agents compare similarity with their threshold.</strong> An agent is happy when its percentage of
            similar neighbors is equal to or greater than its threshold. An agent with no occupied neighbors is
            considered happy.
          </li>
          <li>
            <strong>Unhappy agents move.</strong> Every agent that does not meet its threshold is marked to move and is
            assigned a randomly selected empty cell.
          </li>
          <li>
            <strong>Moves occur simultaneously.</strong> All decisions use the same pre-movement grid. Moves are then
            applied together, so one move cannot affect another agent's decision during that step.
          </li>
        </ol>

        <p>
          The process continues until every agent is happy or the simulation reaches the maximum number of steps.
        </p>

        <h3>Measures</h3>
        <dl>
          <div>
            <dt>Happy</dt>
            <dd>The percentage of agents whose local similarity meets or exceeds their threshold.</dd>
          </div>
          <div>
            <dt>Mean similar</dt>
            <dd>The average percentage of same-color occupied neighbors across all agents.</dd>
          </div>
        </dl>

        <p className="explanation-takeaway">
          Relatively modest local preferences can generate noticeable population-level segregation, even though no
          agent is explicitly trying to create a segregated overall pattern.
        </p>
      </div>
    </details>
  );
}
