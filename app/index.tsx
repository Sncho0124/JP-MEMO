import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { day1Article } from '../src/data/day1Article';
import { getProgressSummary } from '../src/utils/storage';

export default function HomeScreen() {
    const router = useRouter();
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

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>今日内容</Text>
                    <Text style={styles.cardTitle}>{day1Article.title}</Text>
                    <Text style={styles.cardText}>主题：{day1Article.theme}</Text>
                    <Text style={styles.cardText}>句子数：{day1Article.sentences.length}</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>学习记录</Text>
                    <Text style={styles.cardTitle}>{completedCount}</Text>
                    <Text style={styles.cardText}>已完成短文数</Text>
                </View>

                <Pressable
                    style={styles.primaryButton}
                    onPress={() => router.push('/article')}
                >
                    <Text style={styles.primaryButtonText}>先看今天整篇</Text>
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
    primaryButton: {
        marginTop: 'auto',
        backgroundColor: '#111111',
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
});