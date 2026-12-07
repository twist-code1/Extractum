const sim = (set1: Set<string>, set2: Set<string>) => {
    if (set1.size === 0 || set2.size === 0) return 0;
    let intersection = 0;
    for(const word of set1){
        if(set2.has(word)){
            intersection++;
        }
    }
    if (intersection === 0) return 0;
    return intersection / ( Math.log(set1.size + 1) + Math.log(set2.size + 1) )
}

export function buildMatrix (tokenSets: Set<string>[]): number[][] {
  const size = tokenSets.length;

  const result: number[][] = Array.from({ length: size }, () =>
    Array(size).fill(0)
  );

  for (let i = 0; i < size; i++) {
    for (let j = i + 1; j < size; j++) {
      const score = sim(tokenSets[i], tokenSets[j]);
      result[i][j] = score;
      result[j][i] = score;
    }
  }

  return result;
};

