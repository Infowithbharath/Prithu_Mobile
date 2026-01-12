import React, { useState, useContext, useRef } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, Image, TextInput,
    ScrollView, Alert, ActivityIndicator, Platform, PanResponder, Animated
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
import { Upload, X, Image as ImageIcon, Film, Send } from 'lucide-react-native';
import api from '../services/api';
import Toast from 'react-native-toast-message';
import { AuthContext } from '../context/AuthContext';

export default function CreateScreen({ navigation }) {
    const { user } = useContext(AuthContext);
    const [media, setMedia] = useState(null); // { uri, type }
    const [caption, setCaption] = useState('');
    const [categories, setCategories] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [loadingCats, setLoadingCats] = useState(true);

    // Draggable Sticker State
    const pan = useRef(new Animated.ValueXY()).current;
    const [stickerPos, setStickerPos] = useState({ x: 50, y: 50 }); // Percentage 0-100
    const containerLayout = useRef({ width: 0, height: 0 });

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                pan.setOffset({
                    x: pan.x._value,
                    y: pan.y._value
                });
            },
            onPanResponderMove: Animated.event(
                [null, { dx: pan.x, dy: pan.y }],
                { useNativeDriver: false }
            ),
            onPanResponderRelease: () => {
                pan.flattenOffset();
                // Calculate percentage position
                if (containerLayout.current.width > 0 && containerLayout.current.height > 0) {
                    const x = (pan.x._value + (containerLayout.current.width / 2)) / containerLayout.current.width * 100;
                    const y = (pan.y._value + (containerLayout.current.height / 2)) / containerLayout.current.height * 100;
                    setStickerPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
                }
            }
        })
    ).current;

    React.useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/user/get/all/category');
            if (response.data && Array.isArray(response.data.categories)) {
                setCategories(response.data.categories);
                if (response.data.categories.length > 0) {
                    const firstCat = response.data.categories[0];
                    setSelectedCategoryId(firstCat.categoryId || firstCat._id);
                }
            } else if (response.data && Array.isArray(response.data)) {
                setCategories(response.data);
                if (response.data.length > 0) {
                    const firstCat = response.data[0];
                    setSelectedCategoryId(firstCat.categoryId || firstCat._id);
                }
            }
        } catch (error) {
            console.error("Failed to fetch categories", error);
            Toast.show({ type: 'error', text1: 'Error', text2: 'Could not load categories.' });
        } finally {
            setLoadingCats(false);
        }
    };

    const pickMedia = async (type) => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: type === 'video' ? ImagePicker.MediaTypeOptions.Videos : ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true, // Editor might conflict with our custom overlay if we want full frame
            aspect: [4, 5],
            quality: 1,
        });

        if (!result.canceled) {
            setMedia(result.assets[0]);
            // Reset sticker to center
            pan.setValue({ x: 0, y: 0 });
        }
    };

    const handleUpload = async () => {
        if (!media) {
            Toast.show({ type: 'error', text1: 'Media Required', text2: 'Please select an image or video.' });
            return;
        }
        if (!selectedCategoryId) {
            Toast.show({ type: 'error', text1: 'Category Required', text2: 'Please select a category.' });
            return;
        }

        setUploading(true);
        const formData = new FormData();

        const uriParts = media.uri.split('.');
        const fileType = uriParts[uriParts.length - 1];
        const mediaType = media.type === 'video' ? 'video' : 'image';

        formData.append('file', {
            uri: Platform.OS === 'ios' ? media.uri.replace('file://', '') : media.uri,
            name: `upload.${fileType}`,
            type: mediaType === 'video' ? `video/${fileType}` : `image/${fileType}`,
        });

        formData.append('dec', caption);
        formData.append('categoryId', selectedCategoryId);
        formData.append('type', mediaType);
        formData.append('language', 'en');
        // Send Sticker Coordinates
        formData.append('stickerX', stickerPos.x.toFixed(2));
        formData.append('stickerY', stickerPos.y.toFixed(2));

        try {
            const response = await api.post('/creator/feed/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (response.status === 200 || response.status === 201) {
                Toast.show({ type: 'success', text1: 'Success', text2: 'Post uploaded successfully!' });
                setMedia(null);
                setCaption('');
                navigation.navigate('HomeFeed');
            }
        } catch (error) {
            console.error('Upload Error:', error);
            Toast.show({
                type: 'error',
                text1: 'Upload Failed',
                text2: error.response?.data?.message || 'Something went wrong'
            });
        } finally {
            setUploading(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Create New Post</Text>
            </View>

            {/* Media Picker Area */}
            <View
                style={styles.mediaContainer}
                onLayout={(e) => {
                    containerLayout.current = {
                        width: e.nativeEvent.layout.width,
                        height: e.nativeEvent.layout.height
                    };
                }}
            >
                {media ? (
                    <View style={styles.mediaPreview}>
                        {media.type === 'video' ? (
                            <View style={styles.videoPlaceholder}>
                                <Film size={48} color="#fff" />
                                <Text style={{ color: '#fff', marginTop: 10 }}>Video Selected</Text>
                            </View>
                        ) : (
                            <Image source={{ uri: media.uri }} style={styles.mediaImage} resizeMode="cover" />
                        )}

                        {/* Draggable Sticker Overlay */}
                        {media.type !== 'video' && (
                            <Animated.View
                                style={{
                                    transform: [{ translateX: pan.x }, { translateY: pan.y }],
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    // wrapper styles (just avatar now)
                                    // backgroundColor: 'rgba(255,255,255,0.9)', // removed bg
                                    // paddingVertical: 5, // removed
                                    // paddingHorizontal: 10, // removed
                                    // borderRadius: 20, // removed
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.2,
                                    shadowRadius: 3,
                                    elevation: 5,
                                    marginTop: -22, // roughly half avatar size (44)
                                    marginLeft: -22, // roughly half avatar size
                                    zIndex: 10
                                }}
                                {...panResponder.panHandlers}
                            >
                                <Image
                                    source={{ uri: user?.profileImage || 'https://ui-avatars.com/api/?name=User' }}
                                    style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#fff' }}
                                />
                            </Animated.View>
                        )}

                        <TouchableOpacity style={styles.removeMedia} onPress={() => setMedia(null)}>
                            <X size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.pickerButtons}>
                        <TouchableOpacity style={styles.pickBtn} onPress={() => pickMedia('image')}>
                            <ImageIcon size={32} color="#4b5563" />
                            <Text style={styles.pickText}>Photo</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.pickBtn, { borderLeftWidth: 1, borderColor: '#e5e7eb' }]} onPress={() => pickMedia('video')}>
                            <Film size={32} color="#4b5563" />
                            <Text style={styles.pickText}>Video</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* Hint */}
            {media && media.type !== 'video' && (
                <Text style={{ textAlign: 'center', color: '#6b7280', fontSize: 12, marginTop: -10, marginBottom: 20 }}>
                    Drag the profile tag to position it!
                </Text>
            )}

            {/* Caption Input */}
            <View style={styles.inputGroup}>
                <Text style={styles.label}>Caption</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="Write something..."
                    multiline
                    numberOfLines={4}
                    value={caption}
                    onChangeText={setCaption}
                    textAlignVertical="top"
                />
            </View>

            {/* Category Selector */}
            <View style={styles.inputGroup}>
                <Text style={styles.label}>Category</Text>
                {loadingCats ? (
                    <ActivityIndicator size="small" color="#000" style={{ alignSelf: 'flex-start' }} />
                ) : (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                        {categories.map((cat, index) => {
                            const catId = cat.categoryId || cat._id;
                            const isSelected = selectedCategoryId === catId;
                            return (
                                <TouchableOpacity
                                    key={catId || index}
                                    style={[
                                        styles.chip,
                                        isSelected && styles.chipSelected
                                    ]}
                                    onPress={() => setSelectedCategoryId(catId)}
                                >
                                    <Text style={[
                                        styles.chipText,
                                        isSelected && styles.chipTextSelected
                                    ]}>{cat.categoryName || cat.name}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                )}
            </View>

            {/* Upload Button */}
            <TouchableOpacity
                style={[styles.uploadButton, uploading && styles.disabledButton]}
                onPress={handleUpload}
                disabled={uploading}
            >
                {uploading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <>
                        <Upload size={20} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={styles.uploadText}>Post Now</Text>
                    </>
                )}
            </TouchableOpacity>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
    },
    mediaContainer: {
        height: 400, // Taller for better portrait view
        backgroundColor: '#f9fafb',
        margin: 20,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderStyle: 'dashed',
        overflow: 'hidden',
        justifyContent: 'center',
    },
    pickerButtons: {
        flexDirection: 'row',
        width: '100%',
        height: '100%',
    },
    pickBtn: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pickText: {
        marginTop: 8,
        color: '#4b5563',
        fontWeight: '600',
    },
    mediaPreview: {
        width: '100%',
        height: '100%',
        position: 'relative',
    },
    mediaImage: {
        width: '100%',
        height: '100%',
        backgroundColor: '#000',
    },
    videoPlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    removeMedia: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: 8,
        borderRadius: 20,
        zIndex: 20,
    },
    inputGroup: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    textInput: {
        backgroundColor: '#f9fafb',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        minHeight: 100,
    },
    chipScroll: {
        flexDirection: 'row',
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#f3f4f6',
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    chipSelected: {
        backgroundColor: '#ecfdf5',
        borderColor: '#10b981',
    },
    chipText: {
        color: '#4b5563',
        fontWeight: '500',
    },
    chipTextSelected: {
        color: '#059669',
        fontWeight: '700',
    },
    uploadButton: {
        marginHorizontal: 20,
        backgroundColor: '#000',
        paddingVertical: 16,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 6,
    },
    disabledButton: {
        opacity: 0.7,
    },
    uploadText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
