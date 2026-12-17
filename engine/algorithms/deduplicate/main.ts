export function deduplicate(
  matrix: number[][],
  rankedIndices: number[],
  threshold = 0.775
): number[] {
  const kept: number[] = [];

  for (const idx of rankedIndices) {
    const isDuplicate = kept.some(
      (keptIdx) => matrix[idx][keptIdx] >= threshold
    );
    if (!isDuplicate) {
      kept.push(idx);
    }
  }

  return kept.sort((a, b) => a - b);
}