import type { Component } from "svelte";
import MajorTool from "./MajorTool.svelte";
import MorseTool from "./MorseTool.svelte";
import type { Group } from "./quizzes";

export interface Tool {
  /** Used in the URL, e.g. #morse-translator */
  id: string;
  name: string;
  /** Shares the color of these quizzes. */
  group: Group;
  component: Component<{ name: string }>;
}

export const tools: Tool[] = [
  { id: "morse-translator", name: "Morse translator", group: "morse", component: MorseTool },
  { id: "major-converter", name: "Major system converter", group: "major", component: MajorTool },
];
