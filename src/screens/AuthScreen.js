import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Dimensions } from 'react-native';
import BackgroundVideo from '../components/Auth/BackgroundVideo';
import LoginForm from '../components/Auth/LoginForm';
import RegisterForm from '../components/Auth/RegisterForm';
import ForgotPasswordForm from '../components/Auth/ForgotPasswordForm';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function AuthScreen() {
    const [mode, setMode] = useState('login'); // 'login', 'register', 'forgot'

    const switchMode = (newMode) => {
        setMode(newMode);
    };

    return (
        <View style={styles.container}>
            {/* Background Video with Overlay */}
            <BackgroundVideo />

            {/* Main Content */}
            <SafeAreaView style={styles.safeArea}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.keyboardView}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        <View style={styles.cardContainer}>
                            <BlurView intensity={80} tint="light" style={styles.blurCard}>

                                {mode === 'login' && <LoginForm switchMode={switchMode} />}
                                {mode === 'register' && <RegisterForm switchMode={switchMode} />}

                                {mode === 'forgot' && (
                                    <ForgotPasswordForm switchMode={switchMode} />
                                )}

                            </BlurView>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black', // Fallback color
    },
    safeArea: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 20,
    },
    cardContainer: {
        width: width > 600 ? 500 : '90%', // Responsive width
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
        backgroundColor: 'rgba(255,255,255,0.85)', // Fallback if blur fails or transparent
        marginTop: 20,
    },
    blurCard: {
        padding: 10,
        backgroundColor: 'rgba(255,255,255,0.4)', // Glassmorphism tint
    },
});
