import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, ActivityIndicator, Alert } from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import api from '../services/api';
import Toast from 'react-native-toast-message';

import { AuthContext } from '../context/AuthContext';

export default function FooterEditScreen({ navigation }) {
    const { refreshUser } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [visibility, setVisibility] = useState(null);
    const [updating, setUpdating] = useState(null);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await api.get('/profile/visibility');
            if (data?.success) {
                setVisibility(data.visibility);
            }
        } catch (error) {
            console.log("Error fetching settings:", error);
            Toast.show({ type: 'error', text1: 'Error', text2: 'Failed to load settings' });
        } finally {
            setLoading(false);
        }
    };

    const toggleVisibility = async (field, currentValue) => {
        const newValue = currentValue === 'public' ? 'private' : 'public';
        setUpdating(field);
        try {
            const payload = { field, value: newValue };
            const { data } = await api.put('/profile/toggle-visibility', payload);
            if (data?.success) {
                setVisibility(data.visibility);
                await refreshUser(); // Refresh global user state to get monitor modifyAvatar
            }
        } catch (error) {
            console.log("Update visibility error:", error);
            Toast.show({ type: 'error', text1: 'Failed', text2: `Could not update ${field}` });
        } finally {
            setUpdating(null);
        }
    };

    const renderToggle = (label, field, currentValue) => (
        <View style={styles.toggleItem}>
            <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>{label}</Text>
                {updating === field && <ActivityIndicator size="small" color="#4f46e5" style={{ marginLeft: 8 }} />}
            </View>
            <Switch
                value={currentValue === 'public'}
                onValueChange={() => toggleVisibility(field, currentValue)}
                trackColor={{ false: "#d1d5db", true: "#4f46e5" }}
                thumbColor={currentValue === 'public' ? "#fff" : "#f4f3f4"}
                disabled={updating !== null}
            />
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4f46e5" />
            </View>
        );
    }

    return (
        <View style={styles.container}>


            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Feather name="arrow-left" size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Footer</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                <View style={styles.introCard}>
                    <Feather name="info" size={20} color="#4f46e5" />
                    <Text style={styles.introText}>
                        Configure which details appear on your digital visiting card at the bottom of every post.
                    </Text>
                </View>

                <View style={styles.sectionCard}>
                    {/* Global Footer Toggle */}
                    <View style={[styles.toggleItem, styles.mainToggle]}>
                        <View>
                            <Text style={styles.mainToggleLabel}>Enable Visiting Card</Text>
                            <Text style={styles.subText}>Show your contact details on your posts</Text>
                        </View>
                        <Switch
                            value={visibility?.footer === 'public'}
                            onValueChange={() => toggleVisibility('footer', visibility?.footer)}
                            trackColor={{ false: "#d1d5db", true: "#4f46e5" }}
                            thumbColor={visibility?.footer === 'public' ? "#fff" : "#f4f3f4"}
                            disabled={updating !== null}
                        />
                    </View>

                    {/* Individual Controls */}
                    <View style={[styles.controlsArea, visibility?.footer !== 'public' && { opacity: 0.5 }]}>
                        <View style={styles.divider} />
                        {renderToggle("Profile Picture", "profileAvatar", visibility?.profileAvatar)}
                        <View style={styles.divider} />
                        {renderToggle("Remove Background", "removeBackground", visibility?.removeBackground)}
                        <View style={styles.divider} />
                        {renderToggle("Full Name", "name", visibility?.name)}
                        <View style={styles.divider} />
                        {renderToggle("Email Address", "email", visibility?.email)}
                        <View style={styles.divider} />
                        {renderToggle("Phone Number", "phoneNumber", visibility?.phoneNumber)}

                        <View style={styles.divider} />
                        <Text style={styles.groupLabel}>Social Media Icons</Text>
                        {renderToggle("Facebook", "facebook", visibility?.socialLinks?.facebook)}
                        {renderToggle("Instagram", "instagram", visibility?.socialLinks?.instagram)}
                        {renderToggle("Twitter", "twitter", visibility?.socialLinks?.twitter)}
                        {renderToggle("LinkedIn", "linkedin", visibility?.socialLinks?.linkedin)}
                    </View>
                </View>

                <View style={styles.previewHint}>
                    <Feather name="eye" size={14} color="#94a3b8" />
                    <Text style={styles.previewHintText}>Changes are reflected instantly on your feed.</Text>
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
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
    backBtn: {
        padding: 6,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1f2937',
    },
    scrollContent: {
        padding: 20,
    },
    introCard: {
        flexDirection: 'row',
        backgroundColor: '#eef2ff',
        padding: 16,
        borderRadius: 16,
        marginBottom: 20,
        alignItems: 'center',
        gap: 12,
    },
    introText: {
        flex: 1,
        fontSize: 14,
        color: '#4338ca',
        lineHeight: 20,
    },
    sectionCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        elevation: 2,
    },
    toggleItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },
    mainToggle: {
        backgroundColor: '#f1f5f9',
        paddingVertical: 20,
    },
    toggleInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    toggleLabel: {
        fontSize: 15,
        color: '#1e293b',
        fontWeight: '500',
    },
    mainToggleLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 2,
    },
    subText: {
        fontSize: 12,
        color: '#64748b',
    },
    groupLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#94a3b8',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 4,
        textTransform: 'uppercase',
    },
    controlsArea: {
        width: '100%',
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f9',
        marginHorizontal: 16,
    },
    previewHint: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
        gap: 6,
    },
    previewHintText: {
        fontSize: 13,
        color: '#94a3b8',
    }
});
