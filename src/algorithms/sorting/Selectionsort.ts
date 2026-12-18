
export interface SelectionItem {
  id: number;
  value: number;
}

export interface SelectionSortStep {
  line: number;
  array: SelectionItem[];
  currentIndex: number;
  comparingIndex: number;
  minIndex: number;
  sortedUntil: number;
  explanation: string;
  action: "start" | "compare" | "new-min" | "pass" | "swap" | "done";
}

export function selectionSort(input: number[]): SelectionSortStep[] {
  const array: SelectionItem[] = input.map((value, index) => ({
    id: index,
    value,
  }));

  const steps: SelectionSortStep[] = [];

  const saveStep = (
    line: number,
    currentIndex: number,
    comparingIndex: number,
    minIndex: number,
    sortedUntil: number,
    explanation: string,
    action: SelectionSortStep["action"]
  ) => {
    steps.push({
      line,
      array: array.map((item) => ({ ...item })),
      currentIndex,
      comparingIndex,
      minIndex,
      sortedUntil,
      explanation,
      action,
    });
  };

  saveStep(1, 0, -1, 0, 0,
    "Start Selection Sort with the given array.", "start");

  for (let i = 0; i < array.length - 1; i++) {
    let minIndex = i;

    saveStep(2, i, -1, minIndex, i,
      `Start pass ${i + 1}. Assume ${array[i].value} is the smallest element.`,
      "start");

    for (let j = i + 1; j < array.length; j++) {
      saveStep(3, i, j, minIndex, i,
        `Compare ${array[j].value} with the current minimum ${array[minIndex].value}.`,
        "compare");

      if (array[j].value < array[minIndex].value) {
        minIndex = j;

        saveStep(4, i, j, minIndex, i,
          `${array[minIndex].value} is smaller. Update the minimum position.`,
          "new-min");
      }
    }

    if (minIndex !== i) {
      [array[i], array[minIndex]] = [array[minIndex], array[i]];

      saveStep(5, i, minIndex, minIndex, i,
        `Swap ${array[minIndex].value} with ${array[i].value}.`,
        "swap");
    }

    saveStep(6, i, -1, i, i + 1,
      `Pass ${i + 1} completed. Position ${i} is now sorted.`,
      "pass");
  }

  saveStep(7, -1, -1, -1, array.length,
    "Selection Sort is complete. The array is sorted!",
    "done");

  return steps;
}
