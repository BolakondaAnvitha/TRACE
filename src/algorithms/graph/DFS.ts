
export type DFSAction =
  | "start"
  | "pop"
  | "visit"
  | "push"
  | "skip"
  | "done";

export interface DFSStep {
  line: number;
  action: DFSAction;
  currentNode: string | null;
  visited: string[];
  stack: string[];
  activeEdge: [string, string] | null;
  explanation: string;
}

export const dfsPythonCode = [
  "def dfs(graph, start):",
  "    visited = set()",
  "    stack = [start]",
  "",
  "    while stack:",
  "        node = stack.pop()",
  "",
  "        if node not in visited:",
  "            visited.add(node)",
  "",
  "            for neighbor in reversed(graph[node]):",
  "                if neighbor not in visited:",
  "                    stack.append(neighbor)",
];

export function generateDFSSteps(
  graph: Record<string, string[]>,
  startNode: string = "A"
): DFSStep[] {
  const steps: DFSStep[] = [];
  const visited: string[] = [];
  const stack: string[] = [startNode];

  const addStep = (
    line: number,
    action: DFSAction,
    currentNode: string | null,
    activeEdge: [string, string] | null,
    explanation: string
  ) => {
    steps.push({
      line,
      action,
      currentNode,
      visited: [...visited],
      stack: [...stack],
      activeEdge,
      explanation,
    });
  };

  addStep(
    2,
    "start",
    null,
    null,
    "Create an empty set to remember which nodes have been visited."
  );

  addStep(
    3,
    "start",
    null,
    null,
    `Create a stack and push the starting node ${startNode} into it.`
  );

  while (stack.length > 0) {
    const node = stack.pop()!;

    addStep(
      6,
      "pop",
      node,
      null,
      `Remove ${node} from the top of the stack. It is the next node to explore.`
    );

    if (!visited.includes(node)) {
      visited.push(node);

      addStep(
        9,
        "visit",
        node,
        null,
        `Mark ${node} as visited. This prevents us from exploring it again.`
      );

      const neighbors = graph[node] ?? [];

      for (const neighbor of [...neighbors].reverse()) {
        if (!visited.includes(neighbor)) {
          stack.push(neighbor);

          addStep(
            13,
            "push",
            node,
            [node, neighbor],
            `Push ${neighbor} onto the stack. It will be explored later.`
          );
        } else {
          addStep(
            12,
            "skip",
            node,
            [node, neighbor],
            `${neighbor} is already visited, so we skip it.`
          );
        }
      }
    }
  }

  addStep(
    5,
    "done",
    null,
    null,
    `The stack is empty. DFS is complete! Traversal order: ${visited.join(" → ")}.`
  );

  return steps;
}
