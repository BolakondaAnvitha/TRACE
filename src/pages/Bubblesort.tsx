
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { bubbleSort } from "../algorithms/sorting/Bubblesort";

function BubbleSortPage() {
    const [arrayInput, setArrayInput] = useState("5, 2, 4, 1");
    const [inputArray, setInputArray] = useState([5, 2, 4, 1]);
    const [inputError, setInputError] = useState("");

const steps = bubbleSort(inputArray);

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [prediction, setPrediction] = useState<boolean | null>(null);
const [predictionSubmitted, setPredictionSubmitted] = useState(false);

  const currentStep = steps[stepIndex];

  const nextStep = () => {
    setIsPlaying(false);
    setStepIndex((previous) =>
      Math.min(previous + 1, steps.length - 1)
    );
  };
  const isPredictionStep =
  currentStep.action === "compare" &&
  currentStep.line === 3 &&
  currentStep.comparing.length === 2;

const leftIndex = currentStep.comparing[0];
const rightIndex = currentStep.comparing[1];

const shouldSwap = isPredictionStep
  ? currentStep.array[leftIndex].value >
    currentStep.array[rightIndex].value
  : false;

const submitPrediction = (answer: boolean) => {
  setPrediction(answer);
  setPredictionSubmitted(true);
};

  const previousStep = () => {
    setIsPlaying(false);
    setStepIndex((previous) =>
      Math.max(previous - 1, 0)
    );
  };

  const reset = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };
  const applyCustomArray = () => {
  const parsed = arrayInput
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value !== "")
    .map(Number);

  if (
    parsed.length < 2 ||
    parsed.length > 8 ||
    parsed.some((value) => !Number.isFinite(value))
  ) {
    setInputError("Enter between 2 and 8 valid numbers, separated by commas.");
    return;
  }

  setIsPlaying(false);
  setStepIndex(0);
  setInputArray(parsed);
  setInputError("");
};
useEffect(() => {
  if (!predictionSubmitted) return;

  const timer = setTimeout(() => {
    setPrediction(null);
    setPredictionSubmitted(false);

    setStepIndex((previous) =>
      Math.min(previous + 1, steps.length - 1)
    );

    setIsPlaying(true);
  }, 2000);

  return () => clearTimeout(timer);
}, [predictionSubmitted, steps.length]);

useEffect(() => {
  setPrediction(null);
  setPredictionSubmitted(false);
}, [stepIndex]);
// AUTOPLAY EFFECT

useEffect(() => {
  if (!isPlaying) return;

  if (isPredictionStep) {
    setIsPlaying(false);


    return;
  }
 

  const timer = setTimeout(() => {
    setStepIndex((previous) => {
      if (previous >= steps.length - 1) {
        setIsPlaying(false);
        return previous;
      }

      return previous + 1;
    });
  }, 2500);

  return () => clearTimeout(timer);
}, [
  isPlaying,
  stepIndex,
  steps.length,
  isPredictionStep
]);



  const codeLines = [
    "def bubble_sort(array):",
    "    for i in range(len(array) - 1):",
    "        for j in range(len(array) - i - 1):",
    "            if array[j] > array[j + 1]:",
    "                array[j], array[j + 1] = array[j + 1], array[j]",
    "    # Pass completed",
    "    return array",
  ];

  const lineExplanations: Record<number, string> = {
    1: "Define a function named bubble_sort. It receives the array that we want to arrange.",
    2: "The outer loop controls how many passes are needed to sort the array.",
    3: "The inner loop visits neighbouring elements and compares them.",
    4: "Check whether the current element is greater than the next element.",
    5: "If the current element is larger, exchange their positions.",
    6: "A pass is complete. The largest unsorted element has moved to the end.",
    7: "Return the sorted array after all passes are complete.",
  };

  const sortedCount =
    inputArray.length - currentStep.sortedFrom;

    const comparisons = steps
  .slice(0, stepIndex + 1)
  .filter(
    (step) => step.action === "compare" && step.line === 3
  ).length;

const swaps = steps
  .slice(0, stepIndex + 1)
  .filter((step) => step.action === "swap")
  .length;

