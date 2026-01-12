import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function TermsPrivacyScreen({ navigation }) {
    const [activeTab, setActiveTab] = useState('terms'); // 'terms', 'privacy'

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Feather name="arrow-left" size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Legal</Text>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'terms' && styles.activeTab]}
                    onPress={() => setActiveTab('terms')}
                >
                    <Text style={[styles.tabText, activeTab === 'terms' && styles.activeTabText]}>Terms of Service</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'privacy' && styles.activeTab]}
                    onPress={() => setActiveTab('privacy')}
                >
                    <Text style={[styles.tabText, activeTab === 'privacy' && styles.activeTabText]}>Privacy Policy</Text>
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                {activeTab === 'terms' ? (
                    <View>
                        <Text style={styles.lastUpdated}>Last Updated: January 2026</Text>
                        <Text style={styles.paragraph}>By using Prithu, you agree to the following terms and conditions. Please read them carefully.</Text>

                        <Text style={styles.subHeader}>1. Use of Content</Text>
                        <Text style={styles.paragraph}>Prithu provides branded content for personal and professional community promotion. Users are granted a non-exclusive license to share this content provided it carries the Prithu branding and the user's verified details.</Text>

                        <Text style={styles.subHeader}>2. User Conduct</Text>
                        <Text style={styles.paragraph}>You agree not to use Prithu for any unlawful purposes or to post content that is harmful, offensive, or violates the rights of others.</Text>

                        <Text style={styles.subHeader}>3. Intellectual Property</Text>
                        <Text style={styles.paragraph}>All logos, designs, and original media within Prithu are the property of Prithu Community and its licensors.</Text>

                        <Text style={styles.subHeader}>4. Account Responsibility</Text>
                        <Text style={styles.paragraph}>You are responsible for maintaining the confidentiality of your account details and for all activities that occur under your account.</Text>
                    </View>
                ) : (
                    <View>
                        <Text style={styles.lastUpdated}>Last Updated: January 2026</Text>
                        <Text style={styles.paragraph}>Prithu is committed to protecting your privacy. This policy explains how we handle your personal information.</Text>

                        <Text style={styles.subHeader}>Information We Collect</Text>
                        <Text style={styles.paragraph}>We collect information provided by you during registration, including your name, email, phone number, and profile details for the purpose of creating your branded cards.</Text>

                        <Text style={styles.subHeader}>How We Use Data</Text>
                        <Text style={styles.paragraph}>Your contact details are used to dynamically generate visiting cards on the posts you choose to save or share. We do not sell your personal data to third parties.</Text>

                        <Text style={styles.subHeader}>Data Security</Text>
                        <Text style={styles.paragraph}>We implement industry-standard security measures to protect your information from unauthorized access or disclosure.</Text>

                        <Text style={styles.subHeader}>Your Rights</Text>
                        <Text style={styles.paragraph}>You can update or delete your profile information at any time through the app settings.</Text>
                    </View>
                )}
                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        paddingHorizontal: 20,
        backgroundColor: '#fff',
    },
    backBtn: { padding: 6 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#1f2937' },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: '#4f46e5',
    },
    tabText: { fontSize: 14, fontWeight: '600', color: '#94a3b8' },
    activeTabText: { color: '#4f46e5' },
    content: { padding: 25 },
    lastUpdated: { fontSize: 12, color: '#94a3b8', marginBottom: 20, fontWeight: '600' },
    paragraph: { fontSize: 15, color: '#4b5563', lineHeight: 24, marginBottom: 20 },
    subHeader: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginTop: 10, marginBottom: 12 },
});
