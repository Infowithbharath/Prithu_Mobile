import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
import { Upload, Image as ImageIcon, Video as VideoIcon, X } from 'lucide-react-native';
import api from '../services/api';

export default function AdminPostScreen({ navigation }) {
    const [mediaType, setMediaType] = useState(null); // 'image' or 'video'
    const [mediaUri, setMediaUri] = useState(null);
    const [caption, setCaption] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('For You');
    const [uploading, setUploading] = useState(false);

    const categories = [
        'For You', 'Following', 'Suvichar', 'Devotion',
        'Good Morning', 'Motivation', 'Love', 'Business',
        'Quotes', 'News', 'Technology', 'Lifestyle'
    ];

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please allow access to your photos');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled) {
            setMediaType('image');
            setMediaUri(result.assets[0].uri);
        }
    };

    const pickVideo = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please allow access to your videos');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Videos,
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled) {
            setMediaType('video');
            setMediaUri(result.assets[0].uri);
        }
    };

    const removeMedia = () => {
        setMediaType(null);
        setMediaUri(null);
    };

    const uploadPost = async () => {
        if (!mediaUri) {
            Alert.alert('Error', 'Please select an image or video');
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();

            // Add media file
            const filename = mediaUri.split('/').pop();
            const fileType = mediaType === 'image' ? 'image/jpeg' : 'video/mp4';

            formData.append('file', {
                uri: mediaUri,
                type: fileType,
                name: filename,
            });

            formData.append('type', mediaType);
            formData.append('caption', caption);
            formData.append('category', selectedCategory);

            const response = await api.post('/posts/create', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                Alert.alert('Success', 'Post uploaded successfully!', [
                    {
                        text: 'OK', onPress: () => {
                            // Reset form
                            setMediaType(null);
                            setMediaUri(null);
                            setCaption('');
                            setSelectedCategory('For You');
                        }
                    }
                ]);
            }
        } catch (error) {
            console.error('Upload error:', error);
            Alert.alert('Error', error.response?.data?.message || 'Failed to upload post');
        } finally {
            setUploading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Create Post</Text>
                <View style={{ width: 60 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Media Upload Section */}
                <View style={styles.uploadSection}>
                    <Text style={styles.sectionTitle}>Upload Media</Text>

                    {!mediaUri ? (
                        <View style={styles.uploadButtons}>
                            <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                                <ImageIcon size={40} color="#2563EB" />
                                <Text style={styles.uploadButtonText}>Select Image</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.uploadButton} onPress={pickVideo}>
                                <VideoIcon size={40} color="#2563EB" />
                                <Text style={styles.uploadButtonText}>Select Video</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.mediaPreview}>
                            {mediaType === 'image' ? (
                                <Image source={{ uri: mediaUri }} style={styles.previewImage} />
                            ) : (
                                <Video
                                    source={{ uri: mediaUri }}
                                    style={styles.previewVideo}
                                    useNativeControls
                                    resizeMode="contain"
                                />
                            )}
                            <TouchableOpacity style={styles.removeButton} onPress={removeMedia}>
                                <X size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Caption Input */}
                <View style={styles.captionSection}>
                    <Text style={styles.sectionTitle}>Caption (Optional)</Text>
                    <TextInput
                        style={styles.captionInput}
                        placeholder="Write a caption..."
                        placeholderTextColor="#9ca3af"
                        multiline
                        numberOfLines={4}
                        value={caption}
                        onChangeText={setCaption}
                    />
                </View>

                {/* Category Selection */}
                <View style={styles.categorySection}>
                    <Text style={styles.sectionTitle}>Select Category</Text>
                    <View style={styles.categoriesGrid}>
                        {categories.map((category) => (
                            <TouchableOpacity
                                key={category}
                                style={[
                                    styles.categoryChip,
                                    selectedCategory === category && styles.categoryChipActive
                                ]}
                                onPress={() => setSelectedCategory(category)}
                            >
                                <Text style={[
                                    styles.categoryChipText,
                                    selectedCategory === category && styles.categoryChipTextActive
                                ]}>
                                    {category}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Upload Button */}
                <TouchableOpacity
                    style={[styles.uploadPostButton, (!mediaUri || uploading) && styles.uploadPostButtonDisabled]}
                    onPress={uploadPost}
                    disabled={!mediaUri || uploading}
                >
                    {uploading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Upload size={20} color="#fff" />
                            <Text style={styles.uploadPostButtonText}>Publish Post</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    cancelText: {
        fontSize: 16,
        color: '#6b7280',
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1f2937',
    },
    content: {
        flex: 1,
        padding: 16,
    },
    uploadSection: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1f2937',
        marginBottom: 12,
    },
    uploadButtons: {
        flexDirection: 'row',
        gap: 16,
    },
    uploadButton: {
        flex: 1,
        height: 150,
        borderWidth: 2,
        borderColor: '#2563EB',
        borderStyle: 'dashed',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#eff6ff',
    },
    uploadButtonText: {
        marginTop: 8,
        fontSize: 14,
        fontWeight: '600',
        color: '#2563EB',
    },
    mediaPreview: {
        width: '100%',
        height: 300,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: '#f3f4f6',
        position: 'relative',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    previewVideo: {
        width: '100%',
        height: '100%',
    },
    removeButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    captionSection: {
        marginBottom: 24,
    },
    captionInput: {
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        padding: 12,
        fontSize: 15,
        color: '#1f2937',
        minHeight: 100,
        textAlignVertical: 'top',
    },
    categorySection: {
        marginBottom: 24,
    },
    categoriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f3f4f6',
        borderWidth: 1,
        borderColor: '#d1d5db',
    },
    categoryChipActive: {
        backgroundColor: '#2563EB',
        borderColor: '#2563EB',
    },
    categoryChipText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#6b7280',
    },
    categoryChipTextActive: {
        color: '#fff',
    },
    uploadPostButton: {
        backgroundColor: '#2563EB',
        paddingVertical: 16,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginBottom: 32,
    },
    uploadPostButtonDisabled: {
        backgroundColor: '#9ca3af',
    },
    uploadPostButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});
