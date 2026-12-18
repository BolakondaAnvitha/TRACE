
import { Link } from "react-router-dom";

function SearchingPage() {
  const algorithms = [
    {
      number: "01",
      name: "Linear Search",
      category: "BASIC SEARCH",
      description:
        "Learn how an algorithm checks elements one by one until it finds the target.",
      complexity: "O(n)",
      path: "/searching/linear-search",
    },
    {
      number: "02",
      name: "Binary Search",
      category: "DIVIDE AND CONQUER",
      description:
        "Understand how an algorithm repeatedly divides a sorted array to find an element.",
      complexity: "O(log n)",
      path: "/searching/binary-search",
    },
  ];

  return (
    <main className="dashboard">
      <nav className="dashboard-nav">
        <Link to="/dashboard" className="dashboard-brand">
          TRACE
        </Link>
        <span>SEARCHING ALGORITHMS</span>
      </nav>

      <section className="dashboard-content">
        <p className="dashboard-eyebrow">
          ALGORITHM LIBRARY / SEARCHING
        </p>

        <h1>
          Find the <span>logic.</span>
        </h1>

        <p className="dashboard-description">
          Explore how algorithms search through data.
          Follow every comparison and understand every step.
        </p>

        <div className="section-heading">
          <h2>Available Algorithms</h2>
          <span>02 ALGORITHMS</span>
        </div>

        <div className="topic-grid">
          {algorithms.map((algorithm) => (
            <Link
              to={algorithm.path}
              className="topic-card"
              key={algorithm.number}
            >
              <div className="topic-card-top">
                <span className="topic-number">
                  {algorithm.number}
                </span>
                <span className="topic-arrow">↗</span>
              </div>

              <span className="topic-category">
                {algorithm.category}
              </span>

              <h3>{algorithm.name}</h3>

              <p>{algorithm.description}</p>

              <div className="topic-card-bottom">
                <span>Time Complexity</span>
                <span>{algorithm.complexity}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export default SearchingPage;
