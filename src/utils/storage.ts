import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProgressSummary, StudySnapshot } from '../types/study';

const STUDY_PREFIX = 'jpMemo.study.';
const SUMMARY_KEY = 'jpMemo.progress.summary';
const BLANK_PASS_COUNT_KEY = 'jpMemo.blankPassCount';

const defaultSummary: ProgressSummary = {
    completedArticleIds: [],
};

export async function getStudySnapshot(
    articleId: string
): Promise<StudySnapshot | null> {
    try {
        const raw = await AsyncStorage.getItem(`${STUDY_PREFIX}${articleId}`);
        return raw ? (JSON.parse(raw) as StudySnapshot) : null;
    } catch (error) {
        console.error('getStudySnapshot error:', error);
        return null;
    }
}

export async function saveStudySnapshot(snapshot: StudySnapshot): Promise<void> {
    try {
        await AsyncStorage.setItem(
            `${STUDY_PREFIX}${snapshot.articleId}`,
            JSON.stringify(snapshot)
        );
    } catch (error) {
        console.error('saveStudySnapshot error:', error);
    }
}

export async function clearStudySnapshot(articleId: string): Promise<void> {
    try {
        await AsyncStorage.removeItem(`${STUDY_PREFIX}${articleId}`);
    } catch (error) {
        console.error('clearStudySnapshot error:', error);
    }
}

export async function getProgressSummary(): Promise<ProgressSummary> {
    try {
        const raw = await AsyncStorage.getItem(SUMMARY_KEY);
        return raw ? (JSON.parse(raw) as ProgressSummary) : defaultSummary;
    } catch (error) {
        console.error('getProgressSummary error:', error);
        return defaultSummary;
    }
}

export async function markArticleCompleted(articleId: string): Promise<void> {
    try {
        const summary = await getProgressSummary();

        if (!summary.completedArticleIds.includes(articleId)) {
            const next: ProgressSummary = {
                completedArticleIds: [...summary.completedArticleIds, articleId],
                lastCompletedAt: new Date().toISOString(),
            };

            await AsyncStorage.setItem(SUMMARY_KEY, JSON.stringify(next));
        }
    } catch (error) {
        console.error('markArticleCompleted error:', error);
    }
}

export async function getBlankPassCount(sentenceId: string): Promise<number> {
    try {
        const raw = await AsyncStorage.getItem(BLANK_PASS_COUNT_KEY);
        const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
        return map[sentenceId] ?? 0;
    } catch (error) {
        console.error('getBlankPassCount error:', error);
        return 0;
    }
}

export async function increaseBlankPassCount(sentenceId: string): Promise<number> {
    try {
        const raw = await AsyncStorage.getItem(BLANK_PASS_COUNT_KEY);
        const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
        const nextCount = (map[sentenceId] ?? 0) + 1;
        map[sentenceId] = nextCount;
        await AsyncStorage.setItem(BLANK_PASS_COUNT_KEY, JSON.stringify(map));
        return nextCount;
    } catch (error) {
        console.error('increaseBlankPassCount error:', error);
        return 0;
    }
}