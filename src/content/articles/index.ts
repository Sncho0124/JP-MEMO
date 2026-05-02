import type { Article } from '../../types/study';

import day1 from './day-1.json';
import day2 from './day-2.json';
import day3 from './day-3.json';
import day4 from './day-4.json';
import day5 from './day-5.json';
import day6 from './day-6.json';
import day7 from './day-7.json';
import day8 from './day-8.json';
import day9 from './day-9.json';
import day10 from './day-10.json';
import day11 from './day-11.json';
import day12 from './day-12.json';
import day13 from './day-13.json';
import day14 from './day-14.json';
import day15 from './day-15.json';
import day16 from './day-16.json';
import day17 from './day-17.json';
import day18 from './day-18.json';
import day19 from './day-19.json';
import day20 from './day-20.json';
import day21 from './day-21.json';
import day22 from './day-22.json';
import day23 from './day-23.json';
import day24 from './day-24.json';
import day25 from './day-25.json';
import day26 from './day-26.json';
import day27 from './day-27.json';
import day28 from './day-28.json';
import day29 from './day-29.json';
import day30 from './day-30.json';

export const articleMap: Record<string, Article> = {
    'day-1': day1 as Article,
    'day-2': day2 as Article,
    'day-3': day3 as Article,
    'day-4': day4 as Article,
    'day-5': day5 as Article,
    'day-6': day6 as Article,
    'day-7': day7 as Article,
    'day-8': day8 as Article,
    'day-9': day9 as Article,
    'day-10': day10 as Article,
    'day-11': day11 as Article,
    'day-12': day12 as Article,
    'day-13': day13 as Article,
    'day-14': day14 as Article,
    'day-15': day15 as Article,
    'day-16': day16 as Article,
    'day-17': day17 as Article,
    'day-18': day18 as Article,
    'day-19': day19 as Article,
    'day-20': day20 as Article,
    'day-21': day21 as Article,
    'day-22': day22 as Article,
    'day-23': day23 as Article,
    'day-24': day24 as Article,
    'day-25': day25 as Article,
    'day-26': day26 as Article,
    'day-27': day27 as Article,
    'day-28': day28 as Article,
    'day-29': day29 as Article,
    'day-30': day30 as Article,
};

export const articleOrder = Object.keys(articleMap).sort((a, b) => {
    const dayA = Number(a.replace('day-', ''));
    const dayB = Number(b.replace('day-', ''));
    return dayA - dayB;
});

export function getArticleById(id: string): Article {
    const article = articleMap[id];
    if (!article) {
        throw new Error(`Article not found: ${id}`);
    }
    return article;
}

export function getTodayArticle(): Article {
    return getArticleById(articleOrder[0]);
}

export function getArticleOrDefault(id?: string): Article {
    if (!id) {
        return getTodayArticle();
    }
    return articleMap[id] ?? getTodayArticle();
}
