
export interface InsertionItem {
  id: number;
  value: number;
}

export interface InsertionSortStep {
  line: number;
  array: InsertionItem[];
  currentIndex: number;
  comparingIndex: number;
  keyId: number;
  keyValue: number;
  sortedUntil: number;
  explanation: string;
  action: "start" | "key" | "compare" | "shift" | "insert" | "done";
}

export function insertionSort(input: number[]): InsertionSortStep[] {
  const array: InsertionItem[] = input.map((value, index) => ({
    id: index,
    value,
  }));

  const steps: InsertionSortStep[] = [];

  const saveStep = (
    line: number,
    currentIndex: number,
    comparingIndex: number,
    keyId: number,
    keyValue: number,
    sortedUntil: number,
    explanation: string,
    action: InsertionSortStep["action"]
  ) => {
    steps.push({
      line,
      array: array.map((item) => ({ ...item })),
      currentIndex,
      comparingIndex,
      keyId,
      keyValue,
      sortedUntil,
      explanation,
      action,
    });
  };

  saveStep(
    1, -1, -1, -1, 0, 1,
    "Start Insertion Sort. The first element is considered sorted.",
    "start"
  );

  for (let i = 1; i < array.length; i++) {
    const key = { ...array[i] };

    saveStep(
      2, i, -1, key.id, key.value, i,
      `Start pass ${i}. Select ${key.value} as the key to insert.`,
      "start"
    );

    saveStep(
      3, i, -1, key.id, key.value, i,
      `Store ${key.value} as the key element.`,
      "key"
    );

    let j = i - 1;

    saveStep(
      4, i, j, key.id, key.value, i,
      `Start checking elements to the left of ${key.value}.`,
      "compare"
    );

    while (j >= 0 && array[j].value > key.value) {
      saveStep(
        5, i, j, key.id, key.value, i,
        `Compare ${array[j].value} with key ${key.value}. The current element is larger.`,
        "compare"
      );

      array[j + 1] = { ...array[j] };

      saveStep(
        6, i, j, key.id, key.value, i,
        `Shift ${array[j + 1].value} one position to the right.`,
        "shift"
      );

      j--;

      saveStep(
        7, i, j, key.id, key.value, i,
        "Move one position to the left to continue checking.",
        "compare"
      );
    }

    if (j >= 0) {
      saveStep(
        5, i, j, key.id, key.value, i,
        `${array[j].value} is not greater than ${key.value}. Stop shifting.`,
        "compare"
      );
    }

    array[j + 1] = key;

    saveStep(
      8, i, j + 1, key.id, key.value, i + 1,
      `Insert ${key.value} at position ${j + 1}. The sorted portion grows.`,
      "insert"
    );
  }

  saveStep(
    9, -1, -1, -1, 0, array.length,
    "Insertion Sort is complete. The entire array is sorted!",
    "done"
  );

  return steps;
}
