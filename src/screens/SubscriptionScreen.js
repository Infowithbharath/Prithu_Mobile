import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import subscriptionService from '../services/subscriptionService';
import Toast from 'react-native-toast-message';

export default function SubscriptionScreen({ navigation }) {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPlan, setCurrentPlan] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [allPlans, userPlan] = await Promise.all([
                subscriptionService.getAllPlans(),
                subscriptionService.getUserSubscription().catch(() => null)
            ]);
            setPlans(allPlans || []);
            setCurrentPlan(userPlan);
        } catch (error) {
            Toast.show({ type: 'error', text1: 'Error', text2: 'Failed to load plans' });
        } finally {
            setLoading(false);
        }
    };

    const handleSubscribe = async (plan) => {
        Alert.alert(
            'Subscribe',
            `Subscribe to ${plan.name} plan for ₹${plan.price}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Pay Now',
                    onPress: async () => {
                        try {
                            setLoading(true);
                            // 1. Create Order
                            const order = await subscriptionService.createOrder(plan._id);

                            // 2. Open Razorpay Checkout (using react-native-razorpay)
                            // NOTE: You must have 'react-native-razorpay' installed and linked.
                            const RazorpayCheckout = require('react-native-razorpay').default;

                            const options = {
                                description: `Subscription for ${plan.name}`,
                                image: 'https://your-logo-url.com/logo.png', // Replace with your logo
                                currency: 'INR',
                                key: 'YOUR_RAZORPAY_KEY_ID', //Ideally this comes from env or API
                                amount: order.amount,
                                name: 'Prithu App',
                                order_id: order.id, // Replace with order_id from step 1
                                theme: { color: '#4F46E5' }
                            };

                            RazorpayCheckout.open(options).then(async (data) => {
                                // handle success
                                try {
                                    Toast.show({ type: 'info', text1: 'Verifying...', text2: 'Please wait' });
                                    await subscriptionService.subscribeToPlan(plan._id, {
                                        razorpay_payment_id: data.razorpay_payment_id,
                                        razorpay_order_id: data.razorpay_order_id,
                                        razorpay_signature: data.razorpay_signature
                                    });
                                    Toast.show({ type: 'success', text1: 'Success!', text2: 'Subscription activated' });
                                    fetchData();
                                } catch (err) {
                                    Toast.show({ type: 'error', text1: 'Verification Failed', text2: 'Payment verification failed' });
                                }
                            }).catch((error) => {
                                // handle failure
                                Toast.show({ type: 'error', text1: 'Payment Failed', text2: error.description || 'Payment cancelled' });
                            });

                        } catch (error) {
                            Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to initiate payment' });
                            console.error(error);
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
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
                <Text style={styles.headerTitle}>Subscription</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {currentPlan && (
                    <View style={styles.currentPlanCard}>
                        <Text style={styles.currentPlanLabel}>Current Plan</Text>
                        <Text style={styles.currentPlanName}>{currentPlan.planId?.name || 'Active'}</Text>
                        <Text style={styles.currentPlanExpiry}>
                            Expires: {new Date(currentPlan.endDate).toLocaleDateString()}
                        </Text>
                    </View>
                )}

                <Text style={styles.sectionTitle}>Available Plans</Text>

                {plans.map((plan) => (
                    <View key={plan._id} style={[styles.planCard, plan.highlight && styles.highlightCard]}>
                        {plan.discount && (
                            <View style={styles.discountBadge}>
                                <Text style={styles.discountText}>{plan.discount}</Text>
                            </View>
                        )}
                        <Text style={styles.planName}>{plan.name}</Text>
                        <Text style={styles.planPrice}>₹{plan.price}</Text>
                        <Text style={styles.planDuration}>
                            {plan.durationMonths} {plan.durationMonths > 1 ? 'months' : 'month'}
                        </Text>

                        {plan.features && plan.features.length > 0 && (
                            <View style={styles.featuresContainer}>
                                {plan.features.map((feature, idx) => (
                                    <View key={idx} style={styles.featureRow}>
                                        <Feather name="check" size={16} color="#10b981" />
                                        <Text style={styles.featureText}>{feature}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        <TouchableOpacity
                            style={[styles.subscribeBtn, plan.highlight && styles.highlightBtn]}
                            onPress={() => handleSubscribe(plan)}
                        >
                            <Text style={styles.subscribeBtnText}>Subscribe Now</Text>
                        </TouchableOpacity>
                    </View>
                ))}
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
    currentPlanCard: {
        backgroundColor: '#4f46e5',
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
    },
    currentPlanLabel: { fontSize: 12, color: '#e0e7ff', marginBottom: 4 },
    currentPlanName: { fontSize: 24, fontWeight: '700', color: '#fff', marginBottom: 4 },
    currentPlanExpiry: { fontSize: 13, color: '#c7d2fe' },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 12,
    },
    planCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        borderWidth: 2,
        borderColor: '#f1f5f9',
    },
    highlightCard: {
        borderColor: '#10b981',
        shadowColor: '#10b981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    discountBadge: {
        position: 'absolute',
        top: 16,
        right: 16,
        backgroundColor: '#10b981',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    discountText: { color: '#fff', fontSize: 11, fontWeight: '700' },
    planName: { fontSize: 20, fontWeight: '700', color: '#1e293b', marginBottom: 8 },
    planPrice: { fontSize: 32, fontWeight: '800', color: '#4f46e5', marginBottom: 4 },
    planDuration: { fontSize: 13, color: '#64748b', marginBottom: 16 },
    featuresContainer: { marginBottom: 16 },
    featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    featureText: { fontSize: 14, color: '#475569' },
    subscribeBtn: {
        backgroundColor: '#1e293b',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    highlightBtn: { backgroundColor: '#10b981' },
    subscribeBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
