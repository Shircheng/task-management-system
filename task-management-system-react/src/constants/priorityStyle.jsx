import { TaskPriority } from "./taskPriority";

export const PRIORITY_STYLE = {
  [TaskPriority.LOW]:    { bg: "#dcfce7", color: "#14532d" },
  [TaskPriority.MEDIUM]: { bg: "#fef3c7", color: "#78350f" },
  [TaskPriority.HIGH]:   { bg: "#fee2e2", color: "#7f1d1d" },
};