
export type Graph = Record<string, string[]>;

export type BFSAction =
  | "start"
  | "dequeue"
  | "visit"
  | "enqueue"
  | "skip"
  | "done";

export interface BFSStep {
  line: number;
  action: BFSAction;
  currentNode: string | null;
  visited: string[];
  queue: string[];
  activeEdge: [string, string] | null;
  explanation: string;
}

export const graph: Graph = {
  A: ["B", "C"],
  B: ["D", "E"],
  C: ["F", "G"],
  D: [],
  E: [],
  F: [],
  G: [],
};

export const bfsPythonCode = [
  "from collections import deque",
  "",
  "def bfs(graph, start):",
  "    visited = set()",
  "    queue = deque([start])",
  "",
  "    while queue:",
  "        node = queue.popleft()",
  "",
  "        if node not in visited:",
  "            visited.add(node)",
  "",
  "            for neighbor in graph[node]:",
  "                if neighbor not in visited:",
  "                    queue.append(neighbor)",
];

export function generateBFSSteps(
  startNode: string = "A",
  customGraph: Graph = graph
): BFSStep[] {
  const steps: BFSStep[] = [];

  const visited: string[] = [];
  const queue: string[] = [startNode];

  if (!Object.prototype.hasOwnProperty.call(customGraph, startNode)) {
    return steps;
  }

  const addStep = (
    line: number,
    action: BFSAction,
    currentNode: string | null,
    activeEdge: [string, string] | null,
    explanation: string
  ) => {
    steps.push({
      line,
      action,
      currentNode,
      visited: [...visited],
      queue: [...queue],
      activeEdge,
      explanation,
    });
  };

  addStep(
    4,
    "start",
    null,
    null,
    `Create an empty visited set. We begin BFS from node ${startNode}.`
  );

  addStep(
    5,
    "start",
    null,
    null,
    `Add ${startNode} to the queue. The queue follows First In, First Out (FIFO).`
  );

  while (queue.length > 0) {
    const node = queue.shift()!;

    addStep(
      8,
      "dequeue",
      node,
      null,
      `Remove ${node} from the front of the queue. This is the next node to process.`
    );

    if (!visited.includes(node)) {
      visited.push(node);

      addStep(
        11,
        "visit",
        node,
        null,
        `Mark ${node} as visited so we do not process it again.`
      );

      for (const neighbor of customGraph[node] ?? []) {
        if (!visited.includes(neighbor)) {
          queue.push(neighbor);

          addStep(
            14,
            "enqueue",
            node,
            [node, neighbor],
            `Neighbor ${neighbor} is not visited. Add it to the back of the queue.`
          );
        } else {
          addStep(
            13,
            "skip",
            node,
            [node, neighbor],
            `Neighbor ${neighbor} is already visited. Skip adding it again.`
          );
        }
      }
    }
  }

  addStep(
    7,
    "done",
    null,
    null,
    `The queue is empty. BFS is complete! Traversal order: ${visited.join(" → ")}.`
  );

  return steps;
}
