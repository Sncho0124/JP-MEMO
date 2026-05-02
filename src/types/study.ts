export type StudyStage = 'preview' | 'blanks' | 'writeBlanks' | 'typing';

export interface BlankItem {
    answer: string;
    hint: string;
    distractors?: string[];
}

export interface Sentence {
    id: string;
    jp: string;
    cn: string;
    focusWords: string[];
    blanks: BlankItem[];
}

export interface Article {
    id: string;
    title: string;
    theme: string;
    articleText: string;
    highlightedWords: string[];
    sentences: Sentence[];
}

export interface StudySnapshot {
    articleId: string;
    sentenceIndex: number;
    stage: StudyStage;
    blankInputs: Record<string, string>;
    typedSentence: string;
    completed: boolean;
    updatedAt: string;
}

export interface ProgressSummary {
    completedArticleIds: string[];
    lastCompletedAt?: string;
}