import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Search, Heart, MessageCircle, Plus, Clock, ChevronDown } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import StoryRail from '../components/Feed/StoryRail';
import PostCard from '../components/Feed/PostCard';
import { getAllFeeds, getCategories, getFeedsByCategory } from '../services/feedService';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function HomeScreen() {
    const { logout } = useContext(AuthContext);

    const [feeds, setFeeds] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState({ id: 'all', name: 'All' });
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);

    const fetchUserData = async () => {
        try {
            const { data } = await api.get('/get/profile/detail');
            if (data?.profile) {
                let profile = data.profile;
                if (typeof profile.socialLinks === 'string') {
                    try { profile.socialLinks = JSON.parse(profile.socialLinks); } catch (e) { }
                }
                setCurrentUser(profile);
            }
        } catch (e) {
            console.log("Failed to load user profile in home", e);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchUserData();
            getCategories().then(setCategories);
        }, [])
    );

    const fetchFeeds = async (pageNum = 1) => {
        if (loading && pageNum === 1) return;
        try {
            setLoading(true);
            let feedsData = [];
            if (selectedCategory.id === 'all') {
                feedsData = await getAllFeeds(pageNum);
            } else if (selectedCategory.id && !selectedCategory.id.toString().startsWith('s')) {
                // Only call API if it's a real DB ID (ObjectIds don't start with 's')
                feedsData = await getFeedsByCategory(selectedCategory.id, pageNum);
            } else {
                // It's a static placeholder without a DB match yet
                feedsData = [];
            }

            if (pageNum === 1) {
                setFeeds(feedsData);
            } else {
                setFeeds(prev => [...prev, ...feedsData]);
            }

            if (!feedsData || feedsData.length < 10) {
                setHasMore(false);
            } else {
                setHasMore(true);
            }
        } catch (error) {
            console.error('Fetch Feeds Error:', error);
            if (error.response?.status === 401) { logout(); return; }
            Toast.show({ type: 'error', text1: 'Error fetching feeds', text2: error.message || 'Something went wrong' });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        setPage(1);
        setHasMore(true);
        fetchFeeds(1);
    }, [selectedCategory]);

    const onRefresh = () => {
        setRefreshing(true);
        setPage(1);
        setHasMore(true);
        fetchFeeds(1);
        fetchUserData();
    };

    const loadMore = () => {
        if (!loading && hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchFeeds(nextPage);
        }
    };

    const [viewableItems, setViewableItems] = useState([]);
    const onViewableItemsChanged = React.useRef(({ viewableItems }) => { setViewableItems(viewableItems); }).current;
    const viewabilityConfig = React.useRef({ itemVisiblePercentThreshold: 50, waitForInteraction: false }).current;
    const [listHeight, setListHeight] = useState(Dimensions.get('window').height - 180);

    const onLayout = React.useCallback((e) => {
        const { height } = e.nativeEvent.layout;
        if (height && Math.abs(height - listHeight) > 1) setListHeight(height);
    }, [listHeight]);

    const renderItem = React.useCallback(({ item }) => {
        const isCurrentlyVisible = !!(viewableItems && viewableItems.some(v => v.key === (item.id || item._id)));
        return (
            <PostCard
                post={item}
                isVisible={isCurrentlyVisible}
                currentUser={currentUser}
                viewHeight={listHeight}
            />
        );
    }, [viewableItems, currentUser, listHeight]);

    const keyExtractor = React.useCallback((item) => item.id || item._id || Math.random().toString(), []);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>


            {/* BRANDING HEADER */}
            <View style={styles.headerBar}>
                <View style={styles.brandingContainer}>
                    <Image source={require('../../assets/prithulogo.png')} style={styles.logoImage} />
                    <Text style={styles.logoText}>Prithu</Text>
                </View>
                <View style={styles.headerIcons}>
                    <TouchableOpacity style={styles.iconButton}><Heart size={22} color="#1f2937" /></TouchableOpacity>
                    {/* <TouchableOpacity style={styles.iconButton}><MessageCircle size={22} color="#1f2937" /></TouchableOpacity> */}
                </View>
            </View>

            {/* RESTORED CATEGORY GRID (Wrapped Style with Static Categories) */}
            <View style={styles.categoryGrid}>
                <TouchableOpacity
                    style={[styles.chip, selectedCategory.id === 'all' && styles.activeChip]}
                    onPress={() => setSelectedCategory({ id: 'all', name: 'All' })}
                >
                    <Text style={[styles.chipText, selectedCategory.id === 'all' && styles.activeChipText]}>All</Text>
                </TouchableOpacity>

                {[
                    { categoryName: 'பொங்கல்' },
                    { categoryName: 'மாட்டுப் பொங்கல்' },
                    { categoryName: 'இன்றைய சிறப்பு' },
                    { categoryName: 'காலை வணக்கம்' },
                    { categoryName: 'இயேசு' },
                    { categoryName: 'Birthday' },
                    { categoryName: 'உத்வேகம்' },
                    { categoryName: 'நல்ல சிந்தனை' },
                    { categoryName: 'கிராமத்து பொங்கல்' },
                    { categoryName: 'Motivational' },
                    { categoryName: 'Quotes' },
                    { categoryName: 'New' },
                    { categoryName: 'Greetings' },
                    { categoryName: 'Business' }
                ].map((staticCat, index) => {
                    // Try to find matching real category from DB
                    const dbCat = categories.find(c =>
                        c.categoryName === staticCat.categoryName ||
                        c.categoriesName === staticCat.categoryName
                    );

                    const catId = dbCat?.categoryId || dbCat?._id || `s${index}`;
                    const isSelected = selectedCategory.name === staticCat.categoryName;

                    return (
                        <TouchableOpacity
                            key={`static-${index}`}
                            style={[styles.chip, isSelected && styles.activeChip]}
                            onPress={() => setSelectedCategory({
                                id: catId,
                                name: staticCat.categoryName
                            })}
                        >
                            <Text style={[styles.chipText, isSelected && styles.activeChipText]}>
                                {staticCat.categoryName}
                            </Text>
                        </TouchableOpacity>
                    );
                })}

                {/* Plus any extra dynamic ones from DB that aren't in our static list */}
                {categories.filter(c => {
                    const name = c.categoryName || c.categoriesName;
                    return ![
                        'பொங்கல்', 'மாட்டுப் பொங்கல்', 'இன்றைய சிறப்பு', 'காலை வணக்கம்',
                        'இயேசு', 'Birthday', 'உத்வேகம்', 'நல்ல சிந்தனை', 'கிராமத்து பொங்கல்',
                        'Motivational', 'Quotes', 'New', 'Greetings', 'Business'
                    ].includes(name);
                }).map((cat, index) => (
                    <TouchableOpacity
                        key={cat.categoryId || cat._id || `dynamic-${index}`}
                        style={[styles.chip, selectedCategory.id === (cat.categoryId || cat._id) && styles.activeChip]}
                        onPress={() => setSelectedCategory({
                            id: cat.categoryId || cat._id,
                            name: cat.categoryName || cat.categoriesName
                        })}
                    >
                        <Text style={[styles.chipText, selectedCategory.id === (cat.categoryId || cat._id) && styles.activeChipText]}>
                            {cat.categoryName || cat.categoriesName}
                        </Text>
                    </TouchableOpacity>
                ))}

                <TouchableOpacity style={styles.chip}>
                    <Text style={styles.chipText}>More </Text>
                    <ChevronDown size={14} color="#666" />
                </TouchableOpacity>
            </View>

            <View style={styles.feedContainer}>
                <FlatList
                    data={feeds}
                    extraData={[viewableItems, currentUser, selectedCategory]}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    showsVerticalScrollIndicator={false}
                    pagingEnabled={true}
                    snapToInterval={listHeight}
                    snapToAlignment="start"
                    decelerationRate="fast"
                    disableIntervalMomentum={true} // Stops at the next item even on fast swipes
                    onLayout={onLayout}
                    contentContainerStyle={styles.feedContent}
                    style={styles.feedList}
                    onRefresh={onRefresh}
                    refreshing={refreshing}
                    initialNumToRender={2}
                    maxToRenderPerBatch={2}
                    windowSize={3}
                    removeClippedSubviews={false}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    onViewableItemsChanged={onViewableItemsChanged}
                    viewabilityConfig={viewabilityConfig}
                    ListFooterComponent={() => loading && page > 1 ? <View style={{ padding: 20 }}><Text style={{ textAlign: 'center', color: '#666' }}>Loading...</Text></View> : null}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    headerBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 10,
        backgroundColor: '#fff',
    },
    brandingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    logoImage: {
        width: 32,
        height: 32,
        resizeMode: 'contain',
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2563EB',
    },
    headerIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconButton: {
        marginLeft: 15,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 10,
        paddingVertical: 8,
        gap: 4,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#d1d5db',
        backgroundColor: '#fff',
    },
    activeChip: {
        backgroundColor: '#4c1d95',
        borderColor: '#4c1d95',
    },
    chipText: {
        fontSize: 11,
        color: '#374151',
        fontWeight: '500',
    },
    activeChipText: {
        color: '#fff',
    },
    feedContainer: {
        flex: 1,
        backgroundColor: '#f1f3f4',
    },
    feedList: {
        flex: 1,
    },
    feedContent: {
        // snaps to listHeight
    },
});
