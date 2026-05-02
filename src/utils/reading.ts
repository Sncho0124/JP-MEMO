const readingMap: Record<string, string> = {
    私: 'わたし',
    毎朝: 'まいあさ',
    起きて: 'おきて',
    顔: 'かお',
    朝ご飯: 'あさごはん',
    電車: 'でんしゃ',
    学校: 'がっこう',
    授業: 'じゅぎょう',
    図書館: 'としょかん',
    日本語: 'にほんご',
    宿題: 'しゅくだい',
    音楽: 'おんがく',
    忙しい: 'いそがしい',
    少しずつ: 'すこしずつ',
    上手: 'じょうず',
    先生: 'せんせい',
    文法: 'ぶんぽう',
    会話: 'かいわ',
    試験: 'しけん',
    練習: 'れんしゅう',
    旅行: 'りょこう',
    予定: 'よてい',
    病院: 'びょういん',
    症状: 'しょうじょう',
    家族: 'かぞく',
    季節: 'きせつ',
    継続: 'けいぞく',
    習慣: 'しゅうかん',
    目標: 'もくひょう',
};

function isHiragana(text: string): boolean {
    return /^[\u3040-\u309fー]+$/.test(text);
}

function isKatakana(text: string): boolean {
    return /^[\u30a0-\u30ffー]+$/.test(text);
}

function katakanaToHiragana(text: string): string {
    return text.replace(/[\u30a1-\u30f6]/g, (char) =>
        String.fromCharCode(char.charCodeAt(0) - 0x60)
    );
}

export function getWordReading(word: string): string | null {
    if (!word.trim()) return null;

    if (readingMap[word]) {
        return readingMap[word];
    }

    if (isHiragana(word)) {
        return word;
    }

    if (isKatakana(word)) {
        return katakanaToHiragana(word);
    }

    return null;
}
