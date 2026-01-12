import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Plus } from 'lucide-react-native';
import { getFollowingStories } from '../../services/creatorService';

export default function StoryRail() {
    const [stories, setStories] = useState([]);

    useEffect(() => {
        fetchStories();
    }, []);

    const fetchStories = async () => {
        const data = await getFollowingStories();
        setStories(data);
    };

    return (
        <View style={styles.container}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>

                {/* My Story Card */}
                <TouchableOpacity style={styles.myStoryCard}>
                    <Image source={{ uri: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png' }} style={styles.myStoryImage} />
                    <View style={styles.overlay}>
                        <View style={styles.plusBtn}>
                            <Plus size={16} color="#fff" />
                        </View>
                        <Text style={styles.myStoryText}>Create</Text>
                    </View>
                </TouchableOpacity>

                {/* Friend Stories */}
                {stories.map((user) => (
                    <TouchableOpacity key={user.id} style={styles.storyCard}>
                        <Image source={{ uri: user.avatar }} style={styles.storyImage} />
                        <View style={styles.storyOverlay}>
                            <Text style={styles.storyName} numberOfLines={1}>{user.name}</Text>
                        </View>
                        {/* Ring indicator (optional small dot) */}
                        <View style={styles.activeDot} />
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 12,
        backgroundColor: '#fff',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#111827',
        marginLeft: 20,
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    scroll: {
        paddingHorizontal: 16,
    },
    myStoryCard: {
        width: 70,
        height: 100,
        borderRadius: 12,
        overflow: 'hidden',
        marginRight: 12,
        backgroundColor: '#f3f4f6',
        position: 'relative',
    },
    myStoryImage: {
        width: '100%',
        height: '100%',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    plusBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#16a34a', // Prithu green
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    myStoryText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    storyCard: {
        width: 70,
        height: 100,
        borderRadius: 12,
        overflow: 'hidden',
        marginRight: 12,
        backgroundColor: '#f3f4f6',
        position: 'relative',
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    storyImage: {
        width: '100%',
        height: '100%',
    },
    storyOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 4,
        paddingBottom: 6,
    },
    storyName: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    activeDot: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#16a34a',
        borderWidth: 1,
        borderColor: '#fff',
    }
});