const totalSteps = steps.length;
const progress = Math.round(
  ((stepIndex + 1) / totalSteps) * 100
);

  return (
    <main className="dashboard">
      <nav className="dashboard-nav">
        <Link to="/sorting" className="dashboard-brand">
          TRACE
        </Link>
        <span>BUBBLE SORT WORKSPACE</span>
      </nav>

      <section className="workspace">
        <Link to="/sorting" className="back-button">
          ← Back to Sorting
        </Link>

        <div className="workspace-heading">
          <span className="topic-category">
            SORTING / BUBBLE SORT
          </span>

          <h1>Bubble Sort</h1>

          <p>
            Watch how neighbouring bubbles compare and exchange
            positions until the entire array is sorted.
          </p>
        </div>
        <section className="custom-array-panel">
  <div>
    <span className="topic-category">CUSTOM INPUT</span>
    <h3>Build your own array</h3>
    <p>Enter numbers separated by commas to create your bubbles.</p>
  </div>

  <div className="custom-array-controls">
    <input
      type="text"
      value={arrayInput}
      onChange={(e) => setArrayInput(e.target.value)}
      placeholder="Example: 8, 3, 6, 1, 5"
    />

    <button onClick={applyCustomArray}>
      Generate Bubbles →
    </button>
  </div>

  {inputError && (
    <p className="custom-array-error">{inputError}</p>
  )}
</section>

        <div className="workspace-grid">

          {/* CODE EDITOR */}

          <section className="code-panel">
            <div className="panel-heading">
              <span>CODE EDITOR</span>
              <span>PYTHON</span>
            </div>

            <div className="code-lines">
              {codeLines.map((code, index) => {
                const lineNumber = index + 1;

                return (
                  <button
                    key={lineNumber}
                    className={`code-line ${
                      currentStep.line === lineNumber
                        ? "active-line"
                        : ""
                    }`}
                    onClick={() => {
                      setIsPlaying(false);

                      const matchingStep = steps.findIndex(
                        (step) => step.line === lineNumber
                      );

                      if (matchingStep !== -1) {
                        setStepIndex(matchingStep);
                      }
                    }}
                  >
                    <span className="line-number">
                      {lineNumber}
                    </span>

                    <code>{code}</code>
                  </button>
                );
              })}
            </div>
          </section>

          {/* LIVE VISUALIZATION */}

          <section className="visual-panel">
            <div className="panel-heading">
              <span>LIVE VISUALIZATION</span>
              <span className="live-status">● LIVE</span>
            </div>

            <div className="visual-placeholder">

              <div className="array-status">
                {currentStep.action === "done"
                  ? "Sorting completed!"
                  : currentStep.action === "swap"
                  ? "Swapping bubbles..."
                  : currentStep.action === "compare"
                  ? "Comparing neighbouring bubbles..."
                  : "Bubble Sort in progress"}
              </div>

              {/* BUBBLE VISUALIZATION */}

              <div className="bubble-array">
                {currentStep.array.map((bubble, index) => {
                  const isComparing =
                    currentStep.comparing.includes(index);

                  const isSorted =
                    currentStep.action === "done" ||
                    index >= currentStep.sortedFrom;

                  return (
                    <div
                        key={bubble.id}
                        className={`number-bubble
                            ${isComparing ? "bubble-comparing" : ""}
                            ${isSorted ? "bubble-sorted" : ""}
                            ${ currentStep.action === "swap" && isComparing ? "bubble-swapping" : ""}
                        `}
                        style={{
                            left: `${((index + 0.5) / currentStep.array.length) * 100}%`,
                        }}
                        >
                      <span>{bubble.value}</span>
                    </div>
                  );
                })}
              </div>

              {/* SORT PROGRESS */}

              <div className="bubble-progress">
                <div className="bubble-progress-label">
                  <span>SORTING PROGRESS</span>
                  <strong>
                    {sortedCount} / {inputArray.length} sorted
                  </strong>
                </div>

                <div className="bubble-progress-track">
                  <div
                    className="bubble-progress-fill"
                    style={{
                      width: `${
                        (sortedCount / inputArray.length) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>

              <div className="bubble-step-info">
                <span>EXECUTION STEP</span>
                <strong>
                  Step {stepIndex + 1} / {steps.length}
                </strong>
              </div>
            </div>

            {/* CONTROLS */}

            <div className="line-controls">
              <button onClick={reset} disabled={stepIndex === 0}>
                ↺ Reset
              </button>

              <button
                onClick={previousStep}
                disabled={stepIndex === 0}
              >
                ← Previous
              </button>

              <button
                onClick={nextStep}
                disabled={stepIndex === steps.length - 1}
              >
                Next →
              </button>

              <button
                onClick={() => {
                  if (isPlaying) {
                    setIsPlaying(false);
                  } else {
                    if (stepIndex >= steps.length - 1) {
                      setStepIndex(0);
                    }

                    setIsPlaying(true);
                  }
                }}
              >
                {isPlaying ? "Ⅱ Pause" : "▶ Play"}
              </button>
            </div>
          </section>
        </div>

{/* PREDICTION CHALLENGE */}

{isPredictionStep && (
  <section className="prediction-panel">
    <div className="prediction-header">
      <span className="topic-category">
        THINK BEFORE YOU EXECUTE
      </span>

      <h2>Predict the next move</h2>

      <p>
        Should these two neighbouring bubbles exchange
        their positions?
      </p>
    </div>

    <div className="prediction-bubbles">
      <div className="prediction-bubble">
        {currentStep.array[leftIndex].value}
      </div>

      <span className="prediction-symbol">?</span>

      <div className="prediction-bubble">
        {currentStep.array[rightIndex].value}
      </div>
    </div>

    {!predictionSubmitted ? (
      <div className="prediction-actions">
        <button onClick={() => submitPrediction(true)}>
          Yes, Swap!
        </button>

        <button onClick={() => submitPrediction(false)}>
          No, Keep Them
        </button>
      </div>
    ) : (
      <div
        className={`prediction-feedback ${
          prediction === shouldSwap
            ? "prediction-correct"
            : "prediction-incorrect"
        }`}
      >
        <h3>
          {prediction === shouldSwap
            ? "Correct prediction!"
            : "Not quite! Try again."}
        </h3>

        <p>
          {shouldSwap
            ? `${currentStep.array[leftIndex].value} is greater than ${currentStep.array[rightIndex].value}. They should swap.`
            : `${currentStep.array[leftIndex].value} is not greater than ${currentStep.array[rightIndex].value}. They should stay in place.`}
        </p>
      </div>
    )}
  </section>
)}


        {/* FULL-WIDTH EXPLANATION */}
        

        <section className="bubble-explanation">
          <div>
            <span className="topic-category">
              CODE EXPLANATION
            </span>

            <h3>What is happening?</h3>

            <p>{currentStep.explanation}</p>
          </div>

          <div>
            <span className="topic-category">
              LIVE EXECUTION
            </span>

            <h3>Step {stepIndex + 1}</h3>

            <p>Current action: {currentStep.action}</p>

            <p>
              Array: [
              {currentStep.array
                .map((bubble) => bubble.value)
                .join(", ")}
              ]
            </p>
          </div>

          <div>
            <span className="topic-category">
              UNDERSTANDING THE CODE
            </span>

            <h3>Line {currentStep.line}</h3>

            <p>
              {lineExplanations[currentStep.line]}
            </p>
          </div>
        </section>
        {/* PERFORMANCE ANALYSIS */}

<section className="bubble-stats">
  <div className="bubble-stats-heading">
    <span className="topic-category">
      ALGORITHM ANALYTICS
    </span>
    <h2>Performance Tracker</h2>
    <p>Watch the algorithm's operations update in real time.</p>
  </div>

  <div className="bubble-stats-grid">

    <div className="bubble-stat-card">
      <span>COMPARISONS</span>
      <strong>{comparisons}</strong>
      <p>Neighbouring elements checked</p>
    </div>

    <div className="bubble-stat-card">
      <span>SWAPS</span>
      <strong>{swaps}</strong>
      <p>Elements exchanged</p>
    </div>

    <div className="bubble-stat-card">
      <span>EXECUTION</span>
      <strong>{progress}%</strong>
      <p>Animation progress</p>
    </div>

    <div className="bubble-stat-card">
      <span>ARRAY SIZE</span>
      <strong>{inputArray.length}</strong>
      <p>Number of elements</p>
    </div>

  </div>

  <div className="bubble-complexity">
    <div>
      <span className="topic-category">TIME COMPLEXITY</span>
      <h3>O(n²)</h3>
      <p>Average and worst case</p>
    </div>

    <div>
      <span className="topic-category">BEST CASE</span>
      <h3>O(n²)</h3>
      <p>For this basic implementation without early stopping</p>
    </div>

    <div>
      <span className="topic-category">SPACE COMPLEXITY</span>
      <h3>O(1)</h3>
      <p>Auxiliary space of the in-place algorithm</p>
    </div>
  </div>
</section>
      </section>
    </main>
  );
}

export default BubbleSortPage;
