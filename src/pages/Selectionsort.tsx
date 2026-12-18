
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { selectionSort } from "../algorithms/sorting/Selectionsort";

function SelectionSortPage() {
  const [arrayInput, setArrayInput] = useState("5, 2, 4, 1");
  const [inputArray, setInputArray] = useState([5, 2, 4, 1]);
  const [inputError, setInputError] = useState("");

  const steps = selectionSort(inputArray);

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [prediction, setPrediction] = useState<boolean | null>(null);
  const [predictionSubmitted, setPredictionSubmitted] = useState(false);

  const currentStep = steps[stepIndex];

  const isPredictionStep =
    currentStep.action === "compare" &&
    currentStep.line === 3 &&
    currentStep.comparingIndex !== -1;

  const shouldUpdateMin = isPredictionStep
    ? currentStep.array[currentStep.comparingIndex].value <
      currentStep.array[currentStep.minIndex].value
    : false;

  const submitPrediction = (answer: boolean) => {
    setPrediction(answer);
    setPredictionSubmitted(true);
  };

  const nextStep = () => {
    setIsPlaying(false);
    setStepIndex((previous) =>
      Math.min(previous + 1, steps.length - 1)
    );
  };

  const previousStep = () => {
    setIsPlaying(false);
    setStepIndex((previous) => Math.max(previous - 1, 0));
  };

  const reset = () => {
    setIsPlaying(false);
    setStepIndex(0);
    setPrediction(null);
    setPredictionSubmitted(false);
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
      setInputError(
        "Enter between 2 and 8 valid numbers, separated by commas."
      );
      return;
    }

    setIsPlaying(false);
    setStepIndex(0);
    setPrediction(null);
    setPredictionSubmitted(false);
    setInputArray(parsed);
    setInputError("");
  };

  // Automatically continue after prediction feedback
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

  // Clear prediction when the step changes
  useEffect(() => {
    setPrediction(null);
    setPredictionSubmitted(false);
  }, [stepIndex]);

  // Autoplay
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
  }, [isPlaying, stepIndex, steps.length, isPredictionStep]);

  const codeLines = [
    "def selection_sort(array):",
    "    for i in range(len(array) - 1):",
    "        min_index = i",
    "        for j in range(i + 1, len(array)):",
    "            if array[j] < array[min_index]:",
    "                min_index = j",
    "        array[i], array[min_index] = array[min_index], array[i]",
    "    return array",
  ];

  const lineExplanations: Record<number, string> = {
    1: "Define the selection_sort function. It receives the array that needs to be sorted.",
    2: "The outer loop selects the position where the next smallest element should go.",
    3: "Assume that the first element of the unsorted portion is the minimum.",
    4: "The inner loop checks every remaining element in the unsorted portion.",
    5: "Compare the current element with the smallest element found so far.",
    6: "If a smaller element is found, update the minimum index.",
    7: "Place the smallest element at its correct position by swapping.",
    8: "Return the sorted array.",
  };

  const sortedCount = currentStep.sortedUntil;

  const comparisons = steps
    .slice(0, stepIndex + 1)
    .filter((step) => step.action === "compare")
    .length;

  const swaps = steps
    .slice(0, stepIndex + 1)
    .filter((step) => step.action === "swap")
    .length;

  const progress = Math.round(
    ((stepIndex + 1) / steps.length) * 100
  );

  return (
    <main className="dashboard">
      <nav className="dashboard-nav">
        <Link to="/sorting" className="dashboard-brand">
          TRACE
        </Link>
        <span>SELECTION SORT WORKSPACE</span>
      </nav>

      <section className="workspace">
        <Link to="/sorting" className="back-button">
          ← Back to Sorting
        </Link>

        <div className="workspace-heading">
          <span className="topic-category">
            SORTING / SELECTION SORT
          </span>

          <h1>Selection Sort</h1>

          <p>
            Watch how the algorithm searches for the smallest
            element and places it in its correct position.
          </p>
        </div>

        {/* CUSTOM ARRAY */}

        <section className="custom-array-panel">
          <div>
            <span className="topic-category">CUSTOM INPUT</span>
            <h3>Build your own array</h3>
            <p>
              Enter numbers separated by commas to create your bubbles.
            </p>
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
                      setPrediction(null);
                      setPredictionSubmitted(false);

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

          {/* VISUALIZATION */}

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
                  ? "Placing minimum element..."
                  : currentStep.action === "compare"
                  ? "Searching for the minimum..."
                  : "Selection Sort in progress"}
              </div>

              <div className="bubble-array">
                {currentStep.array.map((item, index) => {
                  const isCurrent = index === currentStep.currentIndex;
                  const isComparing =
                    index === currentStep.comparingIndex;
                  const isMinimum =
                    index === currentStep.minIndex &&
                    currentStep.action !== "done";

                  const isSorted =
                    currentStep.action === "done" ||
                    index < currentStep.sortedUntil;

                  return (
                    <div
                      key={item.id}
                      className={`number-bubble
                        ${isCurrent ? "selection-current" : ""}
                        ${isComparing ? "selection-checking" : ""}
                        ${isMinimum ? "selection-minimum" : ""}
                        ${isSorted ? "selection-sorted" : ""}
                        `}
                     
                      style={{
                        left: `${
                          ((index + 0.5) / currentStep.array.length) *
                          100
                        }%`,
                      }}
                    >
                      <span>{item.value}</span>
                    </div>
                  );
                })}
              </div>
              <div className="selection-legend">
                <span className="legend-current">Current position</span>
                <span className="legend-checking">Checking element</span>
                <span className="legend-minimum">Current minimum</span>
                <span className="legend-sorted">Sorted element</span>
                </div>

             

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
                Is the checking element smaller than the current
                minimum element?
              </p>
            </div>

            <div className="prediction-bubbles">
              <div className="prediction-bubble">
                {currentStep.array[currentStep.comparingIndex].value}
              </div>

              <span className="prediction-symbol">?</span>

              <div className="prediction-bubble">
                {currentStep.array[currentStep.minIndex].value}
              </div>
            </div>

            {!predictionSubmitted ? (
              <div className="prediction-actions">
                <button onClick={() => submitPrediction(true)}>
                  Yes, Update Minimum!
                </button>

                <button onClick={() => submitPrediction(false)}>
                  No, Keep Current Minimum
                </button>
              </div>
            ) : (
              <div
                className={`prediction-feedback ${
                  prediction === shouldUpdateMin
                    ? "prediction-correct"
                    : "prediction-incorrect"
                }`}
              >
                <h3>
                  {prediction === shouldUpdateMin
                    ? "Correct prediction!"
                    : "Not quite! Here's why."}
                </h3>

                <p>
                  {shouldUpdateMin
                    ? `${currentStep.array[currentStep.comparingIndex].value} is smaller. The minimum index should be updated.`
                    : `${currentStep.array[currentStep.comparingIndex].value} is not smaller than ${currentStep.array[currentStep.minIndex].value}. Keep the current minimum.`}
                </p>
              </div>
            )}
          </section>
        )}

        {/* EXPLANATION */}

        <section className="bubble-explanation">
          <div>
            <span className="topic-category">CODE EXPLANATION</span>
            <h3>What is happening?</h3>
            <p>{currentStep.explanation}</p>
          </div>

          <div>
            <span className="topic-category">LIVE EXECUTION</span>
            <h3>Step {stepIndex + 1}</h3>

            <p>Current action: {currentStep.action}</p>

            <p>
              Array: [
              {currentStep.array
                .map((item) => item.value)
                .join(", ")}
              ]
            </p>
          </div>

          <div>
            <span className="topic-category">
              UNDERSTANDING THE CODE
            </span>

            <h3>Line {currentStep.line}</h3>

            <p>{lineExplanations[currentStep.line]}</p>
          </div>
        </section>

        {/* PERFORMANCE TRACKER */}

        <section className="bubble-stats">
          <div className="bubble-stats-heading">
            <span className="topic-category">
              ALGORITHM ANALYTICS
            </span>

            <h2>Performance Tracker</h2>
            <p>
              Watch the algorithm's operations update in real time.
            </p>
          </div>

          <div className="bubble-stats-grid">
            <div className="bubble-stat-card">
              <span>COMPARISONS</span>
              <strong>{comparisons}</strong>
              <p>Elements checked</p>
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
              <p>Even if the array is already sorted</p>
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

export default SelectionSortPage;
