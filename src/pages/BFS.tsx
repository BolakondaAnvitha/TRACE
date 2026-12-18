
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  bfsPythonCode,
  generateBFSSteps,
  graph as defaultGraph,
  type Graph,
} from "../algorithms/graph/BFS";

const lineDescriptions: Record<number, string> = {
  1: "Import deque, a queue structure that lets us efficiently remove items from the front.",
  3: "Define the BFS function. It receives the graph and the starting node.",
  4: "Create an empty set to keep track of nodes we have visited.",
  5: "Create a queue and place the starting node inside it.",
  7: "Continue while the queue contains nodes waiting to be explored.",
  8: "Remove the first node from the queue. FIFO means First In, First Out.",
  10: "Check whether this node has already been visited.",
  11: "Mark the current node as visited.",
  13: "Go through each neighbor connected to the current node.",
  14: "Check whether the neighbor has already been visited.",
  15: "Add an unvisited neighbor to the back of the queue.",
};

const graphToConnections = (graph: Graph) =>
  Object.entries(graph)
    .flatMap(([from, neighbors]) =>
      neighbors
        .filter((to) => from < to)
        .map((to) => `${from}-${to}`)
    )
    .join(", ");

const getInitialGraph = (): Graph => {
  try {
    const saved = localStorage.getItem("trace-custom-graph");
    if (saved) {
      const parsed = JSON.parse(saved) as Graph;
      if (
        parsed &&
        typeof parsed === "object" &&
        Object.keys(parsed).length > 0
      ) {
        return parsed;
      }
    }
  } catch {
    // Use the default graph if saved data is invalid.
  }

  return defaultGraph;
};

export default function BFSPage() {
  const [customGraph, setCustomGraph] = useState<Graph>(
    getInitialGraph
  );

  const [nodeInput, setNodeInput] = useState(
    Object.keys(customGraph).join(", ")
  );

  const [connectionInput, setConnectionInput] = useState(
    graphToConnections(customGraph)
  );

  const [startNode, setStartNode] = useState(() => {
    const savedStart = localStorage.getItem("trace-start-node");
    return savedStart && customGraph[savedStart]
      ? savedStart
      : Object.keys(customGraph)[0] ?? "A";
  });

  const [inputError, setInputError] = useState("");

  const steps = useMemo(
    () => generateBFSSteps(startNode, customGraph),
    [startNode, customGraph]
  );

  const safeSteps = steps.length > 0 ? steps : generateBFSSteps(
    Object.keys(defaultGraph)[0],
    defaultGraph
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

  const currentStep = safeSteps[
    Math.min(stepIndex, safeSteps.length - 1)
  ];

  const activeLine = selectedLine ?? currentStep.line;

  // Customize and validate the graph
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

    if (
      nodeNames.some(
        (node) => !/^[A-Za-z0-9_]+$/.test(node)
      )
    ) {
      setInputError(
        "Use letters, numbers or underscores for node names."
      );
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

    const seenConnections = new Set<string>();

    for (const connection of connections) {
      const parts = connection
        .split("-")
        .map((part) => part.trim());

      if (
        parts.length !== 2 ||
        !parts[0] ||
        !parts[1]
      ) {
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

      if (seenConnections.has(connectionKey)) {
        setInputError(
          `Connection ${connection} is repeated.`
        );
        return;
      }

      seenConnections.add(connectionKey);

      // Create an undirected connection.
      newGraph[first].push(second);
      newGraph[second].push(first);
    }

    const selectedStart = startNode.trim();

    if (!newGraph[selectedStart]) {
      setInputError(
        "The start node must exist in your node list."
      );
      return;
    }

    // Apply the new graph.
    setIsPlaying(false);
    setCustomGraph(newGraph);
    setStepIndex(0);
    setSelectedLine(null);
    setSelectedKeyword(null);
    setInputError("");

    // Save graph and starting node for other graph workspaces.
    localStorage.setItem(
      "trace-custom-graph",
      JSON.stringify(newGraph)
    );

    localStorage.setItem(
      "trace-start-node",
      selectedStart
    );
  };

  const resetGraph = () => {
    setIsPlaying(false);
    setCustomGraph(defaultGraph);
    setNodeInput(Object.keys(defaultGraph).join(", "));
    setConnectionInput(graphToConnections(defaultGraph));
    setStartNode("A");
    setStepIndex(0);
    setSelectedLine(null);
    setSelectedKeyword(null);
    setInputError("");

    localStorage.setItem(
      "trace-custom-graph",
      JSON.stringify(defaultGraph)
    );

    localStorage.setItem("trace-start-node", "A");
  };

  // Automatically play BFS steps.
  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      setStepIndex((previous) => {
        if (previous >= safeSteps.length - 1) {
          setIsPlaying(false);
          return previous;
        }

        return previous + 1;
      });
    }, 1200);

    return () => window.clearInterval(timer);
  }, [isPlaying, safeSteps.length]);

  const goNext = () => {
    setIsPlaying(false);
    setStepIndex((previous) =>
      Math.min(previous + 1, safeSteps.length - 1)
    );
    setSelectedLine(null);
  };

  const goPrevious = () => {
    setIsPlaying(false);
    setStepIndex((previous) =>
      Math.max(previous - 1, 0)
    );
    setSelectedLine(null);
  };

  const reset = () => {
    setIsPlaying(false);
    setStepIndex(0);
    setSelectedLine(null);
  };

  const togglePlay = () => {
    if (stepIndex >= safeSteps.length - 1) {
      setStepIndex(0);
    }

    setSelectedLine(null);
    setIsPlaying((previous) => !previous);
  };

  const selectCodeLine = (lineNumber: number) => {
    setSelectedLine(lineNumber);
    setIsPlaying(false);

    const matchingStep = safeSteps.findIndex(
      (step) => step.line === lineNumber
    );

    if (matchingStep !== -1) {
      setStepIndex(matchingStep);
    }
  };

  const isVisited = (id: string) =>
    currentStep.visited.includes(id);

  const isInQueue = (id: string) =>
    currentStep.queue.includes(id);

  const isCurrent = (id: string) =>
    currentStep.currentNode === id;

  const bfsKeywordExplanations: Record<string, string> = {
    from: "Used to import a specific module or object from another module.",
    import: "Brings functionality from another Python module into our program.",
    collections: "A Python module containing specialized container data types.",
    deque: "A double-ended queue. It allows efficient insertion and removal from both ends.",
    def: "Defines a function that we can call later.",
    bfs: "The function name for Breadth First Search.",
    graph: "Stores nodes and their connections using an adjacency list.",
    start: "The node from which BFS begins.",
    set: "Creates a collection that stores unique values without duplicates.",
    visited: "Keeps track of nodes that have already been explored.",
    queue: "Stores nodes waiting to be explored. BFS uses FIFO order.",
    while: "Repeats a block of code as long as its condition is true.",
    True: "A Boolean value meaning the condition is always true.",
    popleft: "Removes and returns the first element from the deque.",
    if: "Executes a block only when its condition is true.",
    not: "Reverses a Boolean condition. 'not visited' means not yet visited.",
    in: "Checks whether an element exists inside a collection.",
    add: "Adds an element to a set.",
    for: "Repeats code for each item in a collection.",
    neighbor: "A node directly connected to the current node.",
    append: "Adds an element to the end of the queue.",
  };

  return (
    <main className="dashboard bfs-page">
      <div className="bfs-topbar">
        <Link to="/graph" className="bfs-back-link">
          ← Graph Algorithms
        </Link>
        <span className="bfs-topbar-label">
          TRACE / BFS WORKSPACE
        </span>
      </div>

      <section className="bfs-heading">
        <div className="bfs-eyebrow">
          GRAPH TRAVERSAL / 01
        </div>
        <h1>
          Breadth First <span>Search</span>
        </h1>
        <p>
          Explore a graph level by level. Watch how the queue decides
          which node gets visited next.
        </p>
      </section>

      <section className="bfs-info-strip">
        <div>
          <span>ALGORITHM</span>
          <strong>BFS</strong>
        </div>
        <div>
          <span>DATA STRUCTURE</span>
          <strong>Queue (FIFO)</strong>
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
      <section className="bfs-custom-panel">
        <div className="bfs-custom-heading">
          <div>
            <span className="bfs-eyebrow">
              GRAPH LAB / CUSTOM INPUT
            </span>
            <h2>Customize Your Graph</h2>
            <p>
              Build your own graph and watch BFS explore it.
            </p>
          </div>
          <button
            type="button"
            className="bfs-reset-graph"
            onClick={resetGraph}
          >
            ↺ Reset Graph
          </button>
        </div>

        <div className="bfs-custom-fields">
          <div className="bfs-custom-field">
            <label htmlFor="bfs-nodes">NODE NAMES</label>
            <input
              id="bfs-nodes"
              type="text"
              value={nodeInput}
              onChange={(e) => setNodeInput(e.target.value)}
              placeholder="A, B, C, D"
            />
            <small>
              Separate node names with commas.
            </small>
          </div>

          <div className="bfs-custom-field">
            <label htmlFor="bfs-connections">
              CONNECTIONS
            </label>
            <input
              id="bfs-connections"
              type="text"
              value={connectionInput}
              onChange={(e) =>
                setConnectionInput(e.target.value)
              }
              placeholder="A-B, A-C, B-D"
            />
            <small>
              Example: A-B connects A and B.
            </small>
          </div>

          <div className="bfs-custom-field">
            <label htmlFor="bfs-start-node">
              START NODE
            </label>
            <input
              id="bfs-start-node"
              type="text"
              value={startNode}
              onChange={(e) =>
                setStartNode(e.target.value)
              }
              placeholder="A"
            />
            <small>
              Choose a node from your graph.
            </small>
          </div>

          <button
            type="button"
            className="bfs-run-graph"
            onClick={handleRunVisualization}
          >
            Run Visualization →
          </button>
        </div>

        {inputError && (
          <p className="bfs-input-error">{inputError}</p>
        )}

        <div className="bfs-custom-example">
          <span>EXAMPLE INPUT</span>
          <code>
            Nodes: A, B, C, D
          </code>
          <code>
            Connections: A-B, A-C, B-D
          </code>
        </div>
      </section>

      <section className="bfs-workspace-grid">
        {/* CODE PANEL */}
        <div className="bfs-code-panel">
          <div className="bfs-panel-heading">
            <div>
              <span className="bfs-panel-dot" />
              PYTHON IMPLEMENTATION
            </div>
            <span>bfs.py</span>
          </div>

          <div className="bfs-code-list">
            {bfsPythonCode.map((code, index) => {
              const lineNumber = index + 1;
              const isActive = activeLine === lineNumber;

              return (
                <button
                  key={lineNumber}
                  className={`bfs-code-line ${
                    isActive ? "active" : ""
                  }`}
                  onClick={() => selectCodeLine(lineNumber)}
                >
                  <span className="bfs-line-number">
                    {lineNumber}
                  </span>

                  <code>
                    {code.split(
                      /(collections|neighbor|visited|append|popleft|queue|graph|start|deque|import|from|while|True|False|def|if|not|in|for|set|add|bfs)/g
                    ).map((token, tokenIndex) => {
                      const explanation =
                        bfsKeywordExplanations[token];

                      return explanation ? (
                        <span
                          key={tokenIndex}
                          className={`bfs-keyword ${
                            selectedKeyword === token
                              ? "selected"
                              : ""
                          }`}
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelectedKeyword(token);
                            setSelectedLine(null);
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

          <div className="bfs-code-hint">
            CLICK ANY LINE TO EXPLORE ITS EXECUTION
          </div>

          <div className="bfs-keyword-panel">
            <span className="bfs-keyword-label">
              CODE KEYWORD EXPLORER
            </span>

            {selectedKeyword ? (
              <>
                <h3>{selectedKeyword}</h3>
                <p>
                  {bfsKeywordExplanations[selectedKeyword]}
                </p>
              </>
            ) : (
              <p>
                Click any highlighted keyword in the code to
                understand it.
              </p>
            )}
          </div>
        </div>

        {/* GRAPH VISUALIZATION */}
        <div className="bfs-visual-panel">
          <div className="bfs-panel-heading">
            <div>
              <span className="bfs-panel-dot" />
              GRAPH VISUALIZATION
            </div>
            <span>START: {startNode}</span>
          </div>

          <div className="bfs-graph-canvas">
            <svg
              viewBox="0 0 600 310"
              className="bfs-graph-svg"
            >
              {edges.map(([from, to]) => {
                const start = nodes.find(
                  (node) => node.id === from
                )!;

                const end = nodes.find(
                  (node) => node.id === to
                )!;

                const edgeIsActive =
                  (currentStep.activeEdge?.[0] === from &&
                    currentStep.activeEdge?.[1] === to) ||
                  (currentStep.activeEdge?.[0] === to &&
                    currentStep.activeEdge?.[1] === from);

                return (
                  <line
                    key={`${from}-${to}`}
                    x1={start.x}
                    y1={start.y}
                    x2={end.x}
                    y2={end.y}
                    className={`bfs-edge ${
                      edgeIsActive ? "bfs-edge-active" : ""
                    }`}
                  />
                );
              })}

              {nodes.map((node) => {
                const visited = isVisited(node.id);
                const queued = isInQueue(node.id);
                const current = isCurrent(node.id);

                return (
                  <g key={node.id}>
                    {current && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="30"
                        className="bfs-node-glow"
                      />
                    )}

                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="23"
                      className={[
                        "bfs-node",
                        visited ? "visited" : "",
                        queued ? "queued" : "",
                        current ? "current" : "",
                      ].join(" ")}
                    />

                    <text
                      x={node.x}
                      y={node.y + 5}
                      textAnchor="middle"
                      className="bfs-node-text"
                    >
                      {node.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="bfs-legend">
            <span><i className="legend-visited" /> Visited</span>
            <span><i className="legend-queued" /> In queue</span>
            <span><i className="legend-current" /> Current node</span>
            <span><i className="legend-unvisited" /> Unvisited</span>
          </div>

          <div className="bfs-queue-section">
            <div className="bfs-queue-heading">
              <span>QUEUE</span>
              <small>FRONT → REAR</small>
            </div>

            <div className="bfs-queue-items">
              {currentStep.queue.length > 0 ? (
                currentStep.queue.map((item, index) => (
                  <div
                    className="bfs-queue-item"
                    key={`${item}-${index}`}
                  >
                    {item}
                  </div>
                ))
              ) : (
                <span className="bfs-empty-queue">
                  Queue is empty
                </span>
              )}
            </div>
          </div>

          <div className="bfs-visited-section">
            <span>VISITED NODES</span>
            <div className="bfs-visited-items">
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

      {/* PLAYBACK CONTROLS */}
      <section className="bfs-controls">
        <div className="bfs-step-count">
          STEP <strong>{stepIndex + 1}</strong> / {safeSteps.length}
        </div>

        <div className="bfs-control-buttons">
          <button onClick={reset}>↺ Reset</button>

          <button
            onClick={goPrevious}
            disabled={stepIndex === 0}
          >
            ← Previous
          </button>

          <button
            className="bfs-play-button"
            onClick={togglePlay}
          >
            {isPlaying ? "Ⅱ Pause" : "▶ Play"}
          </button>

          <button
            onClick={goNext}
            disabled={stepIndex === safeSteps.length - 1}
          >
            Next →
          </button>
        </div>
      </section>

      {/* STEP EXPLANATION */}
      <section className="bfs-explanation">
        <div className="bfs-explanation-title">
          <span>STEP EXPLANATION</span>
          <span className="bfs-action-tag">
            {currentStep.action.toUpperCase()}
          </span>
        </div>

        <h3>
          {currentStep.action === "done"
            ? "Traversal complete!"
            : currentStep.action === "enqueue"
              ? "Adding a neighbor"
              : currentStep.action === "dequeue"
                ? "Taking the next node"
                : currentStep.action === "visit"
                  ? "Node visited"
                  : currentStep.action === "skip"
                    ? "Already visited"
                    : "Getting started"}
        </h3>

        <p>
          {selectedLine !== null
            ? lineDescriptions[selectedLine] ??
              "This line is part of the BFS implementation."
            : currentStep.explanation}
        </p>

        <div className="bfs-current-state">
          <div>
            <span>CURRENT NODE</span>
            <strong>
              {currentStep.currentNode ?? "—"}
            </strong>
          </div>

          <div>
            <span>VISITED COUNT</span>
            <strong>{currentStep.visited.length}</strong>
          </div>

          <div>
            <span>QUEUE SIZE</span>
            <strong>{currentStep.queue.length}</strong>
          </div>
        </div>
      </section>

      {/* COMPLEXITY */}
      <section className="bfs-complexity">
        <h3>Understanding the complexity</h3>

        <div className="bfs-complexity-grid">
          <div>
            <span>TIME</span>
            <strong>O(V + E)</strong>
            <p>
              Every vertex and edge is explored at most once.
            </p>
          </div>

          <div>
            <span>SPACE</span>
            <strong>O(V)</strong>
            <p>
              The visited set and queue can store up to V vertices.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
