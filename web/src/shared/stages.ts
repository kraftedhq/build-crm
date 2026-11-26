export const stages: Record<string, string> = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
  ON_HOLD: 'On hold'
};

export const workActivityStages = [
  { value: 'PLANNED', label: 'Planned' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'DONE', label: 'Done' },
  { value: 'ON_HOLD', label: 'On hold' }
];

export const workActivityStageLabels: Record<string, string> = Object.fromEntries(
  workActivityStages.map((stage) => [stage.value, stage.label])
);
