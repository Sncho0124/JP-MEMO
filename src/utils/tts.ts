import * as Speech from 'expo-speech';

const DEFAULT_JA_VOICE = 'ja-JP';

type TtsCallbacks = {
    onDone?: () => void;
    onStopped?: () => void;
    onError?: () => void;
};

export async function speakJapanese(
    text: string,
    callbacks?: TtsCallbacks
): Promise<void> {
    if (!text.trim()) return;

    await Speech.stop();
    Speech.speak(text, {
        language: DEFAULT_JA_VOICE,
        pitch: 1.0,
        rate: 0.95,
        onDone: callbacks?.onDone,
        onStopped: callbacks?.onStopped,
        onError: callbacks?.onError,
    });
}

export async function stopSpeaking(): Promise<void> {
    await Speech.stop();
}
