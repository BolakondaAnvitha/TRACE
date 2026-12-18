import { Link } from "react-router-dom";

function Dashboard() {
  const topics = [
    {
      title: "Searching Algorithms",
      description: "Explore how algorithms find elements in data.",
      icon: "⌕",
      path: "/searching",
      count: "02 Algorithms",
    },
    {
      title: "Sorting Algorithms",
      description: "Understand how data gets arranged step by step.",
      icon: "⇅",
      path: "/sorting",
      count: "03 Algorithms",
    },
    {
      title: "Graph Algorithms",
      description: "Explore nodes, connections and graph traversal.",
      icon: "◎",
      path: "/graph",
      count: "03 Algorithms",
    },
  ];

  return (
    <main className="dashboard">
      <nav className="dashboard-nav">
        <Link to="/" className="dashboard-brand">
          ✳ TRACE
        </Link>
        <span>LEARNING SPACE</span>
      </nav>

      <section className="dashboard-content">
        <p className="dashboard-eyebrow">
          YOUR INTERACTIVE LEARNING SPACE
        </p>

        <h1>
          Understand the <span>flow of logic.</span>
        </h1>

        <p className="dashboard-description">
          Explore algorithms, visualize execution
          and understand every line of code.
        </p>

        <div className="topic-grid">
          {topics.map((topic) => (
            <Link
              to={topic.path}
              className="topic-card"
              key={topic.title}
            >
              <div className="topic-icon">{topic.icon}</div>

              <p>{topic.count}</p>

              <h2>{topic.title}</h2>

              <span>{topic.description}</span>

              <div className="topic-explore">
                Explore topic ↗
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Dashboard;