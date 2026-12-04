export const TASKS = ["Sales", "Support", "Content", "Paper-work"];
export const TASK_OPTIONS = TASKS.map((t) => ({ value: t, label: t }));

export const TASK_STYLE = {
  Sales: "bg-pulse-50 text-pulse-700",
  Support: "bg-sky-50 text-sky-700",
  Content: "bg-violet-50 text-violet-700",
  "Paper-work": "bg-amber-50 text-amber-700",
};
