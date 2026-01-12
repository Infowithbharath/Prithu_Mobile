import React, { useState, useContext, useCallback } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions, ActivityIndicator, Linking, Platform, UIManager, RefreshControl, FlatList, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Feather, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMN_SIZE = SCREEN_WIDTH / 3;
const SERVER_URL = 'http://192.168.1.46:5000';

export default function ProfileScreen({ navigation }) {
    const { user, logout } = useContext(AuthContext);
    const [profileData, setProfileData] = useState(null);
    const [savedFeeds, setSavedFeeds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [activeTab, setActiveTab] = useState('saved'); // 'posts', 'saved'

    const fetchData = async () => {
        // We don't want to set global loading if we're refreshing
        if (!refreshing) setLoading(true);
        await Promise.all([fetchUserProfile(), fetchSavedFeeds()]);
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchData().finally(() => setRefreshing(false));
    }, []);

    const fetchUserProfile = async () => {
        try {
            const { data } = await api.get('/get/profile/detail');
            let profile = data?.profile || user;
            if (profile) {
                if (typeof profile.socialLinks === 'string') {
                    try { profile.socialLinks = JSON.parse(profile.socialLinks); } catch (e) { profile.socialLinks = {}; }
                }
                setProfileData(profile);
            }
        } catch (error) {
            console.log("Error fetching user profile:", error);
            if (user && !profileData) setProfileData(user);
        }
    };

    const fetchSavedFeeds = async () => {
        try {
            const { data } = await api.get('/user/get/saved/feeds');
            if (data?.savedFeeds) {
                setSavedFeeds(data.savedFeeds);
            }
        } catch (error) {
            console.log("Error fetching saved feeds:", error);
        }
    };

    const getImageUrl = (path) => {
        if (!path) return null;
        if (typeof path !== 'string') return null;
        let cleanPath = path;
        if (cleanPath.includes('192.168.1.46:5000') && cleanPath.startsWith('https:')) {
            cleanPath = cleanPath.replace('https:', 'http:');
        }
        cleanPath = cleanPath.replace('localhost', '192.168.1.46').replace('127.0.0.1', '192.168.1.46');
        if (cleanPath.startsWith('http')) return cleanPath;
        const slashPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
        return `${SERVER_URL}${slashPath}`;
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Toast.show({ type: 'error', text1: 'Permission Denied', text2: 'Need gallery access!' });
            return;
        }
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });
        if (!result.canceled) uploadAvatar(result.assets[0]);
    };

    const uploadAvatar = async (asset) => {
        setUploading(true);
        try {
            const formData = new FormData();
            const filename = asset.uri.split('/').pop();
            const match = /\.(\w+)$/.exec(filename);
            formData.append('file', { uri: asset.uri, name: filename || 'profile.jpg', type: match ? `image/${match[1]}` : `image` });
            await api.post('/user/profile/detail/update', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            Toast.show({ type: 'success', text1: 'Success', text2: 'Profile picture updated!' });
            fetchUserProfile();
        } catch (error) {
            Toast.show({ type: 'error', text1: 'Upload Failed', text2: 'Could not update profile picture.' });
        } finally { setUploading(false); }
    };

    const pickCoverImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') return;
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.7,
        });
        if (!result.canceled) uploadCover(result.assets[0]);
    };

    const uploadCover = async (asset) => {
        setUploading(true);
        try {
            const formData = new FormData();
            const filename = asset.uri.split('/').pop();
            const match = /\.(\w+)$/.exec(filename);
            formData.append('coverPhoto', { uri: asset.uri, name: filename || 'cover.jpg', type: match ? `image/${match[1]}` : `image` });
            await api.post('/user/profile/cover/update', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            Toast.show({ type: 'success', text1: 'Success', text2: 'Cover photo updated!' });
            fetchUserProfile();
        } catch (error) {
            Toast.show({ type: 'error', text1: 'Upload Failed', text2: 'Could not update cover photo.' });
        } finally { setUploading(false); }
    };

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            <View style={styles.coverPhotoContainer}>
                {profileData?.coverPhoto ? (
                    <Image source={{ uri: getImageUrl(profileData.coverPhoto) }} style={styles.coverPhoto} />
                ) : (
                    <View style={[styles.coverPhoto, styles.defaultCover]}>
                        <MaterialCommunityIcons name="image-filter-hdr" size={48} color="rgba(255,255,255,0.3)" />
                    </View>
                )}
                <View style={styles.overlay} />
                <TouchableOpacity style={styles.editCoverBtn} onPress={pickCoverImage} disabled={uploading}>
                    <Feather name="camera" size={16} color="#000" />
                    <Text style={styles.editCoverText}>Edit Cover</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.settingsBtn} onPress={() => navigation.navigate('Settings')}>
                    <Feather name="settings" size={20} color="#fff" />
                </TouchableOpacity>
            </View>

            <View style={styles.floatingProfileCarD}>
                <View style={styles.avatarWrapper}>
                    {uploading ? (
                        <View style={[styles.avatar, { justifyContent: 'center', alignItems: 'center' }]}>
                            <ActivityIndicator color="#2563EB" />
                        </View>
                    ) : (
                        <Image
                            source={{ uri: `${getImageUrl(profileData?.modifyAvatar || profileData?.profileAvatar || profileData?.avatar || profileData?.profilePicture) || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}${profileData?.avatarUpdatedAt ? '?t=' + new Date(profileData.avatarUpdatedAt).getTime() : ''}` }}
                            style={styles.avatar}
                        />
                    )}
                    <TouchableOpacity style={styles.cameraBadge} onPress={pickImage} disabled={uploading}>
                        <Feather name="camera" size={12} color="#fff" />
                    </TouchableOpacity>
                </View>

                <View style={styles.identitySection}>
                    <Text style={styles.nameText}>{profileData?.name} {profileData?.lastName || ''}</Text>
                    <Text style={styles.usernameText}>@{profileData?.userName || profileData?.username || 'username'}</Text>
                    <TouchableOpacity style={styles.editPill} onPress={() => navigation.navigate('EditProfile')}>
                        <Feather name="edit-2" size={14} color="#fff" />
                        <Text style={styles.editPillText}>Edit Profile</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.bioSection}>
                    <Text style={styles.bioText} numberOfLines={4}>{profileData?.profileSummary || profileData?.bio || "No bio added yet."}</Text>
                </View>
            </View>

            {/* Social Links Snippet */}
            {profileData?.socialLinks && typeof profileData.socialLinks === 'object' && Object.values(profileData.socialLinks).some(l => l) && (
                <View style={styles.socialContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.socialScroll}>
                        {Object.entries(profileData.socialLinks).map(([platform, link]) => {
                            if (!link) return null;
                            const colors = { facebook: '#1877F2', twitter: '#1DA1F2', instagram: '#E4405F', linkedin: '#0A66C2', github: '#333', youtube: '#FF0000' };
                            const color = colors[platform.toLowerCase()] || '#4B5563';
                            return (
                                <TouchableOpacity key={platform} style={styles.socialBtn} onPress={() => Linking.openURL(link)}>
                                    <View style={[styles.socialIconCircle, { borderColor: color }]}>
                                        <Feather name={platform.toLowerCase() === 'facebook' ? 'facebook' : platform.toLowerCase() === 'instagram' ? 'instagram' : 'link'} size={18} color={color} />
                                    </View>
                                </TouchableOpacity>
                            )
                        })}
                    </ScrollView>
                </View>
            )}

            {/* Tabs */}
            <View style={styles.tabContainer}>
                <TouchableOpacity style={[styles.tab, activeTab === 'posts' && styles.activeTab]} onPress={() => setActiveTab('posts')}>
                    <Feather name="grid" size={22} color={activeTab === 'posts' ? '#2563EB' : '#94a3b8'} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, activeTab === 'saved' && styles.activeTab]} onPress={() => setActiveTab('saved')}>
                    <Feather name="bookmark" size={22} color={activeTab === 'saved' ? '#2563EB' : '#94a3b8'} />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <Feather name={activeTab === 'saved' ? 'bookmark' : 'grid'} size={48} color="#cbd5e1" />
            <Text style={styles.emptyText}>{activeTab === 'saved' ? "No saved posts yet" : "No posts yet"}</Text>
        </View>
    );

    const renderGridItem = ({ item }) => (
        <TouchableOpacity
            style={styles.gridItem}
            activeOpacity={0.8}
            onPress={() => {
                // Future: Navigate to detail
            }}
        >
            <Image
                source={{ uri: getImageUrl(item.contentUrl || item.image || item.thumbnail) }}
                style={styles.gridImage}
            />
            {item.type === 'video' && (
                <View style={styles.videoBadge}>
                    <MaterialCommunityIcons name="play" size={16} color="#fff" />
                </View>
            )}
        </TouchableOpacity>
    );

    if (loading && !refreshing) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4F46E5" />
            </View>
        )
    }

    const dataSource = activeTab === 'saved' ? savedFeeds : [];

    return (
        <View style={styles.pageContainer}>
            <FlatList
                data={dataSource}
                keyExtractor={(item) => item._id || item.id || Math.random().toString()}
                numColumns={3}
                renderItem={renderGridItem}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={dataSource.length === 0 ? { flexGrow: 1 } : { paddingBottom: 20 }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    pageContainer: { flex: 1, backgroundColor: '#F8FAFC' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
    headerContainer: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
    coverPhotoContainer: { height: 200, width: '100%', backgroundColor: '#1E293B' },
    coverPhoto: { width: '100%', height: '100%', resizeMode: 'cover' },
    defaultCover: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#3B82F6' },
    overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.2)' },
    settingsBtn: { position: 'absolute', top: 50, right: 20, backgroundColor: 'rgba(255,255,255,0.2)', padding: 10, borderRadius: 50 },
    editCoverBtn: { position: 'absolute', top: 50, left: 20, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
    editCoverText: { fontSize: 12, fontWeight: '600', color: '#000' },
    floatingProfileCarD: { marginHorizontal: 20, marginTop: -50, backgroundColor: '#fff', borderRadius: 24, padding: 20, paddingTop: 60, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 },
    avatarWrapper: { position: 'absolute', top: -50, alignSelf: 'center' },
    avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: '#fff' },
    cameraBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#3B82F6', padding: 8, borderRadius: 20, borderWidth: 2, borderColor: '#fff' },
    identitySection: { alignItems: 'center', marginBottom: 12 },
    nameText: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
    usernameText: { fontSize: 14, color: '#6B7280', marginBottom: 12 },
    editPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111827', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 30, gap: 8 },
    editPillText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    bioSection: { width: '100%', alignItems: 'center' },
    bioText: { textAlign: 'center', color: '#4B5563', fontSize: 13, fontStyle: 'italic' },
    socialContainer: { marginTop: 15, paddingBottom: 10 },
    socialScroll: { gap: 12, paddingHorizontal: 20 },
    socialBtn: { alignItems: 'center' },
    socialIconCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
    tabContainer: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#f1f5f9', marginTop: 10 },
    tab: { flex: 1, height: 50, justifyContent: 'center', alignItems: 'center' },
    activeTab: { borderBottomWidth: 2, borderBottomColor: '#2563EB' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60, paddingBottom: 60 },
    emptyText: { marginTop: 12, color: '#94a3b8', fontSize: 14, fontWeight: '500' },
    gridItem: { width: COLUMN_SIZE, height: COLUMN_SIZE, padding: 1 },
    gridImage: { width: '100%', height: '100%', resizeMode: 'cover', backgroundColor: '#f1f5f9' },
    videoBadge: { position: 'absolute', top: 5, right: 5, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 4, padding: 2 },
});
