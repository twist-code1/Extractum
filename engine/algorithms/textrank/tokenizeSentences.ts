import { STOP_WORDS } from "./stopwords.js"
import { tokenization } from "../tokenization/main.js";
export function tokenizeSentences(text: string){
    const tokenizeWords = (words: string[]): Set<string> => {
    const tokens = words
        .map((word) => word.toLowerCase().replace(/\p{P}/gu, ""))
        .filter((word) => word.length >= 3 && !STOP_WORDS.has(word))
        .map((word) => (word.length > 4 ? word.slice(0, -2) : word));

    return new Set(tokens);
    };

    const sentences = tokenization(text)
    const valuableSentences = sentences.filter(sentence => sentence.trim().split(/\s+/).length > 4)

    const tokenSets = valuableSentences.map((sentence) =>
        tokenizeWords(sentence.split(" "))
    );

    return { sentences: valuableSentences, tokenSets }
}