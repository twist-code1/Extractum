export function getPreviousWord(words: string[], index: number) {
    let i = index - 1;
    while (i >= 0 && (!words[i] || /^\s+$/.test(words[i]))) {
        i--;
    }
    return words[i];
}

export function getNextWord(words: string[], index: number) {
    let i = index + 1;
    while (i < words.length && (!words[i] || /^\s+$/.test(words[i]))) {
        i++;
    }
    return words[i];
}