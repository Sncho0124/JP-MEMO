import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'src/content/articles');
const stop = new Set(['今日','昨日','明日','毎日','時間','言葉','生活']);

function normalizeToken(token){
  let t = token;
  t = t.replace(/(では|には|から|まで|だけ|より)$/,'');
  t = t.replace(/[はがをにでとものへや]$/,'');
  return t;
}

function candidates(sentence){
  const out=[];
  const kanji = sentence.match(/[一-龯々]{2,}[ぁ-ん]*/g) || [];
  const kata = sentence.match(/[ァ-ヶー]{2,}/g) || [];
  for(const raw of [...kanji, ...kata]){
    const w=normalizeToken(raw.trim());
    if(!w || w.length<2) continue;
    if(stop.has(w)) continue;
    if(!out.includes(w)) out.push(w);
  }
  if(out.length===0){
    out.push('日本語');
  }
  while(out.length<3){
    out.push(out[out.length-1]);
  }
  return out.slice(0,3);
}

function distractors(words, i){
  const pool = words.filter((_,idx)=>idx!==i);
  const fallback=['勉強','練習','復習','確認'];
  const d=[];
  for(const w of [...pool,...fallback]){ if(!d.includes(w)) d.push(w); if(d.length===3) break; }
  return d;
}

for(let d=8; d<=30; d++){
  const file=path.join(dir,`day-${d}.json`);
  const article=JSON.parse(fs.readFileSync(file,'utf8'));
  for(const s of article.sentences){
    const fw=candidates(s.jp);
    s.focusWords=fw;
    s.blanks=fw.map((answer,i)=>({answer,hint:`关键词 ${i+1}`,distractors:distractors(fw,i)}));
  }
  article.highlightedWords=Array.from(new Set(article.sentences.flatMap(s=>s.focusWords)));
  fs.writeFileSync(file,JSON.stringify(article,null,2)+'\n');
}
console.log('refined day8-30 focus words (conservative)');
