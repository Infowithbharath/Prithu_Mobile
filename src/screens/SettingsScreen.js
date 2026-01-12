import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native';
import { Feather, MaterialIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { AuthContext } from '../context/AuthContext';

export default function SettingsScreen({ navigation }) {
    const { logout } = useContext(AuthContext);

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout from Prithu?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Logout", style: "destructive", onPress: logout }
            ]
        );
    };

    const SettingItem = ({ icon, label, subLabel, onPress, color = "#1f2937", rightElement }) => (
        <TouchableOpacity style={styles.item} onPress={onPress}>
            <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
                <Feather name={icon} size={20} color={color} />
            </View>
            <View style={styles.itemContent}>
                <Text style={styles.itemLabel}>{label}</Text>
                {subLabel && <Text style={styles.itemSubLabel}>{subLabel}</Text>}
            </View>
            {rightElement ? rightElement : <Feather name="chevron-right" size={18} color="#94a3b8" />}
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>


            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Feather name="arrow-left" size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* ACCOUNT SECTION */}
                <Text style={styles.sectionHeader}>Account</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon="user"
                        label="Edit Profile"
                        subLabel="Photo, Name, and Bio"
                        onPress={() => navigation.navigate('EditProfile')}
                        color="#4f46e5"
                    />
                    <View style={styles.divider} />
                    <SettingItem
                        icon="layout"
                        label="Edit Footer"
                        subLabel="Customize your visiting card"
                        onPress={() => navigation.navigate('FooterEdit')}
                        color="#06ae56"
                    />
                    <View style={styles.divider} />
                    <SettingItem
                        icon="shield"
                        label="Security"
                        subLabel="Password and authentication"
                        onPress={() => { }}
                        color="#f59e0b"
                    />
                </View>

                {/* GROWTH & REWARDS */}
                <Text style={styles.sectionHeader}>Growth & Rewards</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon="star"
                        label="Subscription"
                        subLabel="Manage your premium membership"
                        onPress={() => navigation.navigate('Subscription')}
                        color="#8b5cf6"
                    />
                    <View style={styles.divider} />
                    <SettingItem
                        icon="share-2"
                        label="Referral Program"
                        subLabel="Earn rewards by inviting friends"
                        onPress={() => navigation.navigate('Referral')}
                        color="#10b981"
                    />
                </View>

                {/* PREFERENCES */}
                <Text style={styles.sectionHeader}>Preferences</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon="bell"
                        label="Notifications"
                        subLabel="Push notifications, sounds"
                        onPress={() => { }}
                        color="#ec4899"
                    />
                    <View style={styles.divider} />
                    <SettingItem
                        icon="moon"
                        label="Appearance"
                        subLabel="Light / Dark mode"
                        onPress={() => { }}
                        color="#7c3aed"
                    />
                    {/* <View style={styles.divider} />
                    <SettingItem
                        icon="globe"
                        label="Language"
                        subLabel="App and feed language"
                        onPress={() => { }}
                        color="#3b82f6"
                    /> */}
                </View>

                {/* SUPPORT & INFO */}
                <Text style={styles.sectionHeader}>Support & Info</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon="help-circle"
                        label="Help Center"
                        onPress={() => navigation.navigate('HelpCenter')}
                        color="#64748b"
                    />
                    <View style={styles.divider} />
                    <SettingItem
                        icon="file-text"
                        label="Terms & Privacy"
                        onPress={() => navigation.navigate('TermsPrivacy')}
                        color="#64748b"
                    />
                    <View style={styles.divider} />
                    <SettingItem
                        icon="info"
                        label="About Prithu"
                        onPress={() => navigation.navigate('AboutPrithu')}
                        color="#64748b"
                    />
                </View>

                {/* LOGOUT */}
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Feather name="log-out" size={20} color="#ef4444" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                <View style={styles.versionContainer}>
                    <Text style={styles.versionText}>Prithu App Version 1.0.4</Text>
                    <Text style={styles.versionSubText}>Made with ❤️ for Prithu Community</Text>
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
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
    sectionHeader: {
        fontSize: 13,
        fontWeight: '700',
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 12,
        marginLeft: 4,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 25,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    itemContent: {
        flex: 1,
    },
    itemLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1e293b',
    },
    itemSubLabel: {
        fontSize: 13,
        color: '#64748b',
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f9',
        marginLeft: 72,
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fee2e2',
        padding: 16,
        borderRadius: 16,
        marginTop: 10,
        gap: 10,
        borderWidth: 1,
        borderColor: '#fecaca',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#ef4444',
    },
    versionContainer: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 20,
    },
    versionText: {
        fontSize: 13,
        color: '#94a3b8',
        fontWeight: '500',
    },
    versionSubText: {
        fontSize: 11,
        color: '#cbd5e1',
        marginTop: 4,
    },
});
