
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { insertionSort } from "../algorithms/sorting/Insertionsort";

function InsertionSortPage() {
  const [arrayInput, setArrayInput] = useState("5, 2, 4, 1");
  const [inputArray, setInputArray] = useState([5, 2, 4, 1]);
  const [inputError, setInputError] = useState("");

  const steps = insertionSort(inputArray);

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [prediction, setPrediction] = useState<boolean | null>(null);
  const [predictionSubmitted, setPredictionSubmitted] = useState(false);

  const currentStep = steps[stepIndex];

  // Show one prediction only for the actual while-condition check (Python line 5).
  // Lines 4 and 7 are navigation/setup steps, not new prediction questions.
  const isPredictionStep =
    currentStep.action === "compare" &&
    currentStep.line === 5 &&
    currentStep.comparingIndex >= 0 &&
    currentStep.keyId >= 0;

  const shouldShift = isPredictionStep
    ? currentStep.array[currentStep.comparingIndex].value >
      currentStep.keyValue
    : false;

  const codeLines = [
    "def insertion_sort(array):",
    "    for i in range(1, len(array)):",
    "        key = array[i]",
    "        j = i - 1",
    "        while j >= 0 and array[j] > key:",
    "            array[j + 1] = array[j]",
    "            j -= 1",
    "        array[j + 1] = key",
    "    return array",
  ];

  const lineExplanations: Record<number, string> = {
    1: "Define the insertion_sort function. It receives an array.",
    2: "Start from the second element because the first element is already considered sorted.",
    3: "Store the current element in a temporary variable called key.",
    4: "Set j to the position immediately before the key.",
    5: "Check whether the previous element is greater than the key.",
    6: "Move the larger element one position to the right.",
    7: "Move backwards to check the next element.",
    8: "Insert the key into its correct position.",
    9: "Return the sorted array.",
  };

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

  // Continue after prediction feedback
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

  const comparisons = steps
    .slice(0, stepIndex + 1)
    .filter((step) => step.action === "compare").length;

  const shifts = steps
    .slice(0, stepIndex + 1)
    .filter((step) => step.action === "shift").length;

  const insertions = steps
    .slice(0, stepIndex + 1)
    .filter((step) => step.action === "insert").length;

  const progress = Math.round(
    ((stepIndex + 1) / steps.length) * 100
  );

  return (
    <main className="dashboard">
      <nav className="dashboard-nav">
        <Link to="/sorting" className="dashboard-brand">
          TRACE
        </Link>
        <span>INSERTION SORT WORKSPACE</span>
      </nav>

      <section className="workspace">
        <Link to="/sorting" className="back-button">
          ← Back to Sorting
        </Link>

        <div className="workspace-heading">
          <span className="topic-category">
            SORTING / INSERTION SORT
          </span>

          <h1>Insertion Sort</h1>

          <p>
            Watch how each element is picked up and inserted
            into its correct position in the sorted portion.
          </p>
        </div>

        {/* CUSTOM INPUT */}

        <section className="custom-array-panel">
          <div>
            <span className="topic-category">CUSTOM INPUT</span>
            <h3>Build your own array</h3>
            <p>Enter numbers separated by commas.</p>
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
                  : currentStep.action === "shift"
                  ? "Shifting element to the right..."
                  : currentStep.action === "insert"
                  ? "Inserting key into position..."
                  : currentStep.action === "compare"
                  ? "Comparing key with previous element..."
                  : "Insertion Sort in progress"}
              </div>

              {/* KEY ELEMENT */}

              {currentStep.keyId >= 0 && (
                <div className="insertion-key">
                  <span>KEY</span>
                  <div className="key-bubble">
                    {currentStep.keyValue}
                  </div>
                </div>
              )}

              {/* ARRAY */}

              <div className="bubble-array insertion-array">
                {currentStep.array.map((item, index) => {
                  // The key is held separately while larger values shift right.
                  // Before a shift, the vacant slot is j + 1; after a shift, it is j.
                  const emptySlotIndex =
                    currentStep.action === "key"
                      ? currentStep.currentIndex
                      : currentStep.action === "shift"
                      ? currentStep.comparingIndex
                      : currentStep.action === "compare"
                      ? currentStep.comparingIndex + 1
                      : -1;

                  const isEmptySlot =
                    currentStep.keyId >= 0 &&
                    index === emptySlotIndex &&
                    ["key", "compare", "shift"].includes(
                      currentStep.action
                    );

                  if (isEmptySlot) {
                    return (
                      <div
                        key={`empty-${index}`}
                        className="insertion-empty-slot"
                        style={{
                          left: `${
                            ((index + 0.5) / currentStep.array.length) *
                            100
                          }%`,
                        }}
                      />
                    );
                  }

                  const isKey = item.id === currentStep.keyId;
                  const isChecking =
                    index === currentStep.comparingIndex;

                  const isSorted =
                    currentStep.action === "done" ||
                    index < currentStep.sortedUntil;

                  return (
                    <div
                      key={item.id}
                      className={`number-bubble
                        ${isKey ? "insertion-key-item" : ""}
                        ${isChecking ? "insertion-checking" : ""}
                        ${isSorted ? "insertion-sorted" : ""}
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

              <div className="selection-legend insertion-legend">
                <span className="legend-key">Key element</span>
                <span className="legend-checking">
                  Checking element
                </span>
                <span className="legend-sorted">
                  Sorted portion
                </span>
                <span className="legend-unsorted">
                  Unsorted portion
                </span>
              </div>

              <div className="bubble-progress">
                <div className="bubble-progress-label">
                  <span>SORTING PROGRESS</span>
                  <strong>
                    {currentStep.sortedUntil} / {inputArray.length} sorted
                  </strong>
                </div>

                <div className="bubble-progress-track">
                  <div
                    className="bubble-progress-fill"
                    style={{
                      width: `${
                        (currentStep.sortedUntil /
                          inputArray.length) *
                        100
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
                Is the checking element greater than the key?
                Should it move one position to the right?
              </p>
            </div>

            <div className="prediction-bubbles">
              <div className="prediction-bubble">
                {currentStep.array[currentStep.comparingIndex].value}
              </div>

              <span className="prediction-symbol">&gt;</span>

              <div className="prediction-bubble">
                {currentStep.keyValue}
              </div>
            </div>

            {!predictionSubmitted ? (
              <div className="prediction-actions">
                <button onClick={() => submitPrediction(true)}>
                  Yes, Shift Right!
                </button>

                <button onClick={() => submitPrediction(false)}>
                  No, Keep Position
                </button>
              </div>
            ) : (
              <div
                className={`prediction-feedback ${
                  prediction === shouldShift
                    ? "prediction-correct"
                    : "prediction-incorrect"
                }`}
              >
                <h3>
                  {prediction === shouldShift
                    ? "Correct prediction!"
                    : "Not quite! Here's why."}
                </h3>

                <p>
                  {shouldShift
                    ? `${currentStep.array[currentStep.comparingIndex].value} is greater than the key ${currentStep.keyValue}. It should shift right.`
                    : `${currentStep.array[currentStep.comparingIndex].value} is not greater than the key ${currentStep.keyValue}. It should stay in its position.`}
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
              Track comparisons, shifts and insertions as the
              algorithm executes.
            </p>
          </div>

          <div className="bubble-stats-grid">
            <div className="bubble-stat-card">
              <span>COMPARISONS</span>
              <strong>{comparisons}</strong>
              <p>Elements checked</p>
            </div>

            <div className="bubble-stat-card">
              <span>SHIFTS</span>
              <strong>{shifts}</strong>
              <p>Elements moved right</p>
            </div>

            <div className="bubble-stat-card">
              <span>INSERTIONS</span>
              <strong>{insertions}</strong>
              <p>Keys placed</p>
            </div>

            <div className="bubble-stat-card">
              <span>PROGRESS</span>
              <strong>{progress}%</strong>
              <p>Animation progress</p>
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
              <h3>O(n)</h3>
              <p>Already sorted array</p>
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

export default InsertionSortPage;
