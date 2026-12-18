
export interface BubbleItem {
  id: number;
  value: number;
}

export interface BubbleSortStep {
  line: number;
  array: BubbleItem[];
  comparing: number[];
  swapped: boolean;
  sortedFrom: number;
  explanation: string;
  action: "start" | "compare" | "swap" | "pass" | "done";
}

export function bubbleSort(input: number[]): BubbleSortStep[] {
  const array: BubbleItem[] = input.map((value, index) => ({
    id: index,
    value,
  }));

  const steps: BubbleSortStep[] = [];

  const addStep = (
    line: number,
    comparing: number[],
    swapped: boolean,
    sortedFrom: number,
    explanation: string,
    action: BubbleSortStep["action"]
  ) => {
    steps.push({
      line,
      array: array.map((bubble) => ({ ...bubble })),
      comparing,
      swapped,
      sortedFrom,
      explanation,
      action,
    });
  };

  addStep(
    1, [], false, array.length,
    "Start Bubble Sort with the given array.",
    "start"
  );

  for (let i = 0; i < array.length - 1; i++) {
    addStep(
      2, [], false, array.length,
      `Start pass ${i + 1}.`,
      "pass"
    );

    for (let j = 0; j < array.length - i - 1; j++) {
      addStep(
        3, [j, j + 1], false, array.length - i,
        `Compare ${array[j].value} and ${array[j + 1].value}.`,
        "compare"
      );

      if (array[j].value > array[j + 1].value) {
        addStep(
          4, [j, j + 1], false, array.length - i,
          `${array[j].value} is greater than ${array[j + 1].value}. They need to swap.`,
          "compare"
        );

        [array[j], array[j + 1]] =
          [array[j + 1], array[j]];

        addStep(
          5, [j, j + 1], true, array.length - i,
          `Swap completed! ${array[j].value} and ${array[j + 1].value} have exchanged positions.`,
          "swap"
        );
      }
    }

    addStep(
      6, [], false, array.length - i - 1,
      `Pass ${i + 1} completed. The largest remaining element is now in its correct position.`,
      "pass"
    );
  }

  addStep(
    7, [], false, 0,
    "Sorting completed! All elements are in ascending order.",
    "done"
  );

  return steps;
}
