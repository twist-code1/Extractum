import { STOP_WORDS } from "./stopwords"

export function tokenizeSentences(text: string){
    const tokenization = (words: string[]): Set<string> => {
    const tokens = words
        .map((word) => word.toLowerCase().replace(/\p{P}/gu, ""))
        .filter((word) => word.length >= 3 && !STOP_WORDS.has(word))
        .map((word) => (word.length > 4 ? word.slice(0, -2) : word));

    return new Set(tokens);
    };

    const sentences = text.split(/[.?!]\s*/)
    const valuableSentences = sentences.filter(sentence => sentence.split(" ").length > 4)

    const tokenSets = valuableSentences.map((sentence) =>
        tokenization(sentence.split(" "))
    );

    return { sentences: valuableSentences, tokenSets }
}