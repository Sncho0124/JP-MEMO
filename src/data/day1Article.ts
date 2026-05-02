import type { Article } from '../types/study';

export const day1Article: Article = {
    id: 'day-1',
    title: 'Day 1｜朝から夜まで',
    theme: '日常生活',
    articleText:
        '私は毎朝七時に起きて、顔を洗ってから朝ご飯を食べます。朝ご飯の後で、電車で学校に行きます。授業が終わったら、図書館で日本語の本を読みます。家に帰ってから宿題をして、夜は少し音楽を聞きます。忙しい一日ですが、毎日少しずつ勉強すれば、きっと上手になります。',
    highlightedWords: [
        '毎朝',
        '起きて',
        '顔',
        '朝ご飯',
        '電車',
        '学校',
        '授業',
        '図書館',
        '日本語',
        '宿題',
        '音楽',
        '忙しい',
        '少しずつ',
        '上手',
    ],
    sentences: [
        {
            id: 's1',
            jp: '私は毎朝七時に起きて、顔を洗ってから朝ご飯を食べます。',
            cn: '我每天早上七点起床，洗脸后吃早饭。',
            focusWords: ['毎朝', '起きて', '顔', '朝ご飯'],
            blanks: [
                { answer: '毎朝', hint: '每天早上', distractors: ['毎日', '今朝', '夕方'] },
                { answer: '起きて', hint: '起床（て形）', distractors: ['寝て', '歩いて', '見て'] },
                { answer: '朝ご飯', hint: '早餐', distractors: ['昼ご飯', '晩ご飯', 'お菓子'] },
            ],
        },
        {
            id: 's2',
            jp: '朝ご飯の後で、電車で学校に行きます。',
            cn: '早饭后，我坐电车去学校。',
            focusWords: ['後で', '電車', '学校'],
            blanks: [
                { answer: '後で', hint: '……之后', distractors: ['前で', '途中で', 'すぐ'] },
                { answer: '電車', hint: '电车', distractors: ['自転車', '車', 'バス'] },
                { answer: '学校', hint: '学校', distractors: ['会社', '病院', '図書館'] },
            ],
        },
        {
            id: 's3',
            jp: '授業が終わったら、図書館で日本語の本を読みます。',
            cn: '下课后，我在图书馆读日语书。',
            focusWords: ['授業', '図書館', '日本語', '読みます'],
            blanks: [
                { answer: '授業', hint: '课程', distractors: ['会議', '仕事', '宿題'] },
                { answer: '図書館', hint: '图书馆', distractors: ['学校', '公園', '銀行'] },
                { answer: '読みます', hint: '读', distractors: ['書きます', '聞きます', '見ます'] },
            ],
        },
        {
            id: 's4',
            jp: '家に帰ってから宿題をして、夜は少し音楽を聞きます。',
            cn: '回家后做作业，晚上听一会儿音乐。',
            focusWords: ['帰って', '宿題', '音楽', '聞きます'],
            blanks: [
                { answer: '帰って', hint: '回去（て形）', distractors: ['行って', '来て', '立って'] },
                { answer: '宿題', hint: '作业', distractors: ['仕事', '質問', '約束'] },
                { answer: '音楽', hint: '音乐', distractors: ['映画', '写真', '雑誌'] },
            ],
        },
        {
            id: 's5',
            jp: '忙しい一日ですが、毎日少しずつ勉強すれば、きっと上手になります。',
            cn: '虽然一天很忙，但如果每天一点点学习，一定会越来越好。',
            focusWords: ['忙しい', '毎日', '少しずつ', '勉強', '上手'],
            blanks: [
                { answer: '忙しい', hint: '忙', distractors: ['暇', '静か', '元気'] },
                { answer: '少しずつ', hint: '一点点地', distractors: ['たくさん', 'すぐ', '急に'] },
                { answer: '上手', hint: '擅长/熟练', distractors: ['有名', '便利', '特別'] },
            ],
        },
    ],
};