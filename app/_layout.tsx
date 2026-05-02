import { Stack } from 'expo-router';

export default function RootLayout() {
    return (
        <Stack
            screenOptions={{
                headerShadowVisible: false,
                headerTitleStyle: { fontWeight: '600' },
                headerStyle: { backgroundColor: '#ffffff' },
                contentStyle: { backgroundColor: '#ffffff' },
            }}
        >
            <Stack.Screen name="index" options={{ title: '极简日语记忆' }} />
            <Stack.Screen name="article" options={{ title: '整篇预览' }} />
            <Stack.Screen name="study" options={{ title: '逐句学习' }} />
        </Stack>
    );
}