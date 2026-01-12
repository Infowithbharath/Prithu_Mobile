import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions, Linking, Alert } from 'react-native';
import ViewShot from 'react-native-view-shot';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import Toast from 'react-native-toast-message';
import { Play, Download, Edit } from 'lucide-react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import api from '../../services/api';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SERVER_URL = 'http://192.168.1.46:5000';

const getImageUrl = (path) => {
    if (!path) return null;
    if (typeof path !== 'string') return null;

    let cleanPath = path.trim();

    // If it's already a full URL, normalize it
    if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
        // Replace localhost/127.0.0.1 with local IP
        cleanPath = cleanPath.replace(/http:\/\/(localhost|127\.0\.0\.1)/gi, 'http://192.168.1.46');
        cleanPath = cleanPath.replace(/https:\/\/(localhost|127\.0\.0\.1)/gi, 'http://192.168.1.46');

        // Ensure http for local IP
        if (cleanPath.includes('192.168.1.46:5000')) {
            cleanPath = cleanPath.replace('https://', 'http://');
        }
        return cleanPath;
    }

    // If it's a relative path, prepend server URL
    const slashPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
    return `${SERVER_URL}${slashPath}`;
};

const getDynamicTheme = (post, currentImageHeight = 400) => {
    const isVideo = (post.type && post.type.toLowerCase().includes('video')) ||
        (post.postType && post.postType.toLowerCase().includes('video')) ||
        (post.contentUrl && /\.(mp4|mov|m4v|3gp|mkv|webm|avi|wmv)$/i.test(post.contentUrl)) ||
        (post.image && /\.(mp4|mov|m4v|3gp|mkv|webm|avi|wmv)$/i.test(post.image));

    // Refined scaling: Direct proportion with a healthy range
    const scale = Math.max(0.85, Math.min(1.5, currentImageHeight / 480));

    const key = post.contentUrl || post.id || 'default';
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
        hash = (hash << 5) - hash + key.charCodeAt(i);
        hash |= 0;
    }
    const palettes = [
        ['#1e5a78', '#0f3a4d'], ['#7c3aed', '#4c1d95'], ['#059669', '#064e3b'],
        ['#db2777', '#831843'], ['#2563eb', '#1e3a8a'], ['#d97706', '#78350f'],
        ['#4b5563', '#111827'],
    ];
    const index = Math.abs(hash) % palettes.length;
    const positions = [
        { bottom: 5, left: 5 },
        { bottom: 5, right: 5 },
    ];
    return {
        colors: palettes[index],
        fontSizeMultiplier: (userName) => (userName.length > 15 ? 0.9 : 1),
        fontStyle: index % 2 === 0 ? 'normal' : 'italic',
        avatarLayout: {
            ...positions[Math.abs(hash >> 2) % positions.length],
            width: (isVideo ? 120 : 145) * scale,
            height: (isVideo ? 150 : 181) * scale
        }
    };
};

