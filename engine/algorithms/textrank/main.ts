import { tokenizeSentences } from "./tokenizeSentences";
import { buildMatrix } from "./buildMatrix";
import { rankSentences } from "./rankSentences";

export function textRank(text: string){
    const { sentences, tokenSets } = tokenizeSentences(text);
    const matrix = buildMatrix(tokenSets);
    const rankedIndices = rankSentences(matrix);
    const topSentence = sentences[rankedIndices[0]];

    return topSentence;
}