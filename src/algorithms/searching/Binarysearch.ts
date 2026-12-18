
export interface BinarySearchStep {
  line: number;
  low: number;
  mid: number;
  high: number;
  comparisons: number;
  explanation: string;
  found: boolean;
  finished: boolean;
  action: "start" | "compare" | "right" | "left" | "found" | "not-found";
}

export function binarySearch(
  array: number[],
  target: number
): BinarySearchStep[] {
  const steps: BinarySearchStep[] = [];

  let low = 0;
  let high = array.length - 1;
  let comparisons = 0;

  const addStep = (
    line: number,
    mid: number,
    explanation: string,
    action: BinarySearchStep["action"],
    found = false,
    finished = false
  ) => {
    steps.push({
      line,
      low,
      mid,
      high,
      comparisons,
      explanation,
      found,
      finished,
      action,
    });
  };

  addStep(
    1,
    -1,
    "Start by setting low to the first index of the array.",
    "start"
  );

  addStep(
    2,
    -1,
    "Set high to the last index of the array.",
    "start"
  );

  while (low <= high) {
    addStep(
      3,
      -1,
      `Check whether low (${low}) is less than or equal to high (${high}). The search range is valid.`,
      "start"
    );

    const mid = Math.floor((low + high) / 2);

    addStep(
      4,
      mid,
      `Calculate the middle index: (${low} + ${high}) // 2 = ${mid}.`,
      "compare"
    );

    comparisons++;

    addStep(
      5,
      mid,
      `Compare the middle element ${array[mid]} with the target ${target}.`,
      "compare"
    );

    if (array[mid] === target) {
      addStep(
        6,
        mid,
        `The middle element matches the target! Return index ${mid}.`,
        "found",
        true,
        true
      );

      return steps;
    }

    if (array[mid] < target) {
      addStep(
        7,
        mid,
        `${array[mid]} is smaller than ${target}. The target must be in the right half.`,
        "right"
      );

      low = mid + 1;

      addStep(
        8,
        mid,
        `Move low to mid + 1 = ${low}. The left half is eliminated.`,
        "right"
      );
    } else {
      addStep(
        9,
        mid,
        `${array[mid]} is greater than ${target}. The target must be in the left half.`,
        "left"
      );

      high = mid - 1;

      addStep(
        10,
        mid,
        `Move high to mid - 1 = ${high}. The right half is eliminated.`,
        "left"
      );
    }
  }

  addStep(
    11,
    -1,
    `The search range is empty. Target ${target} was not found. Return -1.`,
    "not-found",
    false,
    true
  );

  return steps;
}
