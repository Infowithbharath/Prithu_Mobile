import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Search, PlusSquare, Heart, User } from 'lucide-react-native';
import HomeScreen from '../screens/HomeScreen';
import ExploreScreen from '../screens/ExploreScreen';
import CreateScreen from '../screens/CreateScreen';
import NotificationScreen from '../screens/NotificationScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarStyle: {
                    backgroundColor: '#fff',
                    borderTopColor: '#f3f4f6',
                    height: 60,
                    paddingBottom: 5,
                },
                tabBarActiveTintColor: '#16a34a', // Prithu Green
                tabBarInactiveTintColor: '#1f2937',
            }}
        >
            <Tab.Screen
                name="HomeFeed"
                component={HomeScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Home color={color} size={28} strokeWidth={color === '#16a34a' ? 2.5 : 2} />
                }}
            />
            {/* <Tab.Screen
                name="Explore"
                component={ExploreScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Search color={color} size={28} strokeWidth={color === '#16a34a' ? 2.5 : 2} />
                }}
            /> */}
            {/* <Tab.Screen
                name="Create"
                component={CreateScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <PlusSquare color={color} size={28} strokeWidth={2} />
                }}
            /> */}
            <Tab.Screen
                name="Notifications"
                component={NotificationScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Heart color={color} size={28} strokeWidth={color === '#16a34a' ? 2.5 : 2} />
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <User color={color} size={28} strokeWidth={color === '#16a34a' ? 2.5 : 2} />
                }}
            />
        </Tab.Navigator>
    );
}
