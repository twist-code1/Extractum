export function cosineSimilarity(set1: Set<string>, set2: Set<string>){
      if (set1.size === 0 || set2.size === 0) return 0;
      let intersection = 0
      for(const word of set1){
        if(set2.has(word)){
          intersection++
        }
      }
      if (intersection === 0) return 0;
      return Number((intersection / Math.sqrt(set1.size * set2.size)).toFixed(4))
}