
import { Link } from "react-router-dom";

function SortingPage() {
  const algorithms = [
    {
      number: "01",
      name: "Bubble Sort",
      category: "COMPARISON SORT",
      description:
        "Watch neighbouring elements compare and swap positions until the array is sorted.",
      complexity: "O(n²)",
      path: "/sorting/bubble-sort",
    },
    {
      number: "02",
      name: "Selection Sort",
      category: "COMPARISON SORT",
      description:
        "Understand how an algorithm repeatedly selects the smallest remaining element.",
      complexity: "O(n²)",
      path: "/sorting/selection-sort",
    },
    {
      number: "03",
      name: "Insertion Sort",
      category: "COMPARISON SORT",
      description:
        "Learn how elements are inserted into their correct positions one by one.",
      complexity: "O(n²)",
      path: "/sorting/insertion-sort",
    },
    {
      number: "04",
      name: "Merge Sort",
      category: "DIVIDE AND CONQUER",
      description:
        "Explore how an array is divided into smaller parts and merged in sorted order.",
      complexity: "O(n log n)",
      path: "#",
      comingSoon: true,
    },
  ];

  return (
    <main className="dashboard">
      <nav className="dashboard-nav">
        <Link to="/dashboard" className="dashboard-brand">
          TRACE
        </Link>
        <span>SORTING ALGORITHMS</span>
      </nav>

      <section className="dashboard-content">
        <div className="workspace-heading">
          <span className="topic-category">
            TRACE / ALGORITHM LIBRARY
          </span>

          <h1>
            Sorting <span>Algorithms</span>
          </h1>

          <p>
            Explore how algorithms arrange data through
            comparisons, swaps and logical decisions.
          </p>
        </div>

        <div className="topic-grid">
          {algorithms.map((algorithm) => (
            <article className="topic-card" key={algorithm.number}>
              <div className="topic-card-top">
                <span className="topic-number">
                  {algorithm.number}
                </span>

                <span className="topic-category">
                  {algorithm.category}
                </span>
              </div>

              <h2>{algorithm.name}</h2>

              <p>{algorithm.description}</p>

              <div className="topic-card-bottom">
                <span>{algorithm.complexity}</span>

                {algorithm.comingSoon ? (
                  <span className="topic-explore">
                    Coming Soon
                  </span>
                ) : (
                  <Link
                    to={algorithm.path}
                    className="topic-explore"
                  >
                    Explore →
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default SortingPage;
