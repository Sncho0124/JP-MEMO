import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'src/content/articles');

const stopWords = new Set([
  'です','ます','でした','ました','する','した','して','いる','ある','なる','こと','ため','よう','から','ので','では','には','とも','でも','また','その','この','あの','そして','しかし','だから','とても','すぐ','少し',
]);

const cnMap = [
  ['私は', '我'], ['私', '我'], ['あなた', '你'], ['今日', '今天'], ['昨日', '昨天'], ['明日', '明天'],
  ['朝', '早上'], ['昼', '白天'], ['夜', '晚上'], ['学校', '学校'], ['先生', '老师'], ['授業', '课程'],
  ['図書館', '图书馆'], ['日本語', '日语'], ['単語', '单词'], ['勉強', '学习'], ['練習', '练习'],
  ['友達', '朋友'], ['家族', '家人'], ['電車', '电车'], ['病院', '医院'], ['仕事', '工作'],
  ['会議', '会议'], ['時間', '时间'], ['確認', '确认'], ['予定', '计划'], ['旅行', '旅行'],
  ['必要', '需要'], ['大切', '重要'], ['便利', '方便'], ['続け', '坚持'], ['成長', '成长'],
  ['努力', '努力'], ['成功', '成功'], ['失敗', '失败'], ['理由', '理由'], ['方法', '方法'],
  ['結果', '结果'], ['目標', '目标'], ['習慣', '习惯'], ['継続', '持续'], ['健康', '健康'],
  ['天気', '天气'], ['雨', '雨'], ['風', '风'], ['春', '春天'], ['夏', '夏天'], ['秋', '秋天'], ['冬', '冬天'],
];

function tokenize(sentence) {
  const candidates = [];
  const kanjiKana = sentence.match(/[一-龯々]+[ぁ-ん]*/g) || [];
  const kata = sentence.match(/[ァ-ヶー]{2,}/g) || [];
  const hira = sentence.match(/[ぁ-ん]{3,}/g) || [];

  for (const w of [...kanjiKana, ...kata, ...hira]) {
    const t = w.trim();
    if (!t) continue;
    if (t.length < 2) continue;
    if (stopWords.has(t)) continue;
    if (!candidates.includes(t)) candidates.push(t);
  }

  candidates.sort((a, b) => b.length - a.length);
  return candidates;
}

function pickFocusWords(sentence) {
  const tokens = tokenize(sentence).filter((w) => sentence.includes(w));
  const picked = [];

  for (const w of tokens) {
    if (!picked.includes(w)) picked.push(w);
    if (picked.length === 3) break;
  }

  if (picked.length < 3) {
    const fallback = tokens.filter((w) => !picked.includes(w));
    for (const w of fallback) {
      picked.push(w);
      if (picked.length === 3) break;
    }
  }

  while (picked.length < 3) {
    picked.push(picked[picked.length - 1] || '日本語');
  }

  return picked;
}

function buildDistractors(words, idx) {
  const pool = words.filter((_, i) => i !== idx);
  const fallback = ['勉強', '生活', '時間', '言葉', '計画', '確認'];
  const out = [];
  for (const w of [...pool, ...fallback]) {
    if (!out.includes(w)) out.push(w);
    if (out.length === 3) break;
  }
  return out;
}

function roughTranslate(jp) {
  let s = jp.replace(/[。]/g, '').replace(/[、]/g, '，');
  for (const [ja, cn] of cnMap) {
    s = s.split(ja).join(cn);
  }
  s = s
    .replace(/です/g, '')
    .replace(/ます/g, '')
    .replace(/でした/g, '了')
    .replace(/ました/g, '了')
    .replace(/する/g, '做')
    .replace(/した/g, '做了')
    .replace(/いる/g, '')
    .replace(/ある/g, '有');

  s = s.replace(/\s+/g, '');
  if (!s.endsWith('。')) s += '。';
  return `意译：${s}`;
}

for (let day = 8; day <= 30; day += 1) {
  const file = path.join(dir, `day-${day}.json`);
  const article = JSON.parse(fs.readFileSync(file, 'utf8'));

  for (const sentence of article.sentences) {
    const focusWords = pickFocusWords(sentence.jp);
    sentence.focusWords = focusWords;
    sentence.blanks = focusWords.map((answer, idx) => ({
      answer,
      hint: `关键词 ${idx + 1}`,
      distractors: buildDistractors(focusWords, idx),
    }));

    if (sentence.cn.includes('待补充')) {
      sentence.cn = roughTranslate(sentence.jp);
    }
  }

  article.highlightedWords = Array.from(new Set(article.sentences.flatMap((s) => s.focusWords)));
  fs.writeFileSync(file, `${JSON.stringify(article, null, 2)}\n`, 'utf8');
}

console.log('Cleaned day-8 to day-30');
