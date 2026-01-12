import React, { useState, useContext, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';

export default function RegisterForm({ switchMode }) {
    const { sendOtp, verifyOtpForNewUser, register } = useContext(AuthContext);

    const [step, setStep] = useState('email'); // email, otp, details
    const [form, setForm] = useState({
        email: '',
        otp: '',
        username: '',
        password: '',
        phone: '',
        whatsapp: '',
        accountType: '',
    });

    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(0);
    const [status, setStatus] = useState({ email: null, checkingEmail: false, username: null });
    const [sameAsWhatsapp, setSameAsWhatsapp] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Timer logic
    useEffect(() => {
        if (!timer) return;
        const t = setTimeout(() => setTimer((prev) => prev - 1), 1000);
        return () => clearTimeout(t);
    }, [timer]);

    // WhatsApp sync
    useEffect(() => {
        if (sameAsWhatsapp) setForm((p) => ({ ...p, whatsapp: p.phone }));
    }, [sameAsWhatsapp, form.phone]);

    // Email Check
    useEffect(() => {
        if (step !== 'email' || !form.email.includes('@') || form.email.length <= 3) return;

        const timeout = setTimeout(async () => {
            setStatus(p => ({ ...p, checkingEmail: true }));
            try {
                const { data } = await api.get('/check/email/availability', { params: { email: form.email.trim() } });
                setStatus(p => ({ ...p, email: data.available ? 'available' : 'taken', checkingEmail: false }));
            } catch (err) {
                setStatus(p => ({ ...p, email: 'error', checkingEmail: false }));
            }
        }, 500);

        return () => clearTimeout(timeout);
    }, [form.email]);

    // Username Check (Simplified for mobile)
    const checkUsername = async () => {
        if (form.username.length < 5) return;
        try {
            const { data } = await api.get('/check/username/availability', { params: { username: form.username } });
            setStatus(p => ({ ...p, username: data.available ? 'available' : 'taken' }));
        } catch (e) { console.log(e); }
    }

    const handleSendOtp = async () => {
        if (loading || timer > 0 || status.email === 'taken') return;
        setLoading(true);
        const success = await sendOtp(form.email.trim());
        if (success) {
            setStep('otp');
            setTimer(30);
        }
        setLoading(false);
    };

    const handleVerifyOtp = async () => {
        setLoading(true);
        try {
            const res = await verifyOtpForNewUser({ email: form.email.trim(), otp: form.otp });
            if (res) setStep('details');
        } catch (e) {
            // Toast handled in context
        }
        setLoading(false);
    };

    const handleRegister = async () => {
        if (!form.username || !form.password || !form.accountType) {
            Alert.alert("Missing Fields", "Please fill all required fields.");
            return;
        }
        setLoading(true);
        const success = await register({
            username: form.username,
            email: form.email.trim(),
            password: form.password,
            phone: form.phone,
            whatsapp: form.whatsapp,
            accountType: form.accountType,
        });
        if (success) {
            switchMode('login');
        }
        setLoading(false);
    };

    const renderEmailStep = () => (
        <>
            <Text style={styles.label}>Email <Text style={styles.required}>*</Text></Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your email"
                value={form.email}
                onChangeText={(text) => setForm({ ...form, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
            />

            <View style={styles.statusContainer}>
                {status.checkingEmail && <Text style={styles.statusText}>Checking availability...</Text>}
                {!status.checkingEmail && status.email === 'taken' && <Text style={styles.errorText}>❌ Email already registered.</Text>}
                {!status.checkingEmail && status.email === 'available' && <Text style={styles.successText}>✅ Email available</Text>}
            </View>

            <TouchableOpacity
                style={[styles.button, (loading || status.email === 'taken') && styles.buttonDisabled]}
                onPress={handleSendOtp}
                disabled={loading || status.email === 'taken'}
            >
                {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>{timer > 0 ? `Wait ${timer}s` : "Register Now"}</Text>}
            </TouchableOpacity>
        </>
    );

    const renderOtpStep = () => (
        <>
            <Text style={styles.label}>Enter OTP</Text>
            <TextInput
                style={styles.input}
                placeholder="OTP"
                value={form.otp}
                onChangeText={(text) => setForm({ ...form, otp: text })}
                keyboardType="number-pad"
            />

            <TouchableOpacity style={styles.button} onPress={handleVerifyOtp} disabled={loading}>
                {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Verify OTP</Text>}
            </TouchableOpacity>

            <View style={styles.row}>
                {timer === 0 && <TouchableOpacity onPress={handleSendOtp}><Text style={styles.linkText}>Resend OTP</Text></TouchableOpacity>}
                <TouchableOpacity onPress={() => { setStep('email'); setTimer(0); }}><Text style={[styles.linkText, { marginLeft: 20 }]}>Change Email</Text></TouchableOpacity>
            </View>
        </>
    );

    const renderDetailsStep = () => (
        <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Username</Text>
            <TextInput
                style={styles.input}
                placeholder="Min 5 chars"
                value={form.username}
                onChangeText={(text) => setForm({ ...form, username: text })}
                onBlur={checkUsername}
                autoCapitalize="none"
            />
            {status.username === 'taken' && <Text style={styles.errorText}>Username taken</Text>}
            {status.username === 'available' && <Text style={styles.successText}>Username available</Text>}


            <Text style={styles.label}>Account Type</Text>
            <View style={styles.row}>
                <TouchableOpacity
                    style={[styles.chip, form.accountType === 'personal' && styles.chipActive]}
                    onPress={() => setForm({ ...form, accountType: 'personal' })}
                >
                    <Text style={[styles.chipText, form.accountType === 'personal' && styles.chipTextActive]}>Personal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.chip, form.accountType === 'company' && styles.chipActive]}
                    onPress={() => setForm({ ...form, accountType: 'company' })}
                >
                    <Text style={[styles.chipText, form.accountType === 'company' && styles.chipTextActive]}>Company</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.label}>Mobile</Text>
            <TextInput
                style={styles.input}
                placeholder="Mobile Number"
                value={form.phone}
                onChangeText={(text) => setForm({ ...form, phone: text })}
                keyboardType="phone-pad"
            />

            <Text style={styles.label}>WhatsApp</Text>
            <View style={styles.checkboxRow}>
                <TouchableOpacity onPress={() => setSameAsWhatsapp(!sameAsWhatsapp)}>
                    <Text style={styles.linkText}>{sameAsWhatsapp ? "☑ Same as Phone" : "☐ Same as Phone"}</Text>
                </TouchableOpacity>
            </View>
            <TextInput
                style={styles.input}
                placeholder="WhatsApp Number"
                value={form.whatsapp}
                onChangeText={(text) => setForm({ ...form, whatsapp: text })}
                keyboardType="phone-pad"
                editable={!sameAsWhatsapp}
            />

            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
                <TextInput
                    style={styles.passwordInput}
                    placeholder="Password"
                    value={form.password}
                    onChangeText={(text) => setForm({ ...form, password: text })}
                    secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    {showPassword ? <EyeOff size={20} color="#6b7280" /> : <Eye size={20} color="#6b7280" />}
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
                {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Complete Registration</Text>}
            </TouchableOpacity>
        </ScrollView>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Create Account</Text>
            {step === 'email' && renderEmailStep()}
            {step === 'otp' && renderOtpStep()}
            {step === 'details' && renderDetailsStep()}

            {step === 'email' && (
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Already have an account? </Text>
                    <TouchableOpacity onPress={() => switchMode('login')}>
                        <Text style={styles.linkText}>Login</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { width: '100%', padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#111827' },
    label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 4, marginTop: 10 },
    required: { color: '#ef4444' },
    input: {
        backgroundColor: 'white', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 999,
        paddingHorizontal: 16, height: 45, fontSize: 16
    },
    button: {
        backgroundColor: '#16a34a', borderRadius: 999, height: 45,
        justifyContent: 'center', alignItems: 'center', marginTop: 20
    },
    buttonDisabled: { backgroundColor: '#9ca3af' },
    buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
    statusContainer: { minHeight: 24, marginTop: 4 },
    statusText: { color: '#6b7280', fontSize: 12 },
    errorText: { color: '#ef4444', fontSize: 12 },
    successText: { color: '#16a34a', fontSize: 12 },
    linkText: { color: '#16a34a', fontWeight: '600' },
    row: { flexDirection: 'row', marginTop: 10, justifyContent: 'center' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
    footerText: { color: '#4b5563' },
    chip: {
        paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#d1d5db', marginRight: 10
    },
    chipActive: { backgroundColor: '#dcfce7', borderColor: '#16a34a' },
    chipText: { color: '#374151' },
    chipTextActive: { color: '#16a34a', fontWeight: 'bold' },
    checkboxRow: { marginBottom: 5, alignItems: 'flex-end' },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 999,
        paddingHorizontal: 16,
        height: 45,
    },
    passwordInput: {
        flex: 1,
        height: '100%',
        fontSize: 16,
    },
    eyeIcon: {
        marginLeft: 10,
    },
});
