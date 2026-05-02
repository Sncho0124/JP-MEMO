export function normalizeText(text: string): string {
    return text.replace(/[\s　、。,.!?！？]/g, '').trim();
}

export function maskSentence(sentence: string, words: string[]): string {
    let masked = sentence;

    words.forEach((word, index) => {
        masked = masked.replace(word, `［${index + 1}］`);
    });

    return masked;
}