import { tokenizeSentences } from "./textrank/tokenizeSentences.js";
import { buildMatrix } from "./textrank/buildMatrix.js";
import { rankSentencesIdx } from "./textrank/rankSentences.js";
import { deduplicate } from "./deduplicate/main.js";

export function pipeline(text: string){
    const { sentences, tokenSets } = tokenizeSentences(text);
    const matrix = buildMatrix(tokenSets);
    const rankedIndices = rankSentencesIdx(matrix);
    const deduplicatedRankedIdxs = deduplicate(matrix, rankedIndices)
    const clearSentences = deduplicatedRankedIdxs.map(idx => sentences[idx])
    return clearSentences
}