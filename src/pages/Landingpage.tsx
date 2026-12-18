
import { useEffect, useRef, useState } from "react";
import {useNavigate} from "react-router-dom";
import "../App.css";

type Topic = {
  id: string;
  name: string;
  category: string;
  description: string;
  difficulty: string;
  code: string[];
  explanations: string[];
};

const topics: Topic[] = [
  {
    id: "bfs",
    name: "Breadth First Search",
    category: "Graph Algorithms",
    description: "Explore a graph level by level.",
    difficulty: "Intermediate",
    code: [
      "BFS(graph, start):",
      "  create an empty queue",
      "  mark start as visited",
      "  enqueue(start)",
      "  while queue is not empty:",
      "    node = dequeue()",
      "    for neighbor in graph[node]:",
      "      if neighbor not visited:",
      "        mark neighbor visited",
      "        enqueue(neighbor)",
    ],
    explanations: [
      "Start the Breadth First Search algorithm.",
      "Create a queue to store nodes waiting to be explored.",
      "Mark the starting node as visited.",
      "Add the starting node to the queue.",
      "Continue until there are no more nodes to explore.",
      "Remove the first node from the queue.",
      "Check all nodes connected to the current node.",
      "Check whether the neighboring node is unvisited.",
      "Mark the new node as visited.",
      "Add the new node to the queue for later exploration.",
    ],
  },
  {
    id: "dfs",
    name: "Depth First Search",
    category: "Graph Algorithms",
    description: "Explore one path deeply before backtracking.",
    difficulty: "Intermediate",
    code: [
      "DFS(graph, node):",
      "  mark node as visited",
      "  for neighbor in graph[node]:",
      "    if neighbor not visited:",
      "      DFS(graph, neighbor)",
      "  return",
    ],
    explanations: [
      "Start Depth First Search from the selected node.",
      "Mark the current node as visited.",
      "Look at every neighboring node.",
      "Check whether the neighbor has already been visited.",
      "Recursively explore the unvisited neighbor.",
      "Return when there are no more paths to explore.",
    ],
  },
  {
    id: "bubble",
    name: "Bubble Sort",
    category: "Sorting Algorithms",
    description: "Sort values through repeated adjacent comparisons.",
    difficulty: "Beginner",
    code: [
      "bubbleSort(arr):",
      "  n = length(arr)",
      "  for i from 0 to n-1:",
      "    for j from 0 to n-i-2:",
      "      if arr[j] > arr[j+1]:",
      "        swap(arr[j], arr[j+1])",
      "  return arr",
    ],
    explanations: [
      "Start the Bubble Sort algorithm.",
      "Find the number of elements in the array.",
      "Start the outer loop for each pass.",
      "Compare neighboring elements in the inner loop.",
      "Check if the left element is greater than the right.",
      "Swap the elements if they are in the wrong order.",
      "Return the sorted array.",
    ],
  },
  {
    id: "selection",
    name: "Selection Sort",
    category: "Sorting Algorithms",
    description: "Repeatedly select the smallest remaining value.",
    difficulty: "Beginner",
    code: [
      "selectionSort(arr):",
      "  n = length(arr)",
      "  for i from 0 to n-1:",
      "    minIndex = i",
      "    for j from i+1 to n:",
      "      if arr[j] < arr[minIndex]:",
      "        minIndex = j",
      "    swap(arr[i], arr[minIndex])",
      "  return arr",
    ],
    explanations: [
      "Start Selection Sort.",
      "Calculate the total number of elements.",
      "Begin selecting the minimum element for each position.",
      "Assume the current position contains the minimum value.",
      "Search the remaining unsorted elements.",
      "Compare the current element with the minimum.",
      "Update the minimum index if a smaller value is found.",
      "Place the smallest element in its correct position.",
      "Return the sorted array.",
    ],
  },
];

