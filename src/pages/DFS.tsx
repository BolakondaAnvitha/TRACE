
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  dfsPythonCode,
  generateDFSSteps,
} from "../algorithms/graph/DFS";
import type { Graph } from "../algorithms/graph/BFS";

const defaultGraph: Graph = {
  A: ["B", "C"],
  B: ["D", "E"],
  C: ["F", "G"],
  D: [],
  E: [],
  F: [],
  G: [],
};

const graphToConnections = (graph: Graph) =>
  Object.entries(graph)
    .flatMap(([from, neighbors]) =>
      neighbors
        .filter((to) => from < to)
        .map((to) => `${from}-${to}`)
    )
    .join(", ");

const keywordExplanations: Record<string, string> = {
  def: "Defines a reusable function in Python.",
  dfs: "The function name for Depth First Search.",
  graph: "Stores the nodes and their connections.",
  start: "The node where the traversal begins.",
  visited: "A set that remembers which nodes have already been explored.",
  set: "Creates a collection of unique values.",
  stack: "A Last In, First Out (LIFO) structure. The last item added is removed first.",
  while: "Repeats a block of code while its condition remains true.",
  node: "The current graph node being processed.",
  pop: "Removes and returns the last item from a list. Here, it removes the top of the stack.",
  if: "Runs a block of code only when its condition is true.",
  not: "Reverses a Boolean condition. 'not visited' means the node has not been visited.",
  in: "Checks whether a value exists in a collection.",
  add: "Adds an item to a set.",
  for: "Repeats a block of code for each item in a collection.",
  neighbor: "A node directly connected to the current node.",
  reversed: "Returns an iterator that visits items in reverse order.",
  append: "Adds an item to the end of a list. Here, it pushes a node onto the stack.",
};

const lineDescriptions: Record<number, string> = {
  1: "Define the DFS function. It receives the graph and the starting node.",
  2: "Create an empty set to remember which nodes have been visited.",
  3: "Create a stack and place the starting node inside it.",
  5: "Continue exploring while the stack contains nodes.",
  6: "Remove the top node from the stack. LIFO means Last In, First Out.",
  8: "Check whether this node has already been visited.",
  9: "Mark the current node as visited.",
  11: "Go through the current node's neighbors in reverse order.",
  12: "Check whether each neighbor has already been visited.",
  13: "Push an unvisited neighbor onto the stack.",
};

const keywordPattern =
  /(reversed|neighbor|visited|append|graph|start|stack|node|while|False|True|def|dfs|set|pop|if|not|in|add|for)/g;

