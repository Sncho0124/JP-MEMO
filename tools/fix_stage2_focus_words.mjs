import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'src/content/articles');

const stopWords = new Set([
  'です','ます','でした','ました','する','して','した','いる','ある','なる','こと','ため','よう','から','ので','でも','また','そして','しかし','だから','その','この','あの','それ','これ','あれ','ここ','そこ','あそこ','今日','昨日','明日','毎日','時間','言葉','生活','私','あなた'
]);

const trailing = /(では|には|から|まで|より|だけ|とか|など|って|たり|です|ます|した|して|いる|ある|なる|は|が|を|に|で|と|へ|も|の)$/;

function normalizeToken(token) {
  let t = token.trim();
  if (!t) return '';
  for (let i = 0; i < 2; i += 1) {
    const next = t.replace(trailing, '');
    if (next === t) break;
    t = next;
  }
  return t;
}

function tokenize(sentence) {
  const raw = [
    ...(sentence.match(/[一-龯々]{1,}[ぁ-ん]*/g) || []),
    ...(sentence.match(/[ァ-ヶー]{2,}/g) || []),
    ...(sentence.match(/[ぁ-ん]{3,}/g) || []),
  ];

  const out = [];
  for (const tok of raw) {
    const t = normalizeToken(tok);
    if (!t || t.length < 2) continue;
    if (stopWords.has(t)) continue;
    if (!sentence.includes(t)) continue;
    if (!out.includes(t)) out.push(t);
  }
  return out;
}

function chooseFocusWords(sentence, fallback = []) {
  const candidates = tokenize(sentence);
  const picked = [];

  const tryPush = (w) => {
    if (!w || w.length < 2) return;
    if (picked.includes(w)) return;
    // avoid near-duplicate containment like 説明 and 説明する in one sentence
    const overlapped = picked.some((p) => p.includes(w) || w.includes(p));
    if (overlapped) return;
    picked.push(w);
  };

  for (const w of candidates) {
    tryPush(w);
    if (picked.length >= 3) break;
  }

  for (const w of fallback) {
    tryPush(normalizeToken(w));
    if (picked.length >= 3) break;
  }

  if (picked.length < 3) {
    const compact = sentence.replace(/[\s　、。,.!?！？「」]/g, '');
    for (let i = 0; i < compact.length - 1 && picked.length < 3; i += 1) {
      const w = compact.slice(i, i + 2);
      tryPush(w);
    }
  }

  while (picked.length < 3) {
    picked.push(picked[picked.length - 1] || '日本語');
  }

  return picked.slice(0, 3);
}

function buildDistractors(words, answerIndex) {
  const answer = words[answerIndex];
  const pool = words.filter((_, i) => i !== answerIndex);
  const fallback = ['勉強', '練習', '復習', '確認', '計画', '経験'];
  const out = [];

  for (const w of [...pool, ...fallback]) {
    if (!w || w === answer) continue;
    if (w.length < 2) continue;
    if (!out.includes(w)) out.push(w);
    if (out.length >= 3) break;
  }

  while (out.length < 3) {
    out.push('勉強');
  }

  return out.slice(0, 3);
}

for (let day = 8; day <= 30; day += 1) {
  const file = path.join(dir, `day-${day}.json`);
  const article = JSON.parse(fs.readFileSync(file, 'utf8'));

  for (const sentence of article.sentences) {
    const focusWords = chooseFocusWords(sentence.jp, sentence.focusWords || []);
    sentence.focusWords = focusWords;
    sentence.blanks = focusWords.map((answer, i) => ({
      answer,
      hint: `关键词 ${i + 1}`,
      distractors: buildDistractors(focusWords, i),
    }));
  }

  article.highlightedWords = Array.from(new Set(article.sentences.flatMap((s) => s.focusWords)));
  fs.writeFileSync(file, `${JSON.stringify(article, null, 2)}\n`, 'utf8');
}

console.log('fixed focus words for day8-day30');
