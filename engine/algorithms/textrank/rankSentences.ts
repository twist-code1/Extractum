export function rankSentencesIdx(matrix: number[][]){
  const size = matrix.length
  const d = 0.85
  let scores = Array(size).fill(1/size)
  const rowSums = matrix.map(row => row.reduce((res, cur) => res + cur, 0))

  for (let iter = 0; iter < 20; iter++){
    const nextScores = Array(size).fill((1 - d) / size)
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if(i == j || rowSums[j] === 0 || matrix[j][i] === 0) continue;
        nextScores[i] += d * (matrix[j][i] / rowSums[j]) * scores[j]
      }
    }
    scores = nextScores;
  }
  return scores
    .map((score, index) => ({ score, index }))
    .sort((a, b) => b.score - a.score)
    .map((item) => item.index);
}