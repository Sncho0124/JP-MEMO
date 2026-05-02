
import { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { getArticleOrDefault } from '../src/content/articles';
import { getWordReading } from '../src/utils/reading';
import type { StudyStage } from '../src/types/study';
import {
    clearStudySnapshot,
    getStudySnapshot,
    markArticleCompleted,
    saveStudySnapshot,
} from '../src/utils/storage';
import { normalizeText } from '../src/utils/text';
import { speakJapanese, stopSpeaking } from '../src/utils/tts';

type Segment =
    | { type: 'text'; value: string }
    | { type: 'blank'; blankIndex: number };

function shuffleArray<T>(array: T[]): T[] {
    const next = [...array];
    for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
    }
    return next;
}

function buildSegments(sentence: string, answers: string[]): Segment[] {
    const segments: Segment[] = [];
    let remaining = sentence;

    answers.forEach((answer, index) => {
        const foundIndex = remaining.indexOf(answer);

        if (foundIndex === -1) {
            if (remaining) {
                segments.push({ type: 'text', value: remaining });
                remaining = '';
            }
            segments.push({ type: 'blank', blankIndex: index });
            return;
        }

        const before = remaining.slice(0, foundIndex);
        const after = remaining.slice(foundIndex + answer.length);

        if (before) {
            segments.push({ type: 'text', value: before });
        }

        segments.push({ type: 'blank', blankIndex: index });
        remaining = after;
    });

    if (remaining) {
        segments.push({ type: 'text', value: remaining });
    }

    return segments;
}