export default function DFSPage() {
  const [customGraph, setCustomGraph] = useState<Graph>(defaultGraph);

  const [nodeInput, setNodeInput] = useState(
    Object.keys(defaultGraph).join(", ")
  );

  const [connectionInput, setConnectionInput] = useState(
    graphToConnections(defaultGraph)
  );

  const [startNode, setStartNode] = useState("A");
  const [inputError, setInputError] = useState("");

  const steps = useMemo(
    () => generateDFSSteps(customGraph, startNode),
    [customGraph, startNode]
  );

  const nodes = useMemo(() => {
    const ids = Object.keys(customGraph);
    const centerX = 300;
    const centerY = 155;
    const radius = Math.min(115, 40 + ids.length * 8);

    return ids.map((id, index) => {
      const angle =
        (2 * Math.PI * index) / Math.max(ids.length, 1) -
        Math.PI / 2;

      return {
        id,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });
  }, [customGraph]);

  const edges = useMemo(() => {
    const result: [string, string][] = [];

    Object.entries(customGraph).forEach(([from, neighbors]) => {
      neighbors.forEach((to) => {
        if (from < to) result.push([from, to]);
      });
    });

    return result;
  }, [customGraph]);

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);

  const currentStep = steps[stepIndex];
  const activeLine = selectedLine ?? currentStep.line;

  // Validate the inputs and create a new graph
  const handleRunVisualization = () => {
    const nodeNames = nodeInput
      .split(",")
      .map((node) => node.trim())
      .filter(Boolean);

    if (nodeNames.length === 0) {
      setInputError("Please enter at least one node.");
      return;
    }

    if (nodeNames.length > 20) {
      setInputError("You can create a maximum of 20 nodes.");
      return;
    }

    if (new Set(nodeNames).size !== nodeNames.length) {
      setInputError("Node names must be unique.");
      return;
    }

    if (nodeNames.some((node) => !/^[A-Za-z0-9_]+$/.test(node))) {
      setInputError("Use letters, numbers or underscores for node names.");
      return;
    }

    const newGraph: Graph = {};

    nodeNames.forEach((node) => {
      newGraph[node] = [];
    });

    const connections = connectionInput
      .split(",")
      .map((connection) => connection.trim())
      .filter(Boolean);

    const usedConnections = new Set<string>();

    for (const connection of connections) {
      const parts = connection.split("-").map((part) => part.trim());

      if (parts.length !== 2 || !parts[0] || !parts[1]) {
        setInputError(
          `Invalid connection "${connection}". Use the format A-B.`
        );
        return;
      }

      const [first, second] = parts;

      if (!newGraph[first] || !newGraph[second]) {
        setInputError(
          `Connection "${connection}" uses a node that is not in your node list.`
        );
        return;
      }

      if (first === second) {
        setInputError("A node cannot connect to itself.");
        return;
      }

      const connectionKey = [first, second].sort().join("-");

      if (usedConnections.has(connectionKey)) {
        setInputError(`Connection ${connection} is repeated.`);
        return;
      }

      usedConnections.add(connectionKey);

      // Create an undirected connection
      newGraph[first].push(second);
      newGraph[second].push(first);
    }

    const selectedStart = startNode.trim();

    if (!newGraph[selectedStart]) {
      setInputError("The start node must exist in your node list.");
      return;
    }

    // Apply the graph and restart DFS
    setIsPlaying(false);
    setCustomGraph(newGraph);
    setStepIndex(0);
    setSelectedLine(null);
    setSelectedKeyword(null);
    setInputError("");
  };

  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      setStepIndex((previous) => {
        if (previous >= steps.length - 1) {
          setIsPlaying(false);
          return previous;
        }

        return previous + 1;
      });
    }, 1200);

    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  const goNext = () => {
    setIsPlaying(false);
    setStepIndex((previous) =>
      Math.min(previous + 1, steps.length - 1)
    );
    setSelectedLine(null);
    setSelectedKeyword(null);
  };

  const goPrevious = () => {
    setIsPlaying(false);
    setStepIndex((previous) => Math.max(previous - 1, 0));
    setSelectedLine(null);
    setSelectedKeyword(null);
  };

  const reset = () => {
    setIsPlaying(false);
    setStepIndex(0);
    setSelectedLine(null);
    setSelectedKeyword(null);
  };

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }

    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
    }

    setSelectedLine(null);
    setSelectedKeyword(null);
    setIsPlaying(true);
  };

  const selectCodeLine = (lineNumber: number) => {
    setSelectedLine(lineNumber);
    setSelectedKeyword(null);
    setIsPlaying(false);

    const matchingStep = steps.findIndex(
      (step) => step.line === lineNumber
    );

    if (matchingStep !== -1) {
      setStepIndex(matchingStep);
    }
  };

  const isVisited = (id: string) =>
    currentStep.visited.includes(id);

  const isInStack = (id: string) =>
    currentStep.stack.includes(id);

  const isCurrent = (id: string) =>
    currentStep.currentNode === id;

  return (
    <main className="dashboard dfs-page">
      <div className="dfs-topbar">
        <Link to="/graph" className="dfs-back-link">
          ← Graph Algorithms
        </Link>
        <span className="dfs-topbar-label">TRACE / DFS WORKSPACE</span>
      </div>

      <section className="dfs-heading">
        <div className="dfs-eyebrow">GRAPH TRAVERSAL / 02</div>
        <h1>
          Depth First <span>Search</span>
        </h1>
        <p>
          Explore one path as deeply as possible before backtracking.
          Watch how the stack controls the traversal.
        </p>
      </section>

      <section className="dfs-info-strip">
        <div>
          <span>ALGORITHM</span>
          <strong>DFS</strong>
        </div>
        <div>
          <span>DATA STRUCTURE</span>
          <strong>Stack (LIFO)</strong>
        </div>
        <div>
          <span>TIME COMPLEXITY</span>
          <strong>O(V + E)</strong>
        </div>
        <div>
          <span>SPACE COMPLEXITY</span>
          <strong>O(V)</strong>
        </div>
      </section>

      {/* CUSTOM GRAPH INPUT */}
      <section className="dfs-customize-panel">
        <div className="dfs-customize-heading">
          <span>GRAPH LAB / CUSTOM INPUT</span>
          <h2>Customize Your Graph</h2>
          <p>Build your own graph and watch DFS explore it.</p>
        </div>

        <div className="dfs-customize-fields">
          <div className="dfs-input-field">
            <label htmlFor="dfs-node-input">NODE NAMES</label>
            <input
              id="dfs-node-input"
              type="text"
              value={nodeInput}
              onChange={(event) => setNodeInput(event.target.value)}
              placeholder="A, B, C, D"
            />
            <small>Separate node names with commas.</small>
          </div>

          <div className="dfs-input-field">
            <label htmlFor="dfs-connection-input">CONNECTIONS</label>
            <input
              id="dfs-connection-input"
              type="text"
              value={connectionInput}
              onChange={(event) =>
                setConnectionInput(event.target.value)
              }
              placeholder="A-B, A-C, B-D"
            />
            <small>Example: A-B connects A to B.</small>
          </div>

          <div className="dfs-input-field">
            <label htmlFor="dfs-start-input">START NODE</label>
            <input
              id="dfs-start-input"
              type="text"
              value={startNode}
              onChange={(event) => setStartNode(event.target.value)}
              placeholder="A"
            />
            <small>Choose where DFS begins.</small>
          </div>

          <button
            type="button"
            className="dfs-run-button"
            onClick={handleRunVisualization}
          >
            Run Visualization →
          </button>
        </div>

        {inputError && (
          <p className="dfs-input-error">{inputError}</p>
        )}
      </section>

      <section className="dfs-workspace-grid">
        <div className="dfs-code-panel">
          <div className="dfs-panel-heading">
            <div>
              <span className="dfs-panel-dot" />
              PYTHON IMPLEMENTATION
            </div>
            <span>dfs.py</span>
          </div>

          <div className="dfs-code-list">
            {dfsPythonCode.map((code, index) => {
              const lineNumber = index + 1;
              const isActive = activeLine === lineNumber;

              return (
                <button
                  key={lineNumber}
                  className={`dfs-code-line ${isActive ? "active" : ""}`}
                  onClick={() => selectCodeLine(lineNumber)}
                >
                  <span className="dfs-line-number">{lineNumber}</span>
                  <code>
                    {code.split(keywordPattern).map((token, tokenIndex) => {
                      const explanation = keywordExplanations[token];

                      return explanation ? (
                        <span
                          key={tokenIndex}
                          className={`dfs-keyword ${
                            selectedKeyword === token ? "selected" : ""
                          }`}
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelectedKeyword(token);
                            setSelectedLine(null);
                            setIsPlaying(false);
                          }}
                          title={`Explain ${token}`}
                        >
                          {token}
                        </span>
                      ) : (
                        <span key={tokenIndex}>{token}</span>
                      );
                    })}
                  </code>
                </button>
              );
            })}
          </div>

          <div className="dfs-code-hint">
            CLICK A LINE OR HIGHLIGHTED KEYWORD TO EXPLORE
          </div>

          <div className="dfs-keyword-panel">
            <span className="dfs-keyword-label">CODE KEYWORD EXPLORER</span>

            {selectedKeyword ? (
              <>
                <h3>{selectedKeyword}</h3>
                <p>{keywordExplanations[selectedKeyword]}</p>
              </>
            ) : (
              <p>Click a highlighted keyword to understand what it does.</p>
            )}
          </div>
        </div>

        <div className="dfs-visual-panel">
          <div className="dfs-panel-heading">
            <div>
              <span className="dfs-panel-dot" />
              GRAPH VISUALIZATION
            </div>
            <span>START: {startNode}</span>
          </div>

          <div className="dfs-graph-canvas">
            <svg viewBox="0 0 600 310" className="dfs-graph-svg">
              {edges.map(([from, to]) => {
                const start = nodes.find((node) => node.id === from)!;
                const end = nodes.find((node) => node.id === to)!;

                const edgeIsActive =
                  currentStep.activeEdge?.[0] === from &&
                  currentStep.activeEdge?.[1] === to;

                return (
                  <line
                    key={`${from}-${to}`}
                    x1={start.x}
                    y1={start.y}
                    x2={end.x}
                    y2={end.y}
                    className={`dfs-edge ${
                      edgeIsActive ? "dfs-edge-active" : ""
                    }`}
                  />
                );
              })}

              {nodes.map((node) => {
                const visited = isVisited(node.id);
                const queued = isInStack(node.id);
                const current = isCurrent(node.id);

                return (
                  <g key={node.id}>
                    {current && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="30"
                        className="dfs-node-glow"
                      />
                    )}

                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="23"
                      className={[
                        "dfs-node",
                        visited ? "visited" : "",
                        queued ? "queued" : "",
                        current ? "current" : "",
                      ].join(" ")}
                    />

                    <text
                      x={node.x}
                      y={node.y + 5}
                      textAnchor="middle"
                      className={`dfs-node-text ${current ? "current" : ""}`}
                    >
                      {node.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="dfs-legend">
            <span><i className="dfs-legend-visited" /> Visited</span>
            <span><i className="dfs-legend-stack" /> In stack</span>
            <span><i className="dfs-legend-current" /> Current node</span>
            <span><i className="dfs-legend-unvisited" /> Unvisited</span>
          </div>

          <div className="dfs-stack-section">
            <div className="dfs-stack-heading">
              <span>STACK</span>
              <small>TOP → BOTTOM</small>
            </div>

            <div className="dfs-stack-items">
              {currentStep.stack.length > 0 ? (
                [...currentStep.stack].reverse().map((item, index) => (
                  <div
                    className="dfs-stack-item"
                    key={`${item}-${index}`}
                  >
                    {item}
                  </div>
                ))
              ) : (
                <span className="dfs-empty-stack">Stack is empty</span>
              )}
            </div>
          </div>

          <div className="dfs-visited-section">
            <span>VISITED NODES</span>
            <div className="dfs-visited-items">
              {currentStep.visited.length > 0 ? (
                currentStep.visited.map((item) => (
                  <span key={item}>{item}</span>
                ))
              ) : (
                <small>No nodes visited yet</small>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="dfs-controls">
        <div className="dfs-step-count">
          STEP <strong>{stepIndex + 1}</strong> / {steps.length}
        </div>

        <div className="dfs-control-buttons">
          <button onClick={reset}>↺ Reset</button>
          <button onClick={goPrevious} disabled={stepIndex === 0}>
            ← Previous
          </button>
          <button className="dfs-play-button" onClick={togglePlay}>
            {isPlaying ? "Ⅱ Pause" : "▶ Play"}
          </button>
          <button
            onClick={goNext}
            disabled={stepIndex === steps.length - 1}
          >
            Next →
          </button>
        </div>
      </section>

      <section className="dfs-explanation">
        <div className="dfs-explanation-title">
          <span>STEP EXPLANATION</span>
          <span className="dfs-action-tag">
            {currentStep.action.toUpperCase()}
          </span>
        </div>

        <h3>
          {currentStep.action === "done"
            ? "Traversal complete!"
            : currentStep.action === "push"
              ? "Adding to the stack"
              : currentStep.action === "pop"
                ? "Taking the top node"
                : currentStep.action === "visit"
                  ? "Node visited"
                  : currentStep.action === "skip"
                    ? "Already visited"
                    : "Getting started"}
        </h3>

        <p>
          {selectedLine !== null
            ? lineDescriptions[selectedLine] ??
              "This line is part of the DFS implementation."
            : currentStep.explanation}
        </p>

        <div className="dfs-current-state">
          <div>
            <span>CURRENT NODE</span>
            <strong>{currentStep.currentNode ?? "—"}</strong>
          </div>
          <div>
            <span>VISITED COUNT</span>
            <strong>{currentStep.visited.length}</strong>
          </div>
          <div>
            <span>STACK SIZE</span>
            <strong>{currentStep.stack.length}</strong>
          </div>
        </div>
      </section>

      <section className="dfs-complexity">
        <h3>Understanding the complexity</h3>
        <div className="dfs-complexity-grid">
          <div>
            <span>TIME</span>
            <strong>O(V + E)</strong>
            <p>Each vertex and edge is explored at most once.</p>
          </div>
          <div>
            <span>SPACE</span>
            <strong>O(V)</strong>
            <p>The visited set and stack can store up to V vertices.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
