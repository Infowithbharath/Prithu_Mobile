import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function HelpCenterScreen({ navigation }) {
    const FAQItem = ({ question, answer }) => (
        <View style={styles.faqItem}>
            <Text style={styles.question}>{question}</Text>
            <Text style={styles.answer}>{answer}</Text>
        </View>
    );

    const ContactMethod = ({ icon, label, value, onPress, color }) => (
        <TouchableOpacity style={styles.contactBtn} onPress={onPress}>
            <View style={[styles.contactIcon, { backgroundColor: color + '15' }]}>
                <Feather name={icon} size={20} color={color} />
            </View>
            <View>
                <Text style={styles.contactLabel}>{label}</Text>
                <Text style={styles.contactValue}>{value}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Feather name="arrow-left" size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Help Center</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                <Text style={styles.sectionTitle}>How can we help you?</Text>

                <View style={styles.contactGrid}>
                    <ContactMethod
                        icon="mail"
                        label="Email Support"
                        value="support@prithu.com"
                        color="#3b82f6"
                        onPress={() => Linking.openURL('mailto:support@prithu.com')}
                    />
                    <ContactMethod
                        icon="message-circle"
                        label="WhatsApp"
                        value="+91 98765 43210"
                        color="#22c55e"
                        onPress={() => Linking.openURL('whatsapp://send?phone=919876543210')}
                    />
                </View>

                <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>

                <FAQItem
                    question="How do I save a branded post?"
                    answer="Open any post you like and tap the 'Save' button. This will automatically generate your branded card with your contact details and save it to your phone's gallery and your Profile's saved collection."
                />
                <FAQItem
                    question="How can I update my visiting card details?"
                    answer="Go to Settings > Edit Footer. There you can toggle which details (Name, Email, Phone, Socials) should appear on your digital visiting card."
                />
                <FAQItem
                    question="Is Prithu free to use?"
                    answer="Prithu offers a wide range of free content for the community. Some premium features and high-definition branded content may require a subscription."
                />
                <FAQItem
                    question="How do I share to WhatsApp Status?"
                    answer="Tap the 'Share' button on any post. Choose WhatsApp from the sharing menu, then select 'My Status' to upload your branded card directly."
                />

                <View style={styles.footerInfo}>
                    <Text style={styles.footerText}>Version 1.0.4</Text>
                    <Text style={styles.footerSubText}>© 2026 Prithu Community</Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        paddingHorizontal: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    backBtn: { padding: 6 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#1f2937' },
    content: { padding: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b', marginTop: 10, marginBottom: 20 },
    contactGrid: { gap: 12, marginBottom: 30 },
    contactBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 16,
        gap: 16,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        elevation: 2,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
    },
    contactIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    contactLabel: { fontSize: 12, color: '#64748b', fontWeight: '600', textTransform: 'uppercase' },
    contactValue: { fontSize: 15, color: '#1e293b', fontWeight: '700', marginTop: 2 },
    faqItem: { backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#f1f5f9' },
    question: { fontSize: 15, fontWeight: '700', color: '#1e293b', marginBottom: 8 },
    answer: { fontSize: 14, color: '#64748b', lineHeight: 22 },
    footerInfo: { marginTop: 40, alignItems: 'center', paddingBottom: 20 },
    footerText: { fontSize: 12, color: '#94a3b8', fontWeight: '600' },
    footerSubText: { fontSize: 11, color: '#cbd5e1', marginTop: 4 },
});
