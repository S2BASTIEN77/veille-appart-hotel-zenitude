export type ReliabilityCriteria = {
  author: number;
  date: number;
  sources: number;
  proposals: number;
  intention: number;
};

export function calculateReliability(criteria: ReliabilityCriteria): number | null {
  const values = Object.values(criteria);
  if (values.length !== 5) return null;
  if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 2)) return null;
  return values.reduce((total, value) => total + value, 0);
}
