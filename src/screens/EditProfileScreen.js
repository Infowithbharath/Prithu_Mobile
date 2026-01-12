import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Toast from 'react-native-toast-message';

export default function EditProfileScreen({ navigation }) {
    const { userToken, logout } = useContext(AuthContext); // userToken needed for API calls if not using interceptor, but api.js handles it.
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        lastName: '',
        userName: '',
        bio: '',
        profileSummary: '',
        phoneNumber: '',
        whatsAppNumber: '',
        address: '',
        city: '',
        country: '',
        socialLinks: {
            facebook: '',
            instagram: '',
            twitter: '',
            linkedin: '',
            github: '',
            youtube: '',
            website: ''
        }
    });

    useEffect(() => {
        fetchProfileDetails();
    }, []);

    const fetchProfileDetails = async () => {
        try {
            const { data } = await api.get('/get/profile/detail');
            if (data?.profile) {
                const p = data.profile;
                setFormData({
                    name: p.name || '',
                    lastName: p.lastName || '',
                    userName: p.userName || '',
                    bio: p.bio || '',
                    profileSummary: p.profileSummary || '',
                    phoneNumber: p.phoneNumber || '',
                    whatsAppNumber: p.whatsAppNumber || '',
                    address: p.address || '',
                    city: p.city || '',
                    country: p.country || '',
                    socialLinks: {
                        facebook: p.socialLinks?.facebook || '',
                        instagram: p.socialLinks?.instagram || '',
                        twitter: p.socialLinks?.twitter || '',
                        linkedin: p.socialLinks?.linkedin || '',
                        github: p.socialLinks?.github || '',
                        youtube: p.socialLinks?.youtube || '',
                        website: p.socialLinks?.website || ''
                    }
                });
            }
        } catch (error) {
            console.error(error);
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to load profile details'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSocialChange = (platform, value) => {
        setFormData(prev => ({
            ...prev,
            socialLinks: {
                ...prev.socialLinks,
                [platform]: value
            }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Create FormData object matching the web implementation
            // Web: const payload = new FormData();
            // Object.entries(formData).forEach(...)
            // However, React Native FormData works a bit differently with images, but for text fields it's similar.
            // The backend endpoint `/api/user/profile/detail/update` expects multipart/form-data.

            const payload = new FormData();

            Object.keys(formData).forEach(key => {
                if (key === 'socialLinks') {
                    payload.append('socialLinks', JSON.stringify(formData.socialLinks));
                } else {
                    payload.append(key, formData[key] || '');
                }
            });

            // Note: If we were uploading an image here, we would append it.
            // Current implementation of this screen is just text details.

            const response = await api.post('/user/profile/detail/update', payload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data) {
                Toast.show({
                    type: 'success',
                    text1: 'Success',
                    text2: 'Profile updated successfully'
                });
                navigation.goBack();
            }
        } catch (error) {
            console.error(error);
            Toast.show({
                type: 'error',
                text1: 'Update Failed',
                text2: error.response?.data?.message || 'Could not update profile'
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Feather name="arrow-left" size={24} color="#1F2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={handleSave} disabled={saving}>
                    {saving ? (
                        <ActivityIndicator size="small" color="#2563EB" />
                    ) : (
                        <Text style={styles.saveButton}>Save</Text>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <Text style={styles.sectionTitle}>Personal Information</Text>

                <View style={styles.row}>
                    <View style={styles.halfInput}>
                        <Text style={styles.label}>First Name</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.name}
                            onChangeText={(t) => handleChange('name', t)}
                            placeholder="First Name"
                        />
                    </View>
                    <View style={styles.halfInput}>
                        <Text style={styles.label}>Last Name</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.lastName}
                            onChangeText={(t) => handleChange('lastName', t)}
                            placeholder="Last Name"
                        />
                    </View>
                </View>

                <Text style={styles.label}>Username</Text>
                <TextInput
                    style={styles.input}
                    value={formData.userName}
                    onChangeText={(t) => handleChange('userName', t)}
                    placeholder="username"
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Bio</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    value={formData.bio}
                    onChangeText={(t) => handleChange('bio', t)}
                    placeholder="Short bio about yourself"
                    multiline
                    numberOfLines={3}
                />

                <Text style={styles.label}>Profile Summary</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    value={formData.profileSummary}
                    onChangeText={(t) => handleChange('profileSummary', t)}
                    placeholder="Detailed professional summary"
                    multiline
                    numberOfLines={4}
                />

                <Text style={styles.sectionTitle}>Contact & Location</Text>

                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                    style={styles.input}
                    value={formData.phoneNumber}
                    onChangeText={(t) => handleChange('phoneNumber', t)}
                    placeholder="Phone Number"
                    keyboardType="phone-pad"
                />

                <Text style={styles.label}>WhatsApp Number</Text>
                <TextInput
                    style={styles.input}
                    value={formData.whatsAppNumber}
                    onChangeText={(t) => handleChange('whatsAppNumber', t)}
                    placeholder="WhatsApp Number"
                    keyboardType="phone-pad"
                />

                <Text style={styles.label}>Address</Text>
                <TextInput
                    style={styles.input}
                    value={formData.address}
                    onChangeText={(t) => handleChange('address', t)}
                    placeholder="Street Address"
                />

                <View style={styles.row}>
                    <View style={styles.halfInput}>
                        <Text style={styles.label}>City</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.city}
                            onChangeText={(t) => handleChange('city', t)}
                            placeholder="City"
                        />
                    </View>
                    <View style={styles.halfInput}>
                        <Text style={styles.label}>Country</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.country}
                            onChangeText={(t) => handleChange('country', t)}
                            placeholder="Country"
                        />
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Social Links</Text>

                {Object.keys(formData.socialLinks).map((platform) => (
                    <View key={platform} style={styles.socialInputContainer}>
                        <Text style={styles.label}>{platform.charAt(0).toUpperCase() + platform.slice(1)}</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.socialLinks[platform]}
                            onChangeText={(t) => handleSocialChange(platform, t)}
                            placeholder={`https://${platform}.com/...`}
                            autoCapitalize="none"
                        />
                    </View>
                ))}

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 50, // Safe area top
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        backgroundColor: '#fff',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    backButton: {
        padding: 4,
    },
    saveButton: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2563EB',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
        marginTop: 20,
        marginBottom: 15,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#4B5563',
        marginBottom: 6,
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: '#1F2937',
        marginBottom: 15,
    },
    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    halfInput: {
        flex: 1,
    },
    socialInputContainer: {
        marginBottom: 5,
    }
});
