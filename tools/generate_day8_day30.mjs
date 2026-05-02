import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const lessonsPath = path.join(root, 'data/content_prep/readings_lessons.json');
const outDir = path.join(root, 'src/content/articles');

const lessons = JSON.parse(fs.readFileSync(lessonsPath, 'utf8'));

const stopWords = new Set([
  '今日', '昨日', '明日', '今回', '毎日', '時間', '言葉', '生活',
]);

function sanitizeBody(text) {
  return text.replace(/附录[\s\S]*/u, '').trim();
}

function splitSentences(body) {
  return body
    .split('。')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5)
    .map((s) => `${s}。`);
}

function pickKeywords(sentence) {
  const tokens = sentence.match(/[一-龯々]+|[ァ-ヶー]{2,}/g) || [];
  const uniq = [];
  for (const t of tokens) {
    if (stopWords.has(t)) continue;
    if (!uniq.includes(t)) uniq.push(t);
    if (uniq.length >= 3) break;
  }
  if (uniq.length === 0) {
    const compact = sentence.replace(/[。、「」！？\s]/g, '');
    const fallback = compact.slice(0, 2) || '日本';
    uniq.push(fallback);
  }
  while (uniq.length < 3) {
    uniq.push(uniq[uniq.length - 1]);
  }
  return uniq;
}

function buildDistractors(words, currentIndex) {
  const pool = words.filter((_, i) => i !== currentIndex);
  const fallback = ['勉強', '生活', '時間', '言葉', '練習', '経験'];
  const result = [];
  for (const w of pool.concat(fallback)) {
    if (!result.includes(w)) result.push(w);
    if (result.length >= 3) break;
  }
  return result;
}

function makeArticle(dayNumber, title, theme, body) {
  const sentences = splitSentences(body);
  const sentenceObjs = sentences.map((jp, idx) => {
    const focusWords = pickKeywords(jp);
    const blanks = focusWords.map((answer, i) => ({
      answer,
      hint: `关键词 ${i + 1}`,
      distractors: buildDistractors(focusWords, i),
    }));

    return {
      id: `d${dayNumber}s${idx + 1}`,
      jp,
      cn: '（中文释义待补充）',
      focusWords,
      blanks,
    };
  });

  const highlightedWords = Array.from(new Set(sentenceObjs.flatMap((s) => s.focusWords)));

  return {
    id: `day-${dayNumber}`,
    title: `Day ${dayNumber}｜${title}`,
    theme,
    articleText: sentences.join(''),
    highlightedWords,
    sentences: sentenceObjs,
  };
}

const extraArticles = [
  { title: '时间管理', theme: '学习方法', body: '朝に今日の予定をメモすると、やることがはっきりします。大きい課題は小さい作業に分けると、気持ちが楽になります。時間を決めて集中し、終わったら短く休みます。夜には一日の結果を確認して、明日の準備をします。無理をしすぎず、続けられる計画を作ることが大切です。' },
  { title: '健康习惯', theme: '健康', body: '毎日同じ時間に寝て起きると、体の調子が整います。食事では野菜とたんぱく質を意識して取ります。水分をこまめに飲むと、集中力も保ちやすくなります。長く座る日は、途中で立って軽く体を動かします。小さな習慣を続けることが、健康への近道です。' },
  { title: '通勤与移动', theme: '交通', body: '朝の通勤時間は電車が混みやすいです。早めに家を出ると、慌てずに移動できます。乗り換えの前に路線情報を確認しておくと安心です。移動中は本を読んだり、単語を復習したりします。少しの工夫で、通勤時間を有効に使えます。' },
  { title: '购物决策', theme: '消费', body: '買い物をする前に、必要な物をリストに書きます。値段だけでなく、品質や使いやすさも比べます。セール品でも本当に必要かを一度考えます。家に帰った後、無駄な買い物がなかったか確認します。計画的に買うと、お金も時間も節約できます。' },
  { title: '数字与金钱', theme: '基础能力', body: '生活では数字を正確に読む力が必要です。値段や割引率を理解すると、買い物の判断がしやすくなります。家計を簡単に記録すると、お金の流れが見えてきます。毎月の固定費を見直すだけでも効果があります。小さな改善を積み重ねることが大切です。' },
  { title: '天气与出行', theme: '生活', body: '出かける前に天気予報を確認します。雨の日は傘だけでなく、滑りにくい靴も準備します。夏は水分補給を意識し、冬は防寒をしっかりします。急な天気の変化に備えると、予定が崩れにくくなります。天気に合わせた行動が一日を快適にします。' },
  { title: '复盘习惯', theme: '学习方法', body: '一日の終わりに、うまくできたことを三つ書きます。次に、改善したい点を一つだけ決めます。課題を増やしすぎないことが継続のコツです。前日のメモを見返すと、自分の成長に気づけます。短い復盤を毎日続けると、行動が安定します。' },
  { title: '人际沟通', theme: '会话', body: '会話では相手の話を最後まで聞くことが大切です。分からない時は、遠慮せずに確認します。意見が違っても、まず相手の立場を理解しようとします。感謝の言葉を具体的に伝えると、関係が良くなります。丁寧なコミュニケーションは信頼につながります。' },
  { title: '长期坚持', theme: '心态', body: '大きな目標は、短い期間では結果が見えにくいです。それでも毎日少しずつ進むことで、差が生まれます。調子が悪い日は、最低限の行動だけでも続けます。休む日を決めておくと、無理なく継続できます。続ける力は、才能よりも習慣から生まれます。' },
];

let day = 8;
for (let i = 6; i < lessons.length && day <= 21; i += 1) {
  const lesson = lessons[i];
  const article = makeArticle(day, lesson.title, '阅读强化', sanitizeBody(lesson.body));
  fs.writeFileSync(path.join(outDir, `day-${day}.json`), `${JSON.stringify(article, null, 2)}\n`, 'utf8');
  day += 1;
}

for (const extra of extraArticles) {
  if (day > 30) break;
  const article = makeArticle(day, extra.title, extra.theme, extra.body);
  fs.writeFileSync(path.join(outDir, `day-${day}.json`), `${JSON.stringify(article, null, 2)}\n`, 'utf8');
  day += 1;
}

if (day <= 30) {
  throw new Error(`Not enough generated days, stopped at day-${day - 1}`);
}

console.log('Generated day-8 to day-30 JSON files.');