const PostCard = ({ post, isVisible, currentUser, viewHeight }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [imageHeight, setImageHeight] = useState(400);
    const [aspectRatio, setAspectRatio] = useState(1);
    const [isCapturing, setIsCapturing] = useState(false);
    const viewShotRef = useRef();

    const isVideo = (post.type && post.type.toLowerCase().includes('video')) ||
        (post.postType && post.postType.toLowerCase().includes('video')) ||
        (post.contentUrl && /\.(mp4|mov|m4v|3gp|mkv|webm|avi|wmv)$/i.test(post.contentUrl)) ||
        (post.image && /\.(mp4|mov|m4v|3gp|mkv|webm|avi|wmv)$/i.test(post.image));

    const handleSave = async () => {
        try {
            const { status } = await MediaLibrary.requestPermissionsAsync(true);
            if (status !== 'granted') {
                Alert.alert("Permission Required", "We need access to your gallery to save your content.");
                return;
            }

            // --- 🎥 VIDEO DOWNLOAD LOGIC ---
            if (isVideo) {
                const token = await AsyncStorage.getItem('token');
                const brandedDownloadUrl = `${api.defaults.baseURL}/user/feed/download-branded/${post._id || post.id}`;

                Toast.show({
                    type: 'info',
                    text1: 'Processing Branded Video...',
                    text2: 'Integrating your footer into the video. ⏳',
                    autoHide: false,
                    position: 'bottom'
                });

                const filename = `Prithu_Branded_${post._id || post.id}.mp4`;
                const fileUri = `${FileSystem.cacheDirectory}${filename}`;

                try {
                    const downloadRes = await FileSystem.downloadAsync(brandedDownloadUrl, fileUri, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });

                    if (downloadRes.uri) {
                        const asset = await MediaLibrary.createAssetAsync(downloadRes.uri);
                        await MediaLibrary.createAlbumAsync('Prithu', asset, false);

                        Toast.hide();
                        Toast.show({
                            type: 'success',
                            text1: 'Branded Video Saved!',
                            text2: 'The video with your footer is now in your gallery! 🎥✅',
                            position: 'bottom'
                        });

                        // Notify backend
                        api.post('/user/feed/save', { feedId: post._id || post.id }).catch(() => { });
                    }
                } catch (dlErr) {
                    console.log("Branded Video Download Error:", dlErr);
                    Toast.hide();
                    Alert.alert("Branding Failed", "Could not process and download the branded video.");
                }
                return;
            }

            // --- 🖼️ IMAGE CAPTURE LOGIC (Branded Card) ---
            Toast.show({
                type: 'info',
                text1: 'Creating your branded card...',
                text2: 'Processing media and footer. ⏳',
                autoHide: false,
                position: 'bottom'
            });

            setIsCapturing(true);

            // Notify backend
            api.post('/user/feed/save', { feedId: post._id || post.id }).catch(() => { });

            setTimeout(async () => {
                try {
                    const uri = await viewShotRef.current.capture();
                    if (uri) {
                        await MediaLibrary.saveToLibraryAsync(uri);
                        Toast.hide();
                        Toast.show({
                            type: 'success',
                            text1: 'Saved to Gallery!',
                            text2: 'Your branded card is ready! 📸✅',
                            position: 'bottom'
                        });
                    }
                } catch (err) {
                    console.log("Capture Error:", err);
                    Alert.alert("Save Failed", "Could not capture the post card.");
                } finally {
                    setIsCapturing(false);
                }
            }, 600);

        } catch (error) {
            console.log("Save Main Error:", error);
            Toast.hide();
            setIsCapturing(false);
        }
    };

    const handleShare = async () => {
        try {
            if (!(await Sharing.isAvailableAsync())) {
                Alert.alert("Error", "Sharing is not available on this device.");
                return;
            }

            // --- 🎥 VIDEO SHARING LOGIC ---
            if (isVideo) {
                const token = await AsyncStorage.getItem('token');
                const brandedDownloadUrl = `${api.defaults.baseURL}/user/feed/download-branded/${post._id || post.id}`;

                Toast.show({
                    type: 'info',
                    text1: 'Preparing Branded Video...',
                    text2: 'Integrating your footer for sharing. ⏳',
                    autoHide: false,
                    position: 'bottom'
                });

                const filename = `Prithu_Branded_${post._id || post.id}.mp4`;
                const fileUri = `${FileSystem.cacheDirectory}${filename}`;

                try {
                    const downloadRes = await FileSystem.downloadAsync(brandedDownloadUrl, fileUri, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });

                    if (downloadRes.uri) {
                        Toast.hide();
                        await Sharing.shareAsync(downloadRes.uri, {
                            mimeType: 'video/mp4',
                            dialogTitle: 'Share your branded video',
                            UTI: 'public.mpeg-4'
                        });
                    }
                } catch (dlErr) {
                    console.log("Branded Video Share Error:", dlErr);
                    Toast.hide();
                    Alert.alert("Sharing Failed", "Could not process the branded video for sharing.");
                }
                return;
            }

            // --- 🖼️ IMAGE SHARING LOGIC (Branded Card) ---
            Toast.show({
                type: 'info',
                text1: 'Preparing post for sharing...',
                text2: 'Generating your branded card. ⏳',
                autoHide: false,
                position: 'bottom'
            });

            setIsCapturing(true);

            setTimeout(async () => {
                try {
                    const uri = await viewShotRef.current.capture();
                    if (uri) {
                        Toast.hide();
                        await Sharing.shareAsync(uri, {
                            mimeType: 'image/jpeg',
                            dialogTitle: 'Share your branded post card',
                            UTI: 'public.jpeg'
                        });
                    }
                } catch (err) {
                    console.log("Share Capture Error:", err);
                    Alert.alert("Share Failed", "Could not prepare the branded card for sharing.");
                } finally {
                    setIsCapturing(false);
                }
            }, 600);

        } catch (error) {
            console.log("Share Main Error:", error);
            Toast.hide();
            setIsCapturing(false);
        }
    };

    const fullName = [currentUser?.name, currentUser?.lastName].filter(Boolean).join(' ') || currentUser?.userName || 'User Name';
    const userEmail = currentUser?.email || currentUser?.userEmail || '';
    const userPhone = currentUser?.phoneNumber || currentUser?.phone || '';
    const socialLinks = currentUser?.socialLinks || {};
    const theme = getDynamicTheme(post, imageHeight);

    useEffect(() => {
        const mediaUrl = post.contentUrl || post.image;
        if (!isVideo && mediaUrl) {
            Image.getSize(getImageUrl(mediaUrl), (width, height) => {
                const ratio = width / height;
                setAspectRatio(ratio);
                const cardWidth = SCREEN_WIDTH - 20;
                const calculatedHeight = cardWidth / ratio;
                const hasFooter = currentUser?.visibility?.footer !== 'private';
                const reservedHeight = hasFooter ? 160 : 70;
                const maxHeight = (viewHeight || (SCREEN_HEIGHT - 150)) - reservedHeight;
                setImageHeight(Math.min(calculatedHeight, Math.max(200, maxHeight)));
            }, () => setImageHeight(400));
        }
    }, [post.contentUrl, post.image, isVideo, viewHeight, currentUser?.visibility?.footer]);

    const videoSource = isVideo ? getImageUrl(post.contentUrl || post.image) : null;
    const player = useVideoPlayer(videoSource, p => {
        if (!p) return;
        p.loop = true;
        p.muted = false;
        p.autostart = true;
    });

    useEffect(() => {
        if (!player || !isVideo) return;
        const handleDimensions = () => {
            try {
                let width = 0;
                let height = 0;

                if (player.src?.naturalSize) {
                    width = player.src.naturalSize.width;
                    height = player.src.naturalSize.height;
                } else if (player.src?.width && player.src?.height) {
                    width = player.src.width;
                    height = player.src.height;
                }

                if (width && height) {
                    const ratio = width / height;
                    console.log(`Detected Video Aspect Ratio: ${ratio}`);
                    setAspectRatio(ratio);
                    const cardWidth = SCREEN_WIDTH - 20;
                    const calculatedHeight = cardWidth / ratio;
                    const hasFooter = currentUser?.visibility?.footer !== 'private';
                    const reservedHeight = hasFooter ? 160 : 70;
                    const maxHeight = (viewHeight || (SCREEN_HEIGHT - 150)) - reservedHeight;
                    setImageHeight(Math.min(calculatedHeight, Math.max(200, maxHeight)));
                }
            } catch (e) {
                console.log("Safe Dimension Fetch Error:", e);
            }
        };
        const subs = [
            player.addListener('statusChange', handleDimensions),
            player.addListener('metadataChange', handleDimensions)
        ];
        handleDimensions();
        return () => {
            try {
                subs.forEach(s => s?.remove());
            } catch (e) { }
        };
    }, [player, isVideo, viewHeight, currentUser?.visibility?.footer]);

    useEffect(() => {
        if (!player || !isVideo) return;
        try {
            if (isVisible && isPlaying) {
                player.play();
            } else {
                player.pause();
            }
        } catch (e) {
            console.log("Safe Playback Control Error:", e);
        }
    }, [isVisible, isPlaying, player, isVideo]);

    useEffect(() => {
        setIsPlaying(isVisible);
    }, [isVisible]);

    return (
        <View style={[styles.container, { height: viewHeight || SCREEN_HEIGHT }]}>
            <ViewShot ref={viewShotRef} options={{ format: "jpg", quality: 0.9 }}>
                <View style={styles.cardWrapper}>
                    <View style={[styles.mediaContainer, { height: imageHeight, backgroundColor: '#1a1a1a' }]}>

                        {/* Video or Image Layer (Contains Content Properly) */}
                        {isVideo ? (
                            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'transparent' }]}>
                                <VideoView
                                    key={videoSource}
                                    style={[styles.media, { backgroundColor: 'transparent' }]}
                                    player={player}
                                    contentFit="contain"
                                    nativeControls={false}
                                />
                                {isCapturing && (
                                    <Image
                                        source={{
                                            uri: getImageUrl(
                                                post.thumbnail || post.contentUrl || post.image
                                            )
                                        }}
                                        style={[StyleSheet.absoluteFill, styles.media]}
                                        resizeMode="contain"
                                    />
                                )}
                                {!isCapturing && (
                                    <TouchableOpacity
                                        style={styles.playButton}
                                        onPress={() => setIsPlaying(!isPlaying)}
                                    >
                                        {!isPlaying && (
                                            <View style={styles.playCircle}>
                                                <Play size={50} color="#fff" fill="#fff" />
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                )}
                            </View>
                        ) : (
                            <Image
                                source={{
                                    uri: getImageUrl(post.contentUrl || post.image)
                                }}
                                style={styles.media}
                                resizeMode="contain"
                            />
                        )}

                        {/* 🟢 Consolidated Branding Overlay (Surgically Pinned to Floating Content) */}
                        <View style={[StyleSheet.absoluteFill, { zIndex: 9999, pointerEvents: 'box-none' }]}>
                            {(() => {
                                const cardWidth = SCREEN_WIDTH - 20;
                                const currentRatio = aspectRatio || 1;
                                const renderedWidth = Math.min(cardWidth, imageHeight * currentRatio);
                                const renderedHeight = Math.min(imageHeight, cardWidth / currentRatio);

                                // The critical math: Offset determines how much empty space (blur) is on the sides/top
                                const contentOffsetX = (cardWidth - renderedWidth) / 2;
                                const contentOffsetY = (imageHeight - renderedHeight) / 2;

                                const showTransparent = currentUser?.visibility?.removeBackground === 'public';
                                const avatarToUse = showTransparent
                                    ? (currentUser?.modifyAvatar || currentUser?.profileAvatar || currentUser?.avatar || currentUser?.profilePicture)
                                    : (currentUser?.profileAvatar || currentUser?.avatar || currentUser?.profilePicture);

                                return (
                                    <>
                                        <Image
                                            source={require('../../../assets/prithulogo.png')}
                                            style={[styles.logo, {
                                                top: 10 + contentOffsetY,
                                                right: 10 + contentOffsetX,
                                                zIndex: 10000
                                            }]}
                                            resizeMode="contain"
                                        />
                                        {currentUser?.visibility?.profileAvatar !== 'private' && (
                                            <View style={[
                                                styles.avatarOverlay,
                                                showTransparent && {
                                                    backgroundColor: 'transparent',
                                                    elevation: 0,
                                                    shadowColor: 'transparent',
                                                    shadowOpacity: 0,
                                                    shadowRadius: 0,
                                                    borderWidth: 0,
                                                    padding: 0
                                                },
                                                {
                                                    width: theme.avatarLayout.width,
                                                    height: theme.avatarLayout.height,
                                                    borderRadius: showTransparent ? 0 : 4,
                                                    top: theme.avatarLayout.top !== undefined ? theme.avatarLayout.top + contentOffsetY : undefined,
                                                    bottom: theme.avatarLayout.bottom !== undefined
                                                        ? (showTransparent ? theme.avatarLayout.bottom - 5 : theme.avatarLayout.bottom) + contentOffsetY
                                                        : undefined,
                                                    left: theme.avatarLayout.left !== undefined
                                                        ? (showTransparent ? theme.avatarLayout.left - 5 : theme.avatarLayout.left) + contentOffsetX
                                                        : undefined,
                                                    right: theme.avatarLayout.right !== undefined
                                                        ? (showTransparent ? theme.avatarLayout.right - 5 : theme.avatarLayout.right) + contentOffsetX
                                                        : undefined,
                                                    zIndex: 10001
                                                }
                                            ]}>
                                                <Image
                                                    source={{ uri: `${getImageUrl(avatarToUse)}${currentUser?.avatarUpdatedAt ? '?t=' + new Date(currentUser.avatarUpdatedAt).getTime() : ''}` }}
                                                    style={[
                                                        styles.avatarInner,
                                                        showTransparent && { backgroundColor: 'transparent', borderRadius: 0 }
                                                    ]}
                                                    resizeMode={showTransparent ? "contain" : "cover"}
                                                />
                                            </View>
                                        )}
                                    </>
                                );
                            })()}
                        </View>
                    </View>

                    {currentUser?.visibility?.footer !== 'private' && (
                        <LinearGradient colors={theme.colors} style={styles.footer} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                            {currentUser?.visibility?.name !== 'private' && <Text style={[styles.userName, { fontSize: 18 * theme.fontSizeMultiplier(fullName), fontStyle: theme.fontStyle }]}>{fullName}</Text>}
                            <View style={styles.contactRow}>
                                {userEmail && currentUser?.visibility?.email !== 'private' && <Text style={[styles.contactText, { fontStyle: theme.fontStyle }]}>📧 {userEmail}</Text>}
                                {userPhone && currentUser?.visibility?.phoneNumber !== 'private' && <Text style={[styles.contactText, { fontStyle: theme.fontStyle }]}>📱 {userPhone}</Text>}
                            </View>
                            <View style={styles.socialRow}>
                                {['facebook', 'instagram', 'twitter', 'linkedin'].map(key => (
                                    socialLinks[key] && currentUser?.visibility?.socialLinks?.[key] !== 'private' && (
                                        <TouchableOpacity key={key} onPress={() => Linking.openURL(socialLinks[key])} style={styles.socialIcon}>
                                            <FontAwesome5 name={key} size={14} color={theme.colors[0]} />
                                        </TouchableOpacity>
                                    )
                                ))}
                            </View>
                        </LinearGradient>
                    )}
                </View>
            </ViewShot>

            <View style={styles.actionRow}>
                <TouchableOpacity style={[styles.actionBtn, styles.shareBtn]} onPress={handleShare}>
                    <FontAwesome5 name="whatsapp" size={18} color="#fff" />
                    <Text style={styles.actionBtnText}>Share</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, styles.downloadBtn]} onPress={handleSave}>
                    <Download size={16} color="#fff" />
                    <Text style={styles.actionBtnText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, styles.editBtn]}>
                    <Edit size={16} color="#4b5563" />
                    <Text style={[styles.actionBtnText, { color: '#4b5563' }]}>Edit</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { width: SCREEN_WIDTH, backgroundColor: '#f1f3f4', justifyContent: 'center', alignItems: 'center' },
    cardWrapper: { width: SCREEN_WIDTH - 20, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', elevation: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.22, shadowRadius: 18, marginBottom: 8 },
    mediaContainer: { width: '100%', backgroundColor: 'transparent' },
    media: { width: '100%', height: '100%', backgroundColor: 'transparent' },
    logo: { position: 'absolute', width: 35, height: 35, zIndex: 101 },
    avatarOverlay: { position: 'absolute', backgroundColor: '#fff', padding: 2, zIndex: 102, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)' },
    avatarInner: { width: '100%', height: '100%', borderRadius: 2, backgroundColor: '#eee' },
    playButton: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
    playCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
    footer: { paddingVertical: 12, paddingHorizontal: 15, alignItems: 'center' },
    userName: { color: '#fff', fontWeight: 'bold', textAlign: 'center', marginBottom: 4 },
    contactRow: { flexDirection: 'row', gap: 15, opacity: 0.9 },
    contactText: { color: '#fff', fontSize: 12 },
    socialRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 10 },
    socialIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.95)', justifyContent: 'center', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 1.5 },
    actionRow: { flexDirection: 'row', width: SCREEN_WIDTH - 20, gap: 6, justifyContent: 'center', marginBottom: 4 },
    actionBtn: { flex: 1, flexDirection: 'row', height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center', gap: 6, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 4 },
    shareBtn: { backgroundColor: '#22c55e' },
    downloadBtn: { backgroundColor: '#1e40af' },
    editBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb' },
    actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
});

export default React.memo(PostCard);