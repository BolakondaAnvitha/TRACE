
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Graph } from "../algorithms/graph/BFS";

const STORAGE_KEY = "trace-custom-graph";

const defaultGraph: Graph = {
  A: ["B", "C"],
  B: ["A", "D"],
  C: ["A"],
  D: ["B"],
};

function getStoredGraph(): Graph {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as Graph : defaultGraph;
  } catch {
    return defaultGraph;
  }
}

function getNextLabel(graph: Graph): string {
  for (let i = 0; i < 26; i++) {
    const label = String.fromCharCode(65 + i);
    if (!graph[label]) return label;
  }

  return `N${Object.keys(graph).length + 1}`;
}

export default function GraphBuilder() {
  const [graph, setGraph] = useState<Graph>(getStoredGraph);
  const [startNode, setStartNode] = useState("A");
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [message, setMessage] = useState("Your graph is ready to edit.");

  const nodeNames = Object.keys(graph);

  const edges = useMemo(() => {
    const result: [string, string][] = [];

    Object.entries(graph).forEach(([from, neighbors]) => {
      neighbors.forEach((to) => {
        if (from < to) result.push([from, to]);
      });
    });

    return result;
  }, [graph]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(graph));
  }, [graph]);

  useEffect(() => {
    if (!graph[startNode] && nodeNames.length > 0) {
      setStartNode(nodeNames[0]);
    }
  }, [graph, startNode, nodeNames]);

  const positions = useMemo(() => {
    const centerX = 300;
    const centerY = 165;
    const radius = Math.min(125, 45 + nodeNames.length * 9);

    return nodeNames.map((id, index) => {
      const angle =
        (2 * Math.PI * index) / Math.max(nodeNames.length, 1) -
        Math.PI / 2;

      return {
        id,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });
  }, [nodeNames.join(",")]);

  const addNode = () => {
    if (nodeNames.length >= 20) {
      setMessage("Maximum of 20 nodes reached.");
      return;
    }

    const label = getNextLabel(graph);

    setGraph((previous) => ({
      ...previous,
      [label]: [],
    }));

    setMessage(`Node ${label} added.`);
    setSelectedNode(null);
  };

  const connectNodes = (first: string, second: string) => {
    if (first === second) {
      setMessage("A node cannot connect to itself.");
      return;
    }

    if (graph[first].includes(second)) {
      setMessage(`${first} and ${second} are already connected.`);
      return;
    }

    setGraph((previous) => ({
      ...previous,
      [first]: [...previous[first], second],
      [second]: [...previous[second], first],
    }));

    setMessage(`Connected ${first} and ${second}.`);
  };

  const handleNodeClick = (id: string) => {
    if (!selectedNode) {
      setSelectedNode(id);
      setMessage(`Node ${id} selected. Choose another node to connect.`);
      return;
    }

    if (selectedNode === id) {
      setSelectedNode(null);
      setMessage("Selection cancelled.");
      return;
    }

    connectNodes(selectedNode, id);
    setSelectedNode(null);
  };

  const removeEdge = (first: string, second: string) => {
    setGraph((previous) => ({
      ...previous,
      [first]: previous[first].filter((node) => node !== second),
      [second]: previous[second].filter((node) => node !== first),
    }));

    setMessage(`Connection ${first} — ${second} removed.`);
  };

  const removeNode = (id: string) => {
    setGraph((previous) => {
      const updated: Graph = {};

      Object.entries(previous).forEach(([node, neighbors]) => {
        if (node !== id) {
          updated[node] = neighbors.filter((neighbor) => neighbor !== id);
        }
      });

      return updated;
    });

    setSelectedNode(null);
    setMessage(`Node ${id} removed.`);
  };

  const resetGraph = () => {
    setGraph({ A: [], B: [], C: [], D: [] });
    setStartNode("A");
    setSelectedNode(null);
    setMessage("A fresh graph has been created.");
  };

  const findPosition = (id: string) =>
    positions.find((node) => node.id === id);

  return (
    <main className="dashboard builder-page">
      <div className="builder-topbar">
        <Link to="/graph" className="builder-back-link">
          ← Graph Algorithms
        </Link>
        <span>TRACE / CUSTOM GRAPH BUILDER</span>
      </div>

      <section className="builder-heading">
        <div className="builder-eyebrow">GRAPH LAB / EXPERIMENT 01</div>
        <h1>
          Build Your <span>Graph</span>
        </h1>
        <p>
          Create nodes, connect relationships and prepare your own
          graph for algorithm visualization.
        </p>
      </section>

      <section className="builder-stats">
        <div>
          <span>NODES</span>
          <strong>{nodeNames.length}</strong>
        </div>
        <div>
          <span>CONNECTIONS</span>
          <strong>{edges.length}</strong>
        </div>
        <div>
          <span>START NODE</span>
          <strong>{startNode}</strong>
        </div>
      </section>

      <section className="builder-layout">
        <div className="builder-canvas-panel">
          <div className="builder-panel-heading">
            <span>GRAPH CANVAS</span>
            <span>INTERACTIVE</span>
          </div>

          <div className="builder-canvas">
            <svg viewBox="0 0 600 330" className="builder-svg">
              {edges.map(([from, to]) => {
                const first = findPosition(from);
                const second = findPosition(to);

                if (!first || !second) return null;

                return (
                  <line
                    key={`${from}-${to}`}
                    x1={first.x}
                    y1={first.y}
                    x2={second.x}
                    y2={second.y}
                    className="builder-edge"
                  />
                );
              })}

              {positions.map((node) => (
                <g
                  key={node.id}
                  className="builder-node-group"
                  onClick={() => handleNodeClick(node.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      handleNodeClick(node.id);
                    }
                  }}
                >
                  {(selectedNode === node.id || startNode === node.id) && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="29"
                      className="builder-node-glow"
                    />
                  )}

                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="22"
                    className={`builder-node ${
                      selectedNode === node.id ? "selected" : ""
                    } ${startNode === node.id ? "start" : ""}`}
                  />

                  <text
                    x={node.x}
                    y={node.y + 5}
                    textAnchor="middle"
                    className="builder-node-label"
                  >
                    {node.id}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <p className="builder-status">{message}</p>

          <div className="builder-legend">
            <span><i className="builder-legend-start" /> Start node</span>
            <span><i className="builder-legend-selected" /> Selected node</span>
            <span><i className="builder-legend-normal" /> Other nodes</span>
          </div>
        </div>

        <aside className="builder-tools-panel">
          <div className="builder-panel-heading">
            <span>GRAPH CONTROLS</span>
          </div>

          <button className="builder-primary-button" onClick={addNode}>
            + Add Node
          </button>

          <div className="builder-instruction">
            <span>01 / CREATE CONNECTIONS</span>
            <p>
              Click one node, then click another node to connect them.
              Connections are bidirectional.
            </p>
          </div>

          <div className="builder-instruction">
            <span>02 / START NODE</span>
            <p>Choose where your traversal should begin.</p>

            <select
              value={startNode}
              onChange={(event) => {
                setStartNode(event.target.value);
                localStorage.setItem("trace-start-node", event.target.value);
              }}
            >
              {nodeNames.map((node) => (
                <option key={node} value={node}>{node}</option>
              ))}
            </select>
          </div>

          <div className="builder-instruction">
            <span>03 / REMOVE NODE</span>
            <div className="builder-node-list">
              {nodeNames.map((node) => (
                <button
                  key={node}
                  onClick={() => removeNode(node)}
                  title={`Remove node ${node}`}
                >
                  {node} <span>×</span>
                </button>
              ))}
            </div>
          </div>

          <button className="builder-reset-button" onClick={() => {
            localStorage.setItem("trace-start-node", "A");
            resetGraph();
          }}>
            ↺ Reset Graph
          </button>
        </aside>
      </section>

      <section className="builder-connections">
        <div className="builder-panel-heading">
          <span>CONNECTION LIST</span>
          <span>{edges.length} EDGES</span>
        </div>

        {edges.length > 0 ? (
          <div className="builder-edge-list">
            {edges.map(([first, second]) => (
              <div key={`${first}-${second}`}>
                <span>{first} — {second}</span>
                <button onClick={() => removeEdge(first, second)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="builder-empty">No connections yet. Select two nodes.</p>
        )}
      </section>

      <div className="builder-footer">
        <span>YOUR GRAPH IS SAVED AUTOMATICALLY</span>
        <div>
          <Link to="/graph/bfs">EXPLORE WITH BFS →</Link>
          <Link to="/graph/dfs">EXPLORE WITH DFS →</Link>
        </div>
      </div>
    </main>
  );
}
