import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Share, Clipboard } from 'react-native';
import { Feather } from '@expo/vector-icons';
import referralService from '../services/referralService';
import Toast from 'react-native-toast-message';

export default function ReferralScreen({ navigation }) {
    const [referralData, setReferralData] = useState(null);
    const [earnings, setEarnings] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [refData, earningsData] = await Promise.all([
                referralService.getReferralCode(),
                referralService.getUserEarnings().catch(() => null)
            ]);
            setReferralData(refData);
            setEarnings(earningsData);
        } catch (error) {
            Toast.show({ type: 'error', text1: 'Error', text2: 'Failed to load referral data' });
        } finally {
            setLoading(false);
        }
    };

    const handleCopyCode = () => {
        if (referralData?.referralCode) {
            Clipboard.setString(referralData.referralCode);
            Toast.show({ type: 'success', text1: 'Copied!', text2: 'Referral code copied to clipboard' });
        }
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Join Prithu using my referral code: ${referralData?.referralCode}`,
            });
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4F46E5" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Feather name="arrow-left" size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Referral Program</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Referral Code Card */}
                <View style={styles.codeCard}>
                    <Feather name="gift" size={32} color="#10b981" />
                    <Text style={styles.codeLabel}>Your Referral Code</Text>
                    <Text style={styles.codeText}>{referralData?.referralCode || 'N/A'}</Text>
                    <View style={styles.actionRow}>
                        <TouchableOpacity style={styles.actionBtn} onPress={handleCopyCode}>
                            <Feather name="copy" size={16} color="#fff" />
                            <Text style={styles.actionBtnText}>Copy Code</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionBtn, styles.shareBtn]} onPress={handleShare}>
                            <Feather name="share-2" size={16} color="#fff" />
                            <Text style={styles.actionBtnText}>Share</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Earnings Summary */}
                {earnings && (
                    <View style={styles.earningsCard}>
                        <Text style={styles.sectionTitle}>Your Earnings</Text>
                        <View style={styles.earningsGrid}>
                            <View style={styles.earningItem}>
                                <Text style={styles.earningValue}>₹{earnings.totalEarnings || 0}</Text>
                                <Text style={styles.earningLabel}>Total Earned</Text>
                            </View>
                            <View style={styles.earningItem}>
                                <Text style={styles.earningValue}>{earnings.totalReferrals || 0}</Text>
                                <Text style={styles.earningLabel}>Total Referrals</Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* How it Works */}
                <View style={styles.infoCard}>
                    <Text style={styles.sectionTitle}>How It Works</Text>
                    <View style={styles.stepContainer}>
                        <View style={styles.step}>
                            <View style={styles.stepNumber}>
                                <Text style={styles.stepNumberText}>1</Text>
                            </View>
                            <View style={styles.stepContent}>
                                <Text style={styles.stepTitle}>Share Your Code</Text>
                                <Text style={styles.stepDesc}>Share your unique referral code with friends</Text>
                            </View>
                        </View>
                        <View style={styles.step}>
                            <View style={styles.stepNumber}>
                                <Text style={styles.stepNumberText}>2</Text>
                            </View>
                            <View style={styles.stepContent}>
                                <Text style={styles.stepTitle}>Friend Subscribes</Text>
                                <Text style={styles.stepDesc}>Your friend signs up and subscribes to a plan</Text>
                            </View>
                        </View>
                        <View style={styles.step}>
                            <View style={styles.stepNumber}>
                                <Text style={styles.stepNumberText}>3</Text>
                            </View>
                            <View style={styles.stepContent}>
                                <Text style={styles.stepTitle}>Earn Rewards</Text>
                                <Text style={styles.stepDesc}>You both get rewards when subscription is active</Text>
                            </View>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    backBtn: { padding: 6 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#1f2937' },
    scrollContent: { padding: 20 },
    codeCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 2,
        borderColor: '#10b981',
    },
    codeLabel: { fontSize: 13, color: '#64748b', marginTop: 12, marginBottom: 8 },
    codeText: { fontSize: 32, fontWeight: '800', color: '#1e293b', marginBottom: 16, letterSpacing: 2 },
    actionRow: { flexDirection: 'row', gap: 12, width: '100%' },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#1e293b',
        paddingVertical: 12,
        borderRadius: 12,
    },
    shareBtn: { backgroundColor: '#10b981' },
    actionBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    earningsCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 16,
    },
    earningsGrid: { flexDirection: 'row', gap: 12 },
    earningItem: {
        flex: 1,
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    earningValue: { fontSize: 24, fontWeight: '800', color: '#10b981', marginBottom: 4 },
    earningLabel: { fontSize: 12, color: '#64748b' },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
    },
    stepContainer: { gap: 16 },
    step: { flexDirection: 'row', gap: 12 },
    stepNumber: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#10b981',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepNumberText: { color: '#fff', fontSize: 14, fontWeight: '700' },
    stepContent: { flex: 1 },
    stepTitle: { fontSize: 15, fontWeight: '600', color: '#1e293b', marginBottom: 4 },
    stepDesc: { fontSize: 13, color: '#64748b', lineHeight: 18 },
});
