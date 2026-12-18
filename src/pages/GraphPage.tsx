
import { Link } from "react-router-dom";

const graphAlgorithms = [
  {
    title: "Breadth First Search",
    shortName: "BFS",
    description:
      "Explore a graph level by level, visiting all neighboring nodes before moving deeper.",
    difficulty: "Beginner",
    complexity: "O(V + E)",
    path: "/graph/bfs",
    tag: "LEVEL ORDER TRAVERSAL",
  },
  {
    title: "Depth First Search",
    shortName: "DFS",
    description:
      "Explore as far as possible along one path before backtracking to discover other nodes.",
    difficulty: "Beginner",
    complexity: "O(V + E)",
    path: "/graph/dfs",
    tag: "DEPTHWISE TRAVERSAL",
  },
];

function GraphPreview({ type }: { type: string }) {
  const nodes = [
    { x: 50, y: 15, label: "A" },
    { x: 25, y: 48, label: "B" },
    { x: 75, y: 48, label: "C" },
    { x: 10, y: 85, label: "D" },
    { x: 40, y: 85, label: "E" },
    { x: 65, y: 85, label: "F" },
    { x: 90, y: 85, label: "G" },
  ];

  const edges = [
    [0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6],
  ];

  return (
    <div className="graph-preview">
      <svg viewBox="0 0 100 105" className="graph-preview-svg">
        {edges.map(([from, to], index) => (
          <line
            key={index}
            x1={nodes[from].x}
            y1={nodes[from].y}
            x2={nodes[to].x}
            y2={nodes[to].y}
            className="graph-edge"
          />
        ))}

        {nodes.map((node, index) => (
          <g key={node.label}>
            <circle
              cx={node.x}
              cy={node.y}
              r="5"
              className={
                type === "BFS"
                  ? index < 3
                    ? "graph-node graph-node-active"
                    : "graph-node"
                  : index === 0 || index === 1 || index === 3
                    ? "graph-node graph-node-active"
                    : "graph-node"
              }
            />
            <text
              x={node.x}
              y={node.y + 1.5}
              textAnchor="middle"
              className="graph-node-label"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
      <span className="graph-preview-caption">
        {type === "BFS" ? "LEVEL BY LEVEL" : "PATH BY PATH"}
      </span>
    </div>
  );
}

export default function GraphPage() {
  return (
    <main className="dashboard graph-page">
      <div className="graph-heading">
        <div className="graph-eyebrow">TRACE / ALGORITHM LIBRARY</div>

        <h1>
          Graph <span>Algorithms</span>
        </h1>

        <p>
          Discover how algorithms navigate connections, explore paths,
          and uncover relationships between nodes.
        </p>
      </div>

      <div className="graph-section-label">
        <span>01</span>
        SELECT AN ALGORITHM
      </div>

      <div className="graph-card-grid">
        {graphAlgorithms.map((algorithm) => (
          <Link
            to={algorithm.path}
            className="graph-algorithm-card"
            key={algorithm.shortName}
          >
            <div className="graph-card-top">
              <span className="graph-card-tag">{algorithm.tag}</span>
              <span className="graph-card-arrow">↗</span>
            </div>

            <GraphPreview type={algorithm.shortName} />

            <div className="graph-card-content">
              <span className="graph-short-name">
                {algorithm.shortName}
              </span>

              <h2>{algorithm.title}</h2>

              <p>{algorithm.description}</p>

              <div className="graph-card-meta">
                <span>{algorithm.difficulty}</span>
                <span>Time: {algorithm.complexity}</span>
              </div>

              <div className="graph-card-action">
                EXPLORE ALGORITHM <span>→</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="graph-bottom-note">
        <span className="graph-status-dot" />
        MORE GRAPH ALGORITHMS COMING SOON
      </div>
    </main>
  );
}

<Link to="/graph/builder" className="graph-algorithm-card">
  <div className="graph-card-top">
    <span className="graph-card-tag">INTERACTIVE GRAPH LAB</span>
    <span className="graph-card-arrow">↗</span>
  </div>

  <div className="graph-card-content">
    <span className="graph-short-name">CUSTOM</span>
    <h2>Custom Graph Builder</h2>
    <p>
      Create your own graph, connect nodes and experiment
      with BFS and DFS traversal.
    </p>
    <div className="graph-card-meta">
      <span>Interactive</span>
      <span>Build your own</span>
    </div>
    <div className="graph-card-action">
      BUILD YOUR GRAPH <span>→</span>
    </div>
  </div>
</Link>