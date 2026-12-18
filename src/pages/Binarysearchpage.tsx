
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  binarySearch,
  type BinarySearchStep,
} from "../algorithms/searching/Binarysearch";

const pythonLines = [
  "def binary_search(array, target):",
  "    low = 0",
  "    high = len(array) - 1",
  "    while low <= high:",
  "        mid = (low + high) // 2",
  "        if array[mid] == target:",
  "            return mid",
  "        if array[mid] < target:",
  "            low = mid + 1",
  "        else:",
  "            high = mid - 1",
  "    return -1",
];

const wordExplanations: Record<string, string> = {
  def: "The def keyword defines a function. It gives our algorithm a reusable name.",
  binary_search: "This is the function name. It tells us that we are performing Binary Search.",
  array: "The sorted collection of values that we want to search through.",
  target: "The value we are trying to find in the array.",
  low: "The first index of the part of the array we are currently searching.",
  high: "The last index of the part of the array we are currently searching.",
  len: "The len() function returns the number of elements in the array.",
  while: "The while loop repeats the instructions as long as its condition is true.",
  mid: "The middle index of the current search range.",
  if: "The if keyword checks whether a condition is true.",
  else: "The else block runs when the previous condition is false.",
  return: "The return keyword sends a result back and ends the function.",
  in: "The in keyword is used in Python to check membership or iterate through a sequence.",
};

const lineDescriptions: Record<number, string> = {
  1: "Define a function that receives the sorted array and the target value.",
  2: "Set low to 0 because the first element is at index 0.",
  3: "Set high to the last valid index. len(array) counts the elements, so subtract 1 to get the last index.",
  4: "Continue searching while low is less than or equal to high. This means there are still elements to check.",
  5: "Find the middle index by adding low and high, then dividing by 2 and rounding down.",
  6: "Check whether the middle element is equal to the target.",
  7: "If the middle element matches, return its index.",
  8: "If the middle element is smaller than the target, search the right half.",
  9: "Move low to one position after mid. The left half can be eliminated.",
  10: "Otherwise, the middle element is greater than the target, so search the left half.",
  11: "Move high to one position before mid. The right half can be eliminated.",
  12: "If the search finishes without finding the target, return -1.",
};

