
import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Mail, Key, Lock, ArrowLeft, CheckCircle } from 'lucide-react-native';
import { AuthContext } from '../../context/AuthContext';

export default function ForgotPasswordForm({ switchMode }) {
    const { sendOtp, verifyOtpForExistingUser, resetPassword } = useContext(AuthContext);

    // Stages: 'email' -> 'otp' -> 'password' -> 'success'
    const [stage, setStage] = useState('email');

    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Step 1: Send OTP
    const handleSendOtp = async () => {
        if (!email) {
            setError('Please enter your email');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const success = await sendOtp(email);
            if (success) setStage('otp');
        } catch (err) {
            setError('Failed to send OTP. Please check email.');
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Verify OTP
    const handleVerifyOtp = async () => {
        if (!otp || otp.length < 6) {
            setError('Please enter a valid 6-digit OTP');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const result = await verifyOtpForExistingUser(otp);
            // Verify backend returns success or valid response
            if (result) {
                setStage('password');
            }
        } catch (err) {
            setError('Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Step 3: Reset Password
    const handleResetPassword = async () => {
        if (!newPassword || newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const success = await resetPassword(email, newPassword);
            if (success) {
                setStage('success');
                setTimeout(() => {
                    switchMode('login');
                }, 2000);
            }
        } catch (err) {
            setError('Failed to reset password.');
        } finally {
            setLoading(false);
        }
    };

    const renderStage = () => {
        switch (stage) {
            case 'email':
                return (
                    <>
                        <Text style={styles.subtitle}>Enter your email to receive a reset code.</Text>
                        <View style={styles.inputContainer}>
                            <Mail size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Email address"
                                placeholderTextColor="#9ca3af"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>
                        <TouchableOpacity style={styles.button} onPress={handleSendOtp} disabled={loading}>
                            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Send OTP</Text>}
                        </TouchableOpacity>
                    </>
                );
            case 'otp':
                return (
                    <>
                        <Text style={styles.subtitle}>Enter the 6-digit code sent to {email}</Text>
                        <View style={styles.inputContainer}>
                            <Key size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="000000"
                                placeholderTextColor="#9ca3af"
                                value={otp}
                                onChangeText={setOtp}
                                keyboardType="number-pad"
                                maxLength={6}
                            />
                        </View>
                        <TouchableOpacity style={styles.button} onPress={handleVerifyOtp} disabled={loading}>
                            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Verify Code</Text>}
                        </TouchableOpacity>
                    </>
                );
            case 'password':
                return (
                    <>
                        <Text style={styles.subtitle}>Create a new password</Text>
                        <View style={styles.inputContainer}>
                            <Lock size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="New Password"
                                placeholderTextColor="#9ca3af"
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry
                            />
                        </View>
                        <TouchableOpacity style={styles.button} onPress={handleResetPassword} disabled={loading}>
                            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Reset Password</Text>}
                        </TouchableOpacity>
                    </>
                );
            case 'success':
                return (
                    <View style={styles.successContainer}>
                        <CheckCircle size={60} color="#16a34a" />
                        <Text style={styles.successText}>Password Reset Successful!</Text>
                        <Text style={styles.subSuccess}>Redirecting to login...</Text>
                    </View>
                );
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <TouchableOpacity onPress={() => switchMode('login')} style={styles.backButton}>
                    <ArrowLeft size={24} color="#374151" />
                </TouchableOpacity>
                <Text style={styles.title}>Forgot Password</Text>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {renderStage()}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        padding: 20,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    backButton: {
        marginRight: 15,
        padding: 5,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
    },
    subtitle: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 20,
        textAlign: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 999,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        marginBottom: 16,
        height: 50,
        paddingHorizontal: 16,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        height: '100%',
        color: '#1f2937',
    },
    button: {
        backgroundColor: '#16a34a',
        borderRadius: 999,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
        shadowColor: '#16a34a',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    errorText: {
        color: '#ef4444',
        textAlign: 'center',
        marginBottom: 16,
    },
    successContainer: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    successText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
        marginTop: 10,
    },
    subSuccess: {
        color: '#6b7280',
        marginTop: 5,
    }
});
