import { TaskStatus } from './taskStatus'

export const TASKS_COLUMNS = [
  {
    status: TaskStatus.PENDING,
    label: "Pending",
    labelBg: "#4788ff",
    panelBg: "#dcebfa"
  },
  {
    status: TaskStatus.IN_PROGRESS,
    label: "In Progress",
    labelBg: "#eb8e20",
    panelBg: "#f5f2ea",
  },
  {
    status: TaskStatus.COMPLETED,
    label: "Completed",
    labelBg: "#11c0bd",
    panelBg: "#def1f4",
  },
];