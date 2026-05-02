import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { getTodayArticle } from '../src/content/articles';
import { getProgressSummary } from '../src/utils/storage';

export default function HomeScreen() {
    const router = useRouter();
    const article = getTodayArticle();
    const [completedCount, setCompletedCount] = useState(0);

    useEffect(() => {
        const load = async () => {
            const summary = await getProgressSummary();
            setCompletedCount(summary.completedArticleIds.length);
        };

        void load();
    }, []);

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.hero}>
                    <Text style={styles.title}>极简日语记忆</Text>
                    <Text style={styles.subtitle}>先看整篇，再逐句过关。</Text>
                </View>

                <Pressable
                    style={({ pressed }) => [
                        styles.card,
                        pressed && styles.cardPressed,
                    ]}
                    onPress={() => router.push(`/article?articleId=${article.id}`)}
                    accessibilityRole="button"
                    accessibilityLabel="打开今天文章"
                >
                    <Text style={styles.cardLabel}>今日内容</Text>
                    <Text style={styles.cardTitle}>{article.title}</Text>
                    <Text style={styles.cardText}>主题：{article.theme}</Text>
                    <Text style={styles.cardText}>句子数：{article.sentences.length}</Text>
                </Pressable>

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>学习记录</Text>
                    <Text style={styles.cardTitle}>{completedCount}</Text>
                    <Text style={styles.cardText}>已完成短文数</Text>
                </View>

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
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 32,
        backgroundColor: '#ffffff',
    },
    hero: {
        marginTop: 12,
        marginBottom: 28,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#111111',
    },
    subtitle: {
        marginTop: 10,
        fontSize: 15,
        color: '#666666',
        lineHeight: 22,
    },
    card: {
        borderWidth: 1,
        borderColor: '#e8e8e8',
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        backgroundColor: '#ffffff',
    },
    cardPressed: {
        borderColor: '#d0d0d0',
        backgroundColor: '#fafafa',
    },
    cardLabel: {
        fontSize: 13,
        color: '#888888',
        marginBottom: 8,
    },
    cardTitle: {
        fontSize: 22,
        fontWeight: '600',
        color: '#111111',
        marginBottom: 8,
    },
    cardText: {
        fontSize: 15,
        color: '#555555',
        lineHeight: 22,
    },
});
