
export interface SearchStep {
  line: number;
  currentIndex: number;
  explanation: string;
  found: boolean;
  finished: boolean;
}

export function linearSearch(
  array: number[],
  target: number
): SearchStep[] {
  const steps: SearchStep[] = [];

  // Line 1: Function begins
  steps.push({
    line: 1,
    currentIndex: -1,
    explanation:
      "The linear_search function starts. It receives the array and the target value.",
    found: false,
    finished: false
  });

  // Line 2: Visit each index
  for (let i = 0; i < array.length; i++) {
    steps.push({
      line: 2,
      currentIndex: i,
      explanation:
        `The loop selects index ${i}. It is now looking at array[${i}].`,
      found: false,
      finished: false
    });

    // Line 3: Compare current element with target
    steps.push({
      line: 3,
      currentIndex: i,
      explanation:
        `Compare ${array[i]} with the target ${target}. ${
          array[i] === target
            ? "The values match!"
            : "They are different, so the search continues."
        }`,
      found: false,
      finished: false
    });

    if (array[i] === target) {
      // Line 4: Return the found index
      steps.push({
        line: 4,
        currentIndex: i,
        explanation:
          `The target ${target} is found at index ${i}. Return this index and stop searching.`,
        found: true,
        finished: true
      });

      return steps;
    }
  }

  // Line 5: Target was not found
  steps.push({
    line: 5,
    currentIndex: -1,
    explanation:
      `Every element has been checked. The target ${target} was not found, so return -1.`,
    found: false,
    finished: true
  });

  return steps;
}
