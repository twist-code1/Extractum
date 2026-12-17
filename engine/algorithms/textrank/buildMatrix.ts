import {cosineSimilarity} from "../deduplicate/cosineSimilarity.ts"

export function buildMatrix (tokenSets: Set<string>[]): number[][] {
  const size = tokenSets.length;

  const result: number[][] = Array.from({ length: size }, () =>
    Array(size).fill(0)
  );

  for (let i = 0; i < size; i++) {
    for (let j = i + 1; j < size; j++) {
      const score = cosineSimilarity(tokenSets[i], tokenSets[j]);
      result[i][j] = score;
      result[j][i] = score;
    }
  }
  return result;
};