function LandingPage() {
  const [page, setPage] = useState<"landing" | "dashboard" | "workspace">("landing");
  const [selected, setSelected] = useState<Topic | null>(null);
  const [activeLine, setActiveLine] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Topics");
  const navigate = useNavigate();

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Landing page neuron animation
  useEffect(() => {
    if (page !== "landing") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = 0;
    let height = 0;
    let rotation = 0;

    const nodes: {
      x: number;
      y: number;
      z: number;
      radius: number;
      phase: number;
    }[] = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createNodes() {
      nodes.length = 0;
      const count = width < 600 ? 230 : 420;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));

      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const theta = goldenAngle * i;

        nodes.push({
          x: Math.cos(theta) * r,
          y,
          z: Math.sin(theta) * r,
          radius: Math.random() * 1.5 + 0.5,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function animate() {
      ctx!.clearRect(0, 0, width, height);
      rotation += 0.0015;

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.39;

      const points = nodes.map((node) => {
        const x = node.x * Math.cos(rotation) - node.z * Math.sin(rotation);
        const z = node.x * Math.sin(rotation) + node.z * Math.cos(rotation);
        const scale = 2.5 / (2.5 - z * 0.5);

        return {
          x: cx + x * radius * scale,
          y: cy + node.y * radius * scale,
          z,
          scale,
          node,
        };
      });

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i];
          const b = points[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);

          if (distance < radius * 0.19) {
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.strokeStyle = `rgba(180,190,155,${(1 - distance / (radius * 0.19)) * 0.2})`;
            ctx!.lineWidth = 0.6;
            ctx!.stroke();
          }
        }
      }

      points.forEach(({ x, y, z, scale, node }) => {
        const glow = 0.65 + Math.sin(node.phase) * 0.3;
        const depth = (z + 1.5) / 2.5;
        const size = node.radius * scale;

        ctx!.beginPath();
        ctx!.arc(x, y, size * 4, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(165,214,106,${glow * depth * 0.1})`;
        ctx!.fill();

        ctx!.beginPath();
        ctx!.arc(x, y, size, 0, Math.PI * 2);
        ctx!.fillStyle = Math.random() > 0.96 ? "#d9d58b" : "#a5d66a";
        ctx!.globalAlpha = Math.max(0.2, depth) * glow;
        ctx!.fill();
        ctx!.globalAlpha = 1;

        node.phase += 0.008;
      });

      animationId = requestAnimationFrame(animate);
    }

    resize();
    createNodes();
    animate();

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [page]);

  function openTopic(topic: Topic) {
    setSelected(topic);
    setActiveLine(0);
    setPage("workspace");
  }

  const filteredTopics = topics.filter((topic) => {
    const matchesSearch = topic.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      category === "All Topics" || topic.category === category;
    return matchesSearch && matchesCategory;
  });

  // Landing page
  if (page === "landing") {
    return (
      <main className="landing">
        <canvas ref={canvasRef} className="neuron-canvas" />
        <div className="landing-overlay" />

        <nav className="navbar">
          <div className="brand">✳ TRACE</div>
          <span className="nav-caption">A VISUAL JOURNEY THROUGH CODE</span>
        </nav>

        <section className="hero">
          <span className="eyebrow">● EXPLORE THE HIDDEN PATTERNS</span>
          <h1>TRACE<span>.</span></h1>
          <h2>Every line has a story.</h2>
          <p>See it unfold.</p>

          <button className="start-button" onClick={() => navigate("/dashboard")}>
            Start Exploring <span>↗</span>
          </button>

          <div className="hero-footer">
            UNDERSTAND THE LOGIC BEHIND EVERY LINE
          </div>
        </section>
      </main>
    );
  }

  // Dashboard and workspace
  return (
    <main className="app-layout">
      <aside className="sidebar">
        <div className="brand sidebar-brand">✳ TRACE</div>

        <div className="side-label">LEARNING SPACE</div>

        <button
          className={`side-link ${page === "dashboard" ? "selected" : ""}`}
          onClick={() => setPage("dashboard")}
        >
          <span>◈</span> Overview
        </button>

        <div className="side-label">EXPLORE TOPICS</div>

        <button className="side-link" onClick={() => { setCategory("Graph Algorithms"); setPage("dashboard"); }}>
          <span>⌘</span> Graph Algorithms
        </button>

        <button className="side-link" onClick={() => { setCategory("Sorting Algorithms"); setPage("dashboard"); }}>
          <span>↕</span> Sorting Algorithms
        </button>

        <div className="sidebar-bottom">
          <span className="live-dot" />
          <div>
            <strong>Keep exploring</strong>
            <p>Understand code visually.</p>
          </div>
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            ✳ TRACE <span>/</span> {page === "dashboard" ? "Dashboard" : selected?.name}
          </div>
          <span className="status">● LEARNING MODE</span>
        </header>

        {page === "dashboard" ? (
          <div className="dashboard">
            <div className="dashboard-heading">
              <span className="eyebrow">YOUR INTERACTIVE LEARNING SPACE</span>
              <h1>Understand the <span>flow of logic.</span></h1>
              <p>Explore algorithms, visualize execution and learn by doing.</p>
            </div>

            <div className="section-heading">
              <h2>Explore playgrounds</h2>
              <span>{filteredTopics.length} TOPICS AVAILABLE</span>
            </div>

            <div className="filter-row">
              <input
                placeholder="Search algorithms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>All Topics</option>
                <option>Graph Algorithms</option>
                <option>Sorting Algorithms</option>
              </select>
            </div>

            <div className="topic-grid">
              {filteredTopics.map((topic, index) => (
                <button
                  className="topic-card"
                  key={topic.id}
                  onClick={() => openTopic(topic)}
                >
                  <div className="topic-card-top">
                    <span className="topic-number">0{index + 1}</span>
                    <span className="topic-arrow">↗</span>
                  </div>
                  <span className="topic-category">{topic.category}</span>
                  <h3>{topic.name}</h3>
                  <p>{topic.description}</p>
                  <div className="topic-card-bottom">
                    <span>{topic.difficulty}</span>
                    <span>Explore topic →</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : selected ? (
          <div className="workspace">
            <div className="workspace-heading">
              <button className="back-button" onClick={() => setPage("dashboard")}>
                ← All topics
              </button>
              <span className="topic-category">{selected.category}</span>
              <h1>{selected.name}</h1>
              <p>{selected.description}</p>
            </div>

            <div className="workspace-grid">
              <section className="code-panel">
                <div className="panel-heading">
                  <span>CODE EDITOR</span>
                  <span>PYTHON · PSEUDOCODE</span>
                </div>

                <div className="code-lines">
                  {selected.code.map((line, index) => (
                    <button
                      key={index}
                      className={`code-line ${activeLine === index ? "active-line" : ""}`}
                      onClick={() => setActiveLine(index)}
                    >
                      <span className="line-number">{index + 1}</span>
                      <code>{line}</code>
                    </button>
                  ))}
                </div>
              </section>

              <section className="visual-panel">
                <div className="panel-heading">
                  <span>VISUALIZATION STAGE</span>
                  <span className="live-status">● LIVE PREVIEW</span>
                </div>

                <div className="visual-placeholder">
                  {selected.category === "Sorting Algorithms" ? (
                    <div className="bars">
                      {[40, 75, 30, 90, 55, 65, 25, 85].map((value, i) => (
                        <div
                          className={`bar ${activeLine >= 4 && i < 2 ? "bar-highlight" : ""}`}
                          key={i}
                          style={{ height: `${value}%` }}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="graph-preview">
                      {Array.from({ length: 12 }, (_, i) => (
                        <span
                          key={i}
                          className={`graph-node ${i === activeLine % 12 ? "node-active" : ""}`}
                          style={{
                            left: `${15 + (i % 4) * 23}%`,
                            top: `${20 + Math.floor(i / 4) * 30}%`,
                          }}
                        />
                      ))}
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d="M15 20 L38 20 L61 20 L84 20 M15 20 L38 50 L61 80 L84 80 M38 20 L38 50 L38 80 M61 20 L61 50 L61 80 M84 20 L84 50 L84 80 M15 50 L38 50 L61 50 L84 50" />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="explanation">
                  <span>WHAT IS HAPPENING?</span>
                  <p>{selected.explanations[activeLine]}</p>
                  <small>LINE {activeLine + 1} OF {selected.code.length}</small>
                </div>

                <div className="line-controls">
                  <button
                    onClick={() => setActiveLine(Math.max(0, activeLine - 1))}
                    disabled={activeLine === 0}
                  >
                    ← Previous
                  </button>
                  <button
                    onClick={() => setActiveLine(Math.min(selected.code.length - 1, activeLine + 1))}
                    disabled={activeLine === selected.code.length - 1}
                  >
                    Next line →
                  </button>
                </div>
              </section>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}

export default LandingPage;
