import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const defaultAvatar = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png";

/**
 * Fetch list of users the current user follows to display in story rail.
 */
export const getFollowingStories = async () => {
    try {
        const userJson = await AsyncStorage.getItem('user');
        const user = JSON.parse(userJson);
        const userId = user?.id || user?._id;

        if (!userId) return [];

        const response = await api.get(`/following/${userId}`);

        if (response.data && response.data.success && Array.isArray(response.data.following)) {
            return response.data.following.map(f => ({
                id: f.userId,
                name: f.userName || "Unknown",
                avatar: (f.profileAvatar && f.profileAvatar !== "")
                    ? f.profileAvatar
                    : defaultAvatar,
                isStory: true
            }));
        }
        return [];
    } catch (error) {
        console.error("Error fetching following stories:", error);
        return [];
    }
};

/**
 * Follow a creator
 */
export const followUser = async (creatorId) => {
    try {
        const response = await api.post('/user/follow/creator', { creatorId });
        return response.data;
    } catch (error) {
        console.error("Error following user:", error);
        throw error;
    }
};

/**
 * Fetch detailed list of creators (using trending endpoint for stories)
 */
export const getTrendingCreators = async () => {
    try {
        const response = await api.get('/admin/get/trending/creator');

        if (response.data && response.data.success && Array.isArray(response.data.creators)) {
            return response.data.creators.map(creator => ({
                id: creator.userId || creator._id,
                name: creator.userName || "Unknown",
                avatar: (creator.profileAvatar && creator.profileAvatar !== "")
                    ? creator.profileAvatar
                    : defaultAvatar,
                isStory: true // assume all trending creators have interesting content/stories
            }));
        }
        return [];
    } catch (error) {
        console.error("Error fetching trending creators:", error);
        return [];
    }
};
