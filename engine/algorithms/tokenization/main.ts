import { abbreviations } from "./abbrevations.js"
import { getNextWord, getPreviousWord } from "./adjacentWords.js"

const abbreviationsSet = new Set(abbreviations.map(item => item.toLowerCase()))

export function tokenization(text: string): string[] {
    const rawWords = text.split(/(\s+|[.?!]+[\])}"'»”]*|[,;:]+)/).filter(Boolean)
    let sentence = ""
    const sentences: string[] = []

    for (let i = 0; i < rawWords.length; i++) {
        const curr = rawWords[i]
        const nextRaw = rawWords[i + 1]
        const prev = getPreviousWord(rawWords, i)
        const next = getNextWord(rawWords, i)

        if (!prev || !next) {
            sentence += curr
            continue
        }

        if (/^[.?!]+[\])}"'»”]*$/.test(curr) && nextRaw && /^\s+$/.test(nextRaw)) {
            const prevWord = prev.replace(/[\])}"'»”]+$/, "")
            const nextWord = next.replace(/^[\[(\{"'«„]+/, "")

            const isAbbreviation = abbreviationsSet.has(
                `${prevWord.toLowerCase()}${curr[0]}`
            )
            
            const isInitial = /^\p{Lu}$/u.test(prevWord) && curr[0] === "."

            const isNewSentence = /^\p{Lu}/u.test(nextWord)

            if (isNewSentence && !isAbbreviation && !isInitial) {
                sentences.push((sentence + curr).trim())
                sentence = ""
                continue
            }
        }

        sentence += curr
    }

    if (sentence.trim()) {
        sentences.push(sentence.trim())
    }

    return sentences
}