function BinarySearchPage() {
  const [arrayText, setArrayText] = useState("10, 20, 30, 40, 50, 60, 70");
  const [targetText, setTargetText] = useState("50");

  const [array, setArray] = useState([10, 20, 30, 40, 50, 60, 70]);
  const [target, setTarget] = useState(50);

  const [steps, setSteps] = useState<BinarySearchStep[]>(() =>
    binarySearch([10, 20, 30, 40, 50, 60, 70], 50)
  );

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedWord, setSelectedWord] = useState("array");
  const [inputError, setInputError] = useState("");

  const [quizAnswer, setQuizAnswer] = useState("");
  const [quizChecked, setQuizChecked] = useState(false);

  const currentStep = steps[stepIndex];

  const isFound = currentStep?.found ?? false;
  const isFinished = currentStep?.finished ?? false;

  const nextStep = () => {
    setIsPlaying(false);
    setStepIndex((previous) => Math.min(previous + 1, steps.length - 1));
  };

  const previousStep = () => {
    setIsPlaying(false);
    setStepIndex((previous) => Math.max(previous - 1, 0));
  };

  const reset = () => {
    setIsPlaying(false);
    setStepIndex(0);
    setQuizAnswer("");
    setQuizChecked(false);
  };

  const runSearch = () => {
    const cleaned = arrayText.trim();

    const parsedArray = cleaned === ""
      ? []
      : cleaned.split(",").map((value) => Number(value.trim()));

    if (parsedArray.some((value) => !Number.isFinite(value))) {
      setInputError("Please enter valid numbers separated by commas.");
      return;
    }

    if (!parsedArray.every((value, index) =>
      index === 0 || parsedArray[index - 1] <= value
    )) {
      setInputError("Binary Search requires a sorted array. Please arrange your numbers in ascending order.");
      return;
    }

    const parsedTarget = Number(targetText);

    if (targetText.trim() === "" || !Number.isFinite(parsedTarget)) {
      setInputError("Please enter a valid target number.");
      return;
    }

    setInputError("");
    setIsPlaying(false);
    setArray(parsedArray);
    setTarget(parsedTarget);
    setSteps(binarySearch(parsedArray, parsedTarget));
    setStepIndex(0);
    setQuizAnswer("");
    setQuizChecked(false);
  };

  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      setStepIndex((index) => {
        if (index >= steps.length - 1) {
          setIsPlaying(false);
          return index;
        }

        return index + 1;
      });
    }, 1200);

    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  useEffect(() => {
    setQuizAnswer("");
    setQuizChecked(false);
  }, [stepIndex]);

  const expectedAnswer = useMemo(() => {
    if (
      currentStep.mid < 0 ||
      currentStep.finished ||
      array.length === 0
    ) {
      return "";
    }

    const middleValue = array[currentStep.mid];

    if (middleValue === target) return "found";
    if (middleValue < target) return "right";
    return "left";
  }, [currentStep, array, target]);

  const quizAvailable =
    currentStep.mid >= 0 &&
    !currentStep.finished &&
    expectedAnswer !== "";

  const quizMessage = !quizChecked
    ? ""
    : quizAnswer === expectedAnswer
      ? "Correct! You predicted the next move."
      : `Not quite. The correct move is: ${
          expectedAnswer === "right"
            ? "Search the right half."
            : expectedAnswer === "left"
              ? "Search the left half."
              : "The target has been found."
        }`;

  const selectLine = (lineNumber: number) => {
    setIsPlaying(false);

    const matchingIndex = steps.findIndex(
      (step) => step.line === lineNumber
    );

    if (matchingIndex !== -1) {
      setStepIndex(matchingIndex);
    }
  };

  return (
    <main className="dashboard binary-workspace">
      <nav className="dashboard-nav">
        <Link to="/searching" className="dashboard-brand">
          TRACE
        </Link>
        <span>BINARY SEARCH WORKSPACE</span>
      </nav>

      <section className="workspace">
        <Link to="/searching" className="back-button">
          ← Back to Searching
        </Link>

        <div className="workspace-heading">
          <span className="topic-category">
            SEARCHING / BINARY SEARCH
          </span>
          <h1>Binary Search</h1>
          <p>
            Divide the search range in half, compare the middle
            element, and move towards the target.
          </p>
        </div>

        {/* Custom input */}
        <section className="binary-input-panel">
          <div>
            <label htmlFor="binary-array">Sorted array</label>
            <input
              id="binary-array"
              value={arrayText}
              onChange={(event) => setArrayText(event.target.value)}
              placeholder="10, 20, 30, 40, 50"
            />
          </div>

          <div>
            <label htmlFor="binary-target">Target value</label>
            <input
              id="binary-target"
              type="number"
              value={targetText}
              onChange={(event) => setTargetText(event.target.value)}
              placeholder="Enter target"
            />
          </div>

          <button className="binary-run-button" onClick={runSearch}>
            Run Search
          </button>
        </section>

        {inputError && (
          <p className="binary-error">{inputError}</p>
        )}

        <div className="workspace-grid binary-main-grid">
          {/* Python code */}
          <section className="code-panel">
            <div className="panel-heading">
              <span>CODE EDITOR</span>
              <span>PYTHON</span>
            </div>

            <div className="code-lines binary-code-lines">
              {pythonLines.map((code, index) => {
                const lineNumber = index + 1;
                const isActive = currentStep.line === lineNumber;

                const words = code.trim().split(/(\b[a-zA-Z_]+\b)/g);

                return (
                  <div
                    key={lineNumber}
                    className={`code-line ${isActive ? "active-line" : ""}`}
                    onClick={() => selectLine(lineNumber)}
                  >
                    <span className="line-number">{lineNumber}</span>
                    <code>
                      {words.map((word, wordIndex) => {
                        const knownWord = wordExplanations[word];

                        return knownWord ? (
                          <button
                            key={wordIndex}
                            className={`code-token ${
                              selectedWord === word ? "selected-token" : ""
                            }`}
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedWord(word);
                            }}
                          >
                            {word}
                          </button>
                        ) : (
                          <span key={wordIndex}>{word}</span>
                        );
                      })}
                    </code>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Visualization */}
          <section className="visual-panel">
            <div className="panel-heading">
              <span>LIVE VISUALIZATION</span>
              <span className="live-status">● LIVE</span>
            </div>

            <div className="binary-visual-status">
              {isFound
                ? `Target ${target} found!`
                : isFinished
                  ? `Target ${target} not found`
                  : "Binary Search in progress"}
            </div>

            <div className="binary-pointer-row">
              <span>LOW: {currentStep.low}</span>
              <span>MID: {currentStep.mid < 0 ? "—" : currentStep.mid}</span>
              <span>HIGH: {currentStep.high}</span>
            </div>

            <div className="binary-array-visual">
              {array.length === 0 ? (
                <p className="binary-empty">The array is empty.</p>
              ) : (
                array.map((value, index) => {
                  const outsideRange =
                    index < currentStep.low || index > currentStep.high;

                  const isMiddle = index === currentStep.mid;
                  const isTarget = isFound && isMiddle;

                  return (
                    <div
                      key={`${index}-${value}`}
                      className={`binary-array-item
                        ${outsideRange ? "binary-eliminated" : ""}
                        ${isMiddle ? "binary-middle" : ""}
                        ${isTarget ? "binary-target-found" : ""}
                      `}
                    >
                      <strong>{value}</strong>
                      <small>{index}</small>

                      <div className="binary-pointer-labels">
                        {index === currentStep.low && !isFinished && (
                          <span>LOW</span>
                        )}
                        {index === currentStep.mid && currentStep.mid >= 0 && (
                          <span>MID</span>
                        )}
                        {index === currentStep.high && !isFinished && (
                          <span>HIGH</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="binary-range-label">
              {currentStep.low <= currentStep.high && array.length > 0
                ? `Active range: index ${currentStep.low} to ${currentStep.high}`
                : "No active search range"}
            </div>

            <div className="binary-stats">
              <div>
                <small>COMPARISONS</small>
                <strong>{currentStep.comparisons}</strong>
              </div>
              <div>
                <small>ARRAY SIZE</small>
                <strong>{array.length}</strong>
              </div>
              <div>
                <small>STEP</small>
                <strong>{stepIndex + 1}/{steps.length}</strong>
              </div>
            </div>

            <div className="line-controls binary-controls">
              <button onClick={reset} disabled={stepIndex === 0}>
                ↺ Reset
              </button>
              <button onClick={previousStep} disabled={stepIndex === 0}>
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
                    if (stepIndex === steps.length - 1) {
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

        {/* Full-width explanation */}
        <section className="binary-explanation-panel">
          <div className="binary-explanation-column">
            <span className="topic-category">CODE EXPLANATION</span>
            <h3>Line {currentStep.line}: What's happening?</h3>
            <p>
              {lineDescriptions[currentStep.line] ??
                currentStep.explanation}
            </p>
          </div>

          <div className="binary-explanation-column">
            <span className="topic-category">LIVE EXECUTION</span>
            <h3>Step {stepIndex + 1} / {steps.length}</h3>
            <p>{currentStep.explanation}</p>
            <small>
              Target: {target} · Comparisons: {currentStep.comparisons}
            </small>
          </div>

          <div className="binary-explanation-column">
            <span className="topic-category">WORD BREAKDOWN</span>
            <h3>{selectedWord}</h3>
            <p>
              {wordExplanations[selectedWord] ??
                "Select a highlighted keyword in the code to understand it."}
            </p>
          </div>
        </section>

        {/* Predict the next step */}
        <section className="binary-quiz-panel">
          <div>
            <span className="topic-category">TEST YOUR UNDERSTANDING</span>
            <h3>Predict the next move</h3>
            <p>
              Based on the current middle element and target, what
              should Binary Search do next?
            </p>
          </div>

          {quizAvailable ? (
            <>
              <div className="binary-quiz-options">
                <button
                  className={quizAnswer === "left" ? "quiz-selected" : ""}
                  onClick={() => {
                    setQuizAnswer("left");
                    setQuizChecked(false);
                  }}
                >
                  Search left half
                </button>
                <button
                  className={quizAnswer === "right" ? "quiz-selected" : ""}
                  onClick={() => {
                    setQuizAnswer("right");
                    setQuizChecked(false);
                  }}
                >
                  Search right half
                </button>
                <button
                  className={quizAnswer === "found" ? "quiz-selected" : ""}
                  onClick={() => {
                    setQuizAnswer("found");
                    setQuizChecked(false);
                  }}
                >
                  Target found
                </button>
              </div>

              <button
                className="binary-run-button"
                disabled={!quizAnswer}
                onClick={() => setQuizChecked(true)}
              >
                Check Answer
              </button>

              {quizChecked && (
                <p className="binary-quiz-feedback">{quizMessage}</p>
              )}
            </>
          ) : (
            <p>
              Advance to a middle-element comparison to try the prediction quiz.
            </p>
          )}
        </section>

        {/* Complexity */}
        <section className="binary-complexity-panel">
          <div>
            <span className="topic-category">ALGORITHM ANALYSIS</span>
            <h3>Complexity Tracker</h3>
          </div>

          <div className="binary-complexity-cards">
            <div>
              <small>BEST CASE</small>
              <strong>O(1)</strong>
              <p>Target is at the middle immediately.</p>
            </div>
            <div>
              <small>AVERAGE CASE</small>
              <strong>O(log n)</strong>
              <p>The search range is repeatedly halved.</p>
            </div>
            <div>
              <small>WORST CASE</small>
              <strong>O(log n)</strong>
              <p>Several halvings are needed before finding the target or exhausting the range.</p>
            </div>
            <div>
              <small>SPACE</small>
              <strong>O(1)</strong>
              <p>Only a fixed number of variables are used.</p>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

export default BinarySearchPage;
