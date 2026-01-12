import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Platform, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function AboutPrithuScreen({ navigation }) {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Feather name="arrow-left" size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>About Prithu</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <LinearGradient
                    colors={['#4f46e5', '#3b82f6']}
                    style={styles.heroSection}
                >
                    <Image
                        source={require('../../assets/prithulogo.png')}
                        style={styles.logo}
                    />
                    <Text style={styles.appName}>Prithu</Text>
                    <Text style={styles.tagline}>Empowering Professional Branding</Text>
                    <View style={styles.versionBadge}>
                        <Text style={styles.versionText}>v1.0.4</Text>
                    </View>
                </LinearGradient>

                <View style={styles.content}>
                    <Text style={styles.sectionTitle}>Our Vision</Text>
                    <Text style={styles.paragraph}>
                        Prithu was born out of a desire to help every professional and business person build their brand effortlessly.
                        We believe that sharing inspiring content shouldn't come at the cost of your professional identity.
                    </Text>

                    <Text style={styles.sectionTitle}>What We Do</Text>
                    <Text style={styles.paragraph}>
                        We provide a curated feed of beautiful images and videos that you can instantly personalize with your own
                        digital visiting card. Every time you share a post from Prithu, you're not just sharing content—you're
                        sharing your professional self.
                    </Text>

                    <Text style={styles.sectionTitle}>Join the Community</Text>
                    <Text style={styles.paragraph}>
                        Join thousands of users who are already using Prithu to elevate their social media presence and grow
                        their business network through branded sharing.
                    </Text>

                    <View style={styles.socialLinks}>
                        <TouchableOpacity style={styles.socialBtn}>
                            <Feather name="globe" size={20} color="#4f46e5" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialBtn}>
                            <Feather name="instagram" size={20} color="#e4405f" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialBtn}>
                            <Feather name="facebook" size={20} color="#1877f2" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialBtn}>
                            <Feather name="twitter" size={20} color="#1da1f2" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.credits}>
                        <Text style={styles.madeWith}>Made with ❤️ for the Community</Text>
                        <Text style={styles.copyright}>© 2026 Prithu. All rights reserved.</Text>
                    </View>
                </View>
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
    heroSection: {
        paddingVertical: 50,
        alignItems: 'center',
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
    },
    logo: {
        width: 100,
        height: 100,
        borderRadius: 25,
        backgroundColor: '#fff',
        marginBottom: 20,
    },
    appName: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: 1 },
    tagline: { fontSize: 16, color: 'rgba(255,255,255,0.9)', marginTop: 8, fontWeight: '500' },
    versionBadge: {
        marginTop: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
    },
    versionText: { color: '#fff', fontSize: 12, fontWeight: '700' },
    content: { padding: 30 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b', marginTop: 20, marginBottom: 12 },
    paragraph: { fontSize: 15, color: '#4b5563', lineHeight: 26, marginBottom: 10 },
    socialLinks: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 40 },
    socialBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    credits: { marginTop: 60, alignItems: 'center', paddingBottom: 20 },
    madeWith: { fontSize: 14, color: '#64748b', fontWeight: '600' },
    copyright: { fontSize: 12, color: '#94a3b8', marginTop: 6 },
});
