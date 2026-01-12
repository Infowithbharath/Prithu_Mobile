
import api from './api';

const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

export const getAllFeeds = async (page = 1) => {
    try {
        const response = await api.get(`/get/all/feeds/user?page=${page}&limit=10`);
        const { feeds } = response.data;

        if (!feeds || !Array.isArray(feeds)) return [];

        return feeds.map(feed => ({
            _id: feed._id || feed.feedId || "",
            feedId: feed.feedId || feed._id || "",
            userId: feed.createdByAccount || "",
            type: feed.type || "image",
            contentUrl: feed.contentUrl || "",
            caption: feed.caption || feed.dec || "",
            description: feed.dec || "",
            category: feed.category || "",
            language: feed.language || "",
            thumbnail: feed.contentUrl || "",

            userName: feed.userName || "Unknown",
            name: feed.name || "",
            lastName: feed.lastName || "",
            socialLinks: feed.socialLinks || {},
            profileAvatar: (feed.profileAvatar && feed.profileAvatar.trim() !== "")
                ? feed.profileAvatar
                : defaultAvatar,
            avatarToUse: feed.avatarToUse || feed.profileAvatar || defaultAvatar,

            timeAgo: feed.timeAgo || "",
            likesCount: feed.likesCount || 0,
            commentsCount: feed.commentsCount || 0,
            viewsCount: feed.viewsCount || 0,
            shareCount: feed.shareCount || 0,
            downloadsCount: feed.downloadsCount || 0,
            dislikesCount: feed.dislikesCount || 0,

            isLiked: feed.isLiked || false,
            isSaved: feed.isSaved || false,
            isFollowing: feed.isFollowing || false,
            isDisliked: feed.isDisliked || false,

            themeColor: feed.themeColor || {
                primary: "#262e39",
                secondary: "#6e7782",
                accent: "#a7373a",
                gradient: "linear-gradient(135deg, #262e39, #6e7782, #a7373a)",
                text: "#FFFFFF",
            },
        }));
    } catch (error) {
        console.error("Error fetching feeds:", error);
        throw error;
    }
};

export const getFeedsByCategory = async (categoryId, page = 1) => {
    try {
        const response = await api.get(`/user/get/feed/with/cat/${categoryId}?page=${page}&limit=10`);
        const { feeds } = response.data;

        if (!feeds || !Array.isArray(feeds)) return [];

        return feeds.map(feed => ({
            _id: feed._id || feed.feedId || "",
            feedId: feed.feedId || feed._id || "",
            userId: feed.createdByAccount || "",
            type: feed.type || "image",
            contentUrl: feed.contentUrl || "",
            caption: feed.caption || feed.dec || "",
            description: feed.dec || "",
            category: feed.category || "",
            language: feed.language || "",
            thumbnail: feed.contentUrl || "",

            userName: feed.userName || "Unknown",
            name: feed.name || "",
            lastName: feed.lastName || "",
            socialLinks: feed.socialLinks || {},
            profileAvatar: (feed.profileAvatar && feed.profileAvatar.trim() !== "")
                ? feed.profileAvatar
                : defaultAvatar,
            avatarToUse: feed.avatarToUse || feed.profileAvatar || defaultAvatar,

            timeAgo: feed.timeAgo || "",
            likesCount: feed.likesCount || 0,
            commentsCount: feed.commentsCount || 0,
            viewsCount: feed.viewsCount || 0,
            shareCount: feed.shareCount || 0,
            downloadsCount: feed.downloadsCount || 0,
            dislikesCount: feed.dislikesCount || 0,

            isLiked: feed.isLiked || false,
            isSaved: feed.isSaved || false,
            isFollowing: feed.isFollowing || false,
            isDisliked: feed.isDisliked || false,

            themeColor: feed.themeColor || {
                primary: "#262e39",
                secondary: "#6e7782",
                accent: "#a7373a",
                gradient: "linear-gradient(135deg, #262e39, #6e7782, #a7373a)",
                text: "#FFFFFF",
            },
        }));
    } catch (error) {
        console.error("Error fetching category feeds:", error);
        throw error;
    }
};

export const getCategories = async () => {
    try {
        const response = await api.get('/user/get/all/category');
        return response.data.categories || [];
    } catch (error) {
        console.error("Error fetching categories:", error);
        return [];
    }
};
