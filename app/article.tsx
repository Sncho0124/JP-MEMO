import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { getArticleOrDefault } from '../src/content/articles';
import { getWordReading } from '../src/utils/reading';
import { speakJapanese, stopSpeaking } from '../src/utils/tts';

export default function ArticleScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ articleId?: string }>();
    const article = getArticleOrDefault(params.articleId);
    const [isArticleSpeaking, setIsArticleSpeaking] = useState(false);
    const [selectedWord, setSelectedWord] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            void stopSpeaking();
        };
    }, []);

    const toggleArticleSpeech = async () => {
        if (isArticleSpeaking) {
            await stopSpeaking();
            setIsArticleSpeaking(false);
            return;
        }

        setIsArticleSpeaking(true);
        await speakJapanese(article.articleText, {
            onDone: () => setIsArticleSpeaking(false),
            onStopped: () => setIsArticleSpeaking(false),
            onError: () => setIsArticleSpeaking(false),
        });
    };

    const renderHighlightedText = (text: string, words: string[]) => {
        if (!words.length) {
            return <Text style={styles.articleText}>{text}</Text>;
        }

        const escapedWords = [...words]
            .sort((a, b) => b.length - a.length)
            .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

        const regex = new RegExp(`(${escapedWords.join('|')})`, 'g');
        const parts = text.split(regex);

        return (
            <Text style={styles.articleText}>
                {parts.map((part, index) => {
                    const isHighlighted = words.includes(part);

                    return (
                        <Text
                            key={`${part}-${index}`}
                            style={isHighlighted ? styles.highlightedWord : undefined}
                        >
                            {part}
                        </Text>
                    );
                })}
            </Text>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <Text style={styles.title}>{article.title}</Text>
                    <Text style={styles.subtitle}>先通读整篇，再进入逐句学习。</Text>

                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>今日短文</Text>
                        {renderHighlightedText(article.articleText, article.highlightedWords)}
                        <View style={styles.audioRow}>
                            <Pressable
                                style={styles.iconButton}
                                onPress={() => void toggleArticleSpeech()}
                                accessibilityRole="button"
                                accessibilityLabel={isArticleSpeaking ? '暂停朗读整篇' : '朗读整篇文章'}
                            >
                                <Ionicons
                                    name={isArticleSpeaking ? 'pause' : 'volume-medium'}
                                    size={18}
                                    color="#333333"
                                />
                            </Pressable>
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>重点词</Text>
                        <View style={styles.wordsWrap}>
                            {article.highlightedWords.map((word) => (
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
                    </View>
                </ScrollView>

                <Pressable
                    style={styles.primaryButton}
                    onPress={() => router.push(`/study?articleId=${article.id}`)}
                >
                    <Text style={styles.primaryButtonText}>开始逐句学习</Text>
                </Pressable>
            </View>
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
        backgroundColor: '#ffffff',
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 20,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    title: {
        fontSize: 30,
        fontWeight: '700',
        color: '#111111',
        marginTop: 8,
    },
    subtitle: {
        fontSize: 15,
        color: '#666666',
        marginTop: 10,
        marginBottom: 18,
        lineHeight: 22,
    },
    card: {
        borderWidth: 1,
        borderColor: '#e8e8e8',
        borderRadius: 24,
        padding: 20,
        backgroundColor: '#ffffff',
        marginBottom: 16,
    },
    cardLabel: {
        fontSize: 13,
        color: '#888888',
        marginBottom: 12,
    },
    articleText: {
        fontSize: 22,
        lineHeight: 38,
        color: '#111111',
    },
    highlightedWord: {
        color: '#b42318',
        fontWeight: '700',
    },
    wordsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    audioRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 14,
        justifyContent: 'flex-end',
    },
    wordChip: {
        borderWidth: 1,
        borderColor: '#f0d5d2',
        backgroundColor: '#fff7f6',
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    wordChipText: {
        fontSize: 14,
        color: '#b42318',
        fontWeight: '600',
    },
    readingCard: {
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#ececec',
        borderRadius: 14,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: '#fafafa',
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
    primaryButton: {
        backgroundColor: '#111111',
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        marginTop: 8,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
});