export default function StudyScreen() {
    const params = useLocalSearchParams<{ articleId?: string }>();
    const article = getArticleOrDefault(params.articleId);

    const [sentenceIndex, setSentenceIndex] = useState(0);
    const [stage, setStage] = useState<StudyStage>('preview');
    const [showTranslation, setShowTranslation] = useState(true);

    const [choiceBlankInputs, setChoiceBlankInputs] = useState<Record<string, string>>(
        {}
    );
    const [writeBlankInputs, setWriteBlankInputs] = useState<Record<string, string>>(
        {}
    );
    const [typedSentence, setTypedSentence] = useState('');
    const [finished, setFinished] = useState(false);
    const [activeBlankIndex, setActiveBlankIndex] = useState<number>(0);

    const [wrongChoiceIndexes, setWrongChoiceIndexes] = useState<number[]>([]);
    const [wrongWriteIndexes, setWrongWriteIndexes] = useState<number[]>([]);
    const [showWriteHints, setShowWriteHints] = useState(false);
    const [isSentenceSpeaking, setIsSentenceSpeaking] = useState(false);
    const [selectedWord, setSelectedWord] = useState<string | null>(null);

    const correctPlayer = useAudioPlayer(require('../assets/sounds/correct.mp3'));
    const wrongPlayer = useAudioPlayer(require('../assets/sounds/wrong.mp3'));

    const sentence = article.sentences[sentenceIndex];

    const progressPercent =
        ((sentenceIndex + (finished ? 1 : 0)) / article.sentences.length) * 100;

    const segments = useMemo(() => {
        if (!sentence) return [];
        return buildSegments(
            sentence.jp,
            sentence.blanks.map((item) => item.answer)
        );
    }, [sentence]);

    const choiceOptions = useMemo(() => {
        if (!sentence) return [];
        const all = sentence.blanks.flatMap((blank) => [
            blank.answer,
            ...(blank.distractors ?? []),
        ]);
        return shuffleArray(Array.from(new Set(all)));
    }, [sentence]);

    useEffect(() => {
        const loadSnapshot = async () => {
            const snapshot = await getStudySnapshot(article.id);

            if (!snapshot) return;

            setSentenceIndex(snapshot.sentenceIndex);
            setStage(snapshot.stage);
            setTypedSentence(snapshot.typedSentence);
            setFinished(snapshot.completed);
            setChoiceBlankInputs(snapshot.blankInputs ?? {});
        };

        void loadSnapshot();
    }, [article.id]);

    useEffect(() => {
        const save = async () => {
            const snapshotInputs =
                stage === 'writeBlanks' ? writeBlankInputs : choiceBlankInputs;

            await saveStudySnapshot({
                articleId: article.id,
                sentenceIndex,
                stage,
                blankInputs: snapshotInputs,
                typedSentence,
                completed: finished,
                updatedAt: new Date().toISOString(),
            });
        };

        void save();
    }, [
        article.id,
        sentenceIndex,
        stage,
        choiceBlankInputs,
        writeBlankInputs,
        typedSentence,
        finished,
    ]);

    useEffect(() => {
        setActiveBlankIndex(0);
        setWrongChoiceIndexes([]);
        setWrongWriteIndexes([]);
        setShowWriteHints(false);
        setSelectedWord(null);
    }, [sentenceIndex, stage]);

    useEffect(() => {
        const initAudio = async () => {
            try {
                await setAudioModeAsync({
                    playsInSilentMode: true,
                    interruptionMode: 'mixWithOthers',
                });
            } catch (error) {
                console.log('audio mode init error', error);
            }
        };

        void initAudio();
    }, []);

    useEffect(() => {
        return () => {
            void stopSpeaking();
        };
    }, []);

    useEffect(() => {
        void stopSpeaking();
        setIsSentenceSpeaking(false);
    }, [sentenceIndex, stage]);

    const toggleSentenceSpeech = async () => {
        if (!sentence) return;

        if (isSentenceSpeaking) {
            await stopSpeaking();
            setIsSentenceSpeaking(false);
            return;
        }

        setIsSentenceSpeaking(true);
        await speakJapanese(sentence.jp, {
            onDone: () => setIsSentenceSpeaking(false),
            onStopped: () => setIsSentenceSpeaking(false),
            onError: () => setIsSentenceSpeaking(false),
        });
    };

    const playCorrect = async () => {
        try {
            correctPlayer.seekTo(0);
            correctPlayer.play();
        } catch (error) {
            console.log('playCorrect error', error);
        }
    };

    const playWrong = async () => {
        try {
            wrongPlayer.seekTo(0);
            wrongPlayer.play();
        } catch (error) {
            console.log('playWrong error', error);
        }
    };

    const setChoiceBlankValue = (index: number, value: string) => {
        setChoiceBlankInputs((prev) => ({
            ...prev,
            [String(index)]: value,
        }));
    };

    const setWriteBlankValue = (index: number, value: string) => {
        setWriteBlankInputs((prev) => ({
            ...prev,
            [String(index)]: value,
        }));
    };

    const fillBlankByChoice = (option: string) => {
        const nextInputs = {
            ...choiceBlankInputs,
            [String(activeBlankIndex)]: option,
        };

        setChoiceBlankInputs(nextInputs);

        if (wrongChoiceIndexes.includes(activeBlankIndex)) {
            setWrongChoiceIndexes((prev) => prev.filter((idx) => idx !== activeBlankIndex));
        }

        const nextEmptyIndex = sentence.blanks.findIndex(
            (_, idx) => !nextInputs[String(idx)]
        );

        if (nextEmptyIndex >= 0) {
            setActiveBlankIndex(nextEmptyIndex);
        }
    };

    const handleCheckChoiceBlanks = async () => {
        const wrongIndexes: number[] = [];

        sentence.blanks.forEach((blank, index) => {
            const ok =
                normalizeText(choiceBlankInputs[String(index)] || '') ===
                normalizeText(blank.answer);

            if (!ok) {
                wrongIndexes.push(index);
            }
        });

        const passed = wrongIndexes.length === 0;

        setWrongChoiceIndexes(wrongIndexes);

        if (!passed) {
            await playWrong();
            Alert.alert(
                '有空填错了',
                `第 ${wrongIndexes.map((i) => i + 1).join('、')} 个空需要再检查。`
            );
            return;
        }

        await playCorrect();
        setWriteBlankInputs({});
        setWrongWriteIndexes([]);
        setShowWriteHints(false);
        setStage('writeBlanks');
    };

    const handleCheckWriteBlanks = async () => {
        const wrongIndexes: number[] = [];

        sentence.blanks.forEach((blank, index) => {
            const ok =
                normalizeText(writeBlankInputs[String(index)] || '') ===
                normalizeText(blank.answer);

            if (!ok) {
                wrongIndexes.push(index);
            }
        });

        const passed = wrongIndexes.length === 0;

        setWrongWriteIndexes(wrongIndexes);

        if (!passed) {
            await playWrong();
            Alert.alert(
                '写词填空还没过',
                `第 ${wrongIndexes.map((i) => i + 1).join('、')} 个空需要再写。`
            );
            return;
        }

        await playCorrect();
        setTypedSentence('');
        setStage('typing');
    };

    const handleCheckTyping = async () => {
        const passed = normalizeText(typedSentence) === normalizeText(sentence.jp);

        if (!passed) {
            await playWrong();
            Alert.alert('默写还没过', '对照原句再写一次，记忆会更牢。');
            return;
        }

        await playCorrect();

        if (sentenceIndex >= article.sentences.length - 1) {
            setFinished(true);
            await markArticleCompleted(article.id);
            await clearStudySnapshot(article.id);
            Alert.alert('完成了', '今天这篇已经学完。');
            return;
        }

        setSentenceIndex((prev) => prev + 1);
        setStage('preview');
        setChoiceBlankInputs({});
        setWriteBlankInputs({});
        setTypedSentence('');
        setShowTranslation(true);
        setWrongChoiceIndexes([]);
        setWrongWriteIndexes([]);
        setShowWriteHints(false);
    };

    const resetCurrentSentence = () => {
        setStage('preview');
        setChoiceBlankInputs({});
        setWriteBlankInputs({});
        setTypedSentence('');
        setShowTranslation(true);
        setActiveBlankIndex(0);
        setWrongChoiceIndexes([]);
        setWrongWriteIndexes([]);
        setShowWriteHints(false);
    };

    const restartArticle = async () => {
        setSentenceIndex(0);
        setStage('preview');
        setChoiceBlankInputs({});
        setWriteBlankInputs({});
        setTypedSentence('');
        setShowTranslation(true);
        setFinished(false);
        setActiveBlankIndex(0);
        setWrongChoiceIndexes([]);
        setWrongWriteIndexes([]);
        setShowWriteHints(false);
        await clearStudySnapshot(article.id);
    };

    const renderChoiceInlineBlanks = () => {
        return (
            <View style={styles.inlineSentenceWrap}>
                {segments.map((segment, idx) => {
                    if (segment.type === 'text') {
                        return (
                            <Text key={`choice - text - ${idx} `} style={styles.inlineSentenceText}>
                                {segment.value}
                            </Text>
                        );
                    }

                    const blankIndex = segment.blankIndex;
                    const currentValue = choiceBlankInputs[String(blankIndex)] || '';
                    const isActive = activeBlankIndex === blankIndex;
                    const isWrong = wrongChoiceIndexes.includes(blankIndex);

                    return (
                        <Pressable
                            key={`choice - blank - ${idx} `}
                            onPress={() => setActiveBlankIndex(blankIndex)}
                            style={[
                                styles.inlineBlankChoice,
                                isActive && styles.inlineBlankChoiceActive,
                                isWrong && styles.inlineBlankWrong,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.inlineBlankChoiceText,
                                    !currentValue && styles.inlineBlankPlaceholderText,
                                ]}
                            >
                                {currentValue || `［${blankIndex + 1}］`}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        );
    };

    const renderWriteInlineBlanks = () => {
        return (
            <View style={styles.inlineSentenceWrap}>
                {segments.map((segment, idx) => {
                    if (segment.type === 'text') {
                        return (
                            <Text key={`write - text - ${idx} `} style={styles.inlineSentenceText}>
                                {segment.value}
                            </Text>
                        );
                    }

                    const blankIndex = segment.blankIndex;
                    const currentValue = writeBlankInputs[String(blankIndex)] || '';
                    const isWrong = wrongWriteIndexes.includes(blankIndex);

                    return (
                        <TextInput
                            key={`write - blank - ${idx} `}
                            value={currentValue}
                            onChangeText={(text) => {
                                setWriteBlankValue(blankIndex, text);
                                if (wrongWriteIndexes.includes(blankIndex)) {
                                    setWrongWriteIndexes((prev) => prev.filter((idx) => idx !== blankIndex));
                                }
                            }}
                            placeholder={`［${blankIndex + 1}］`}
                            placeholderTextColor="#999999"
                            style={[
                                styles.inlineBlankInputCompact,
                                isWrong && styles.inlineBlankWrong,
                            ]}
                        />
                    );
                })}
            </View>
        );
    };

    if (finished) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.pageTitle}>今天这篇已经完成</Text>
                    <Text style={styles.pageSubtitle}>
                        你已经完成了整篇短文的句子记忆训练。
                    </Text>

                    <View style={styles.bigCard}>
                        <Text style={styles.articleText}>{article.articleText}</Text>
                    </View>

                    <Pressable style={styles.primaryButton} onPress={restartArticle}>
                        <Text style={styles.primaryButtonText}>再来一遍</Text>
                    </Pressable>
                </ScrollView>
            </SafeAreaView>
        );
    }

    if (!sentence) {
        return null;
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.progressText}>
                        句子 {sentenceIndex + 1} / {article.sentences.length}
                    </Text>

                    <View style={styles.progressBarTrack}>
                        <View
                            style={[styles.progressBarFill, { width: `${progressPercent}%` }]}
                        />
                    </View>

                    {stage === 'preview' && (
                        <>
                            <View style={styles.bigCard}>
                                <View style={styles.sentenceRow}>
                                    <Text style={styles.sentenceText}>{sentence.jp}</Text>
                                    <View style={styles.sentenceAudioActions}>
                                        <Pressable
                                            style={styles.iconButton}
                                            onPress={() => void toggleSentenceSpeech()}
                                            accessibilityRole="button"
                                            accessibilityLabel={isSentenceSpeaking ? '暂停朗读本句' : '朗读本句'}
                                        >
                                            <Ionicons
                                                name={isSentenceSpeaking ? 'pause' : 'volume-medium'}
                                                size={18}
                                                color="#333333"
                                            />
                                        </Pressable>
                                    </View>
                                </View>
                                {showTranslation && (
                                    <Text style={styles.translationText}>{sentence.cn}</Text>
                                )}
                            </View>

                            <View style={styles.focusWordsWrap}>
                                {sentence.focusWords.map((word) => (
                                    <Pressable
                                        key={word}
                                        style={styles.wordChip}
                                        onPress={() => {
                                            setSelectedWord(word);
                                            void speakJapanese(word);
                                        }}
                                    >
                                        <Text style={styles.wordChipText}>{word}</Text>
                                    </Pressable>
                                ))}
                            </View>
                            {selectedWord && (
                                <View style={styles.readingCard}>
                                    <Text style={styles.readingWord}>{selectedWord}</Text>
                                    <Text style={styles.readingText}>
                                        {getWordReading(selectedWord) ?? '读音待补充'}
                                    </Text>
                                </View>
                            )}

                            <View style={styles.card}>
                                <Text style={styles.sectionTitle}>先理解这句</Text>
                                <Text style={styles.sectionText}>
                                    先读 3 遍，再看关键词，再进入练习。
                                </Text>

                                <Pressable
                                    style={styles.secondaryButton}
                                    onPress={() => setShowTranslation((prev) => !prev)}
                                >
                                    <Text style={styles.secondaryButtonText}>
                                        {showTranslation ? '隐藏中文' : '显示中文'}
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={styles.primaryButton}
                                    onPress={() => {
                                        setShowTranslation(false);
                                        setStage('blanks');
                                    }}
                                >
                                    <Text style={styles.primaryButtonText}>进入选词填空</Text>
                                </Pressable>
                            </View>
                        </>
                    )}

                    {stage === 'blanks' && (
                        <View style={styles.card}>
                            <Text style={styles.sectionTitle}>选词填空</Text>
                            <Text style={styles.sectionText}>
                                点下面的词，把它填进原句里的空格。
                            </Text>

                            <View style={styles.inlineSentenceCard}>
                                {renderChoiceInlineBlanks()}
                            </View>

                            <View style={styles.hintList}>
                                {sentence.blanks.map((blank, index) => (
                                    <Text key={`${sentence.id} -choice - hint - ${index} `} style={styles.hintText}>
                                        [{index + 1}] {blank.hint}
                                    </Text>
                                ))}
                            </View>

                            <Text style={styles.optionTitle}>可选词</Text>
                            <View style={styles.optionsWrap}>
                                {choiceOptions.map((option) => (
                                    <Pressable
                                        key={option}
                                        onPress={() => fillBlankByChoice(option)}
                                        style={styles.optionChip}
                                    >
                                        <Text style={styles.optionChipText}>{option}</Text>
                                    </Pressable>
                                ))}
                            </View>

                            <View style={styles.inlineActions}>
                                <Pressable
                                    style={styles.lightButton}
                                    onPress={() => {
                                        setChoiceBlankInputs({});
                                        setWrongChoiceIndexes([]);
                                        setActiveBlankIndex(0);
                                    }}
                                >
                                    <Text style={styles.lightButtonText}>清空填空</Text>
                                </Pressable>

                                <Pressable
                                    style={styles.lightButton}
                                    onPress={() => {
                                        setChoiceBlankValue(activeBlankIndex, '');
                                        if (wrongChoiceIndexes.includes(activeBlankIndex)) {
                                            setWrongChoiceIndexes((prev) =>
                                                prev.filter((idx) => idx !== activeBlankIndex)
                                            );
                                        }
                                    }}
                                >
                                    <Text style={styles.lightButtonText}>清空当前空格</Text>
                                </Pressable>
                            </View>

                            <Pressable
                                style={styles.primaryButton}
                                onPress={handleCheckChoiceBlanks}
                            >
                                <Text style={styles.primaryButtonText}>进入写词填空</Text>
                            </Pressable>

                            <Pressable
                                style={styles.secondaryButton}
                                onPress={resetCurrentSentence}
                            >
                                <Text style={styles.secondaryButtonText}>重练本句</Text>
                            </Pressable>
                        </View>
                    )}

                    {stage === 'writeBlanks' && (
                        <View style={styles.card}>
                            <Text style={styles.sectionTitle}>写词填空</Text>
                            <Text style={styles.sectionText}>
                                不看选项，直接把关键词写进原句空格里。
                            </Text>

                            <View style={styles.inlineSentenceCard}>
                                {renderWriteInlineBlanks()}
                            </View>

                            {!showWriteHints ? (
                                <Pressable
                                    style={styles.secondaryButton}
                                    onPress={() => setShowWriteHints(true)}
                                >
                                    <Text style={styles.secondaryButtonText}>显示中文提示</Text>
                                </Pressable>
                            ) : (
                                <View style={styles.hintList}>
                                    {sentence.blanks.map((blank, index) => (
                                        <Text key={`${sentence.id} -write - hint - ${index} `} style={styles.hintText}>
                                            [{index + 1}] {blank.hint}
                                        </Text>
                                    ))}
                                </View>
                            )}

                            <View style={styles.inlineActions}>
                                <Pressable
                                    style={styles.lightButton}
                                    onPress={() => {
                                        setWriteBlankInputs({});
                                        setWrongWriteIndexes([]);
                                    }}
                                >
                                    <Text style={styles.lightButtonText}>清空填空</Text>
                                </Pressable>
                            </View>

                            <Pressable
                                style={styles.primaryButton}
                                onPress={handleCheckWriteBlanks}
                            >
                                <Text style={styles.primaryButtonText}>进入整句默写</Text>
                            </Pressable>

                            <Pressable
                                style={styles.secondaryButton}
                                onPress={() => {
                                    setWriteBlankInputs({});
                                    setWrongWriteIndexes([]);
                                    setStage('blanks');
                                }}
                            >
                                <Text style={styles.secondaryButtonText}>返回选词填空</Text>
                            </Pressable>
                        </View>
                    )}

                    {stage === 'typing' && (
                        <View style={styles.card}>
                            <Text style={styles.sectionTitle}>整句默写</Text>
                            <Text style={styles.sectionText}>现在请完整写出这一句。</Text>

                            <TextInput
                                value={typedSentence}
                                onChangeText={setTypedSentence}
                                placeholder="在这里默写整句"
                                placeholderTextColor="#aaaaaa"
                                multiline
                                style={styles.textarea}
                            />

                            <Pressable
                                style={styles.primaryButton}
                                onPress={handleCheckTyping}
                            >
                                <Text style={styles.primaryButtonText}>检查默写</Text>
                            </Pressable>

                            <Pressable
                                style={styles.secondaryButton}
                                onPress={resetCurrentSentence}
                            >
                                <Text style={styles.secondaryButtonText}>重练本句</Text>
                            </Pressable>
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    container: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 32,
        backgroundColor: '#ffffff',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 40,
        backgroundColor: '#ffffff',
    },
    pageTitle: {
        fontSize: 30,
        fontWeight: '700',
        color: '#111111',
        marginBottom: 8,
    },
    pageSubtitle: {
        fontSize: 15,
        color: '#666666',
        lineHeight: 22,
        marginBottom: 20,
    },
    progressText: {
        fontSize: 14,
        color: '#666666',
        marginBottom: 10,
    },
    progressBarTrack: {
        width: '100%',
        height: 8,
        backgroundColor: '#eeeeee',
        borderRadius: 999,
        overflow: 'hidden',
        marginBottom: 20,
    },
    progressBarFill: {
        height: 8,
        backgroundColor: '#111111',
        borderRadius: 999,
    },
    bigCard: {
        borderWidth: 1,
        borderColor: '#e8e8e8',
        borderRadius: 24,
        padding: 20,
        backgroundColor: '#ffffff',
        marginBottom: 16,
    },
    articleText: {
        fontSize: 18,
        lineHeight: 32,
        color: '#111111',
    },
    sentenceText: {
        fontSize: 28,
        lineHeight: 44,
        color: '#111111',
        fontWeight: '500',
        flex: 1,
    },
    sentenceRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 10,
    },
    sentenceAudioActions: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 4,
    },
    translationText: {
        marginTop: 14,
        fontSize: 16,
        lineHeight: 24,
        color: '#666666',
    },
    focusWordsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 16,
    },
    wordChip: {
        borderWidth: 1,
        borderColor: '#e5e5e5',
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: '#ffffff',
    },
    wordChipText: {
        fontSize: 14,
        color: '#333333',
    },
    readingCard: {
        borderWidth: 1,
        borderColor: '#ececec',
        borderRadius: 14,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: '#fafafa',
        marginBottom: 16,
    },
    readingWord: {
        fontSize: 14,
        color: '#333333',
        marginBottom: 4,
    },
    readingText: {
        fontSize: 17,
        color: '#111111',
        fontWeight: '600',
    },
    iconButton: {
        borderWidth: 1.2,
        borderColor: '#d7d7d7',
        borderRadius: 999,
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
    },
    card: {
        borderWidth: 1,
        borderColor: '#e8e8e8',
        borderRadius: 24,
        padding: 20,
        backgroundColor: '#ffffff',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#111111',
        marginBottom: 8,
    },
    sectionText: {
        fontSize: 15,
        color: '#666666',
        lineHeight: 22,
        marginBottom: 16,
    },
    inlineSentenceCard: {
        borderWidth: 1,
        borderColor: '#eeeeee',
        borderRadius: 20,
        padding: 16,
        backgroundColor: '#fcfcfc',
    },
    inlineSentenceWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
    },
    inlineSentenceText: {
        fontSize: 24,
        lineHeight: 38,
        color: '#111111',
    },
    inlineBlankChoice: {
        minWidth: 78,
        minHeight: 42,
        borderWidth: 1.5,
        borderColor: '#d9d9d9',
        borderRadius: 14,
        paddingHorizontal: 10,
        paddingVertical: 8,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#ffffff',
    },
    inlineBlankChoiceActive: {
        borderColor: '#111111',
        backgroundColor: '#f7f7f7',
    },
    inlineBlankChoiceText: {
        fontSize: 18,
        color: '#111111',
        fontWeight: '500',
    },
    inlineBlankPlaceholderText: {
        color: '#999999',
    },
    inlineBlankInputCompact: {
        minWidth: 56,
        maxWidth: 90,
        height: 38,
        borderWidth: 1.5,
        borderColor: '#d9d9d9',
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 4,
        fontSize: 16,
        color: '#111111',
        backgroundColor: '#ffffff',
    },
    inlineBlankWrong: {
        borderColor: '#d92d20',
    },
    hintList: {
        marginTop: 14,
        gap: 8,
    },
    hintText: {
        fontSize: 14,
        color: '#555555',
        lineHeight: 20,
    },
    optionTitle: {
        fontSize: 15,
        color: '#333333',
        fontWeight: '600',
        marginTop: 18,
        marginBottom: 10,
    },
    optionsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    optionChip: {
        borderWidth: 1,
        borderColor: '#dddddd',
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#ffffff',
    },
    optionChipText: {
        fontSize: 15,
        color: '#111111',
        fontWeight: '500',
    },
    inlineActions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginTop: 14,
    },
    lightButton: {
        borderWidth: 1,
        borderColor: '#dddddd',
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#ffffff',
    },
    lightButtonText: {
        fontSize: 14,
        color: '#333333',
        fontWeight: '500',
    },
    textarea: {
        minHeight: 140,
        borderWidth: 1,
        borderColor: '#dddddd',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 14,
        fontSize: 16,
        color: '#111111',
        textAlignVertical: 'top',
        backgroundColor: '#ffffff',
        marginBottom: 14,
    },
    primaryButton: {
        backgroundColor: '#111111',
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        marginTop: 12,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        borderWidth: 1,
        borderColor: '#dddddd',
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        marginTop: 12,
        backgroundColor: '#ffffff',
    },
    secondaryButtonText: {
        color: '#111111',
        fontSize: 16,
        fontWeight: '500',
    },
});
