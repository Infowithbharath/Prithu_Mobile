import React, { createContext, useState, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Application from 'expo-application';
import api from '../services/api';
import Toast from 'react-native-toast-message';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [userToken, setUserToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        isLoggedIn();
    }, []);

    const isLoggedIn = async () => {
        try {
            setIsLoading(true);
            const token = await AsyncStorage.getItem('token');
            const userInfo = await AsyncStorage.getItem('user');

            if (token) {
                setUserToken(token);
                if (userInfo) setUser(JSON.parse(userInfo));
            }
        } catch (e) {
            console.log(`isLoggedIn error: ${e}`);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async ({ identifier, password }) => {
        try {
            let deviceId = null;
            let deviceName = null;
            let os = Platform.OS;

            try {
                // Get unique ID (works for physical devices; emulators vary)
                if (Platform.OS === 'android') {
                    deviceId = await Application.getAndroidId();
                } else if (Platform.OS === 'ios') {
                    deviceId = await Application.getIosIdForVendorAsync();
                }

                // Fallback if null (e.g. some emulators)
                if (!deviceId) {
                    deviceId = 'unknown-device-' + Math.random().toString(36).substring(7);
                }

                deviceName = Device.modelName || 'Unknown Device';
            } catch (err) {
                console.log("Device info error", err);
                deviceId = 'fallback-device-' + Date.now();
            }

            // The backend expects "identifier", "password" AND "deviceId" etc.
            const response = await api.post('/auth/user/login', {
                identifier,
                password,
                deviceId,
                deviceType: 'mobile',
                os: os,
                browser: 'Prithu App', // Not a browser but req param
                deviceName: deviceName
            });

            const { accessToken, user: nestedUser, ...otherData } = response.data;
            const token = accessToken;

            // Backend returns user details at root level (flattened), or potentially nested.
            // If nestedUser is undefined, we assume otherData contains the user info.
            const userObj = nestedUser || otherData;

            if (token && userObj) {
                // Save to storage FIRST to avoid race conditions with API interceptors
                await AsyncStorage.setItem('token', token);
                await AsyncStorage.setItem('user', JSON.stringify(userObj));

                // Then update state to trigger re-render
                setUserToken(token);
                setUser(userObj);
                return true;
            } else {
                throw new Error("No token received");
            }
        } catch (error) {
            console.log("Login Error:", error.response?.data || error.message);
            throw error;
        }
    };

    const sendOtp = async (email) => {
        try {
            await api.post('/auth/user/otp-send', { email });
            Toast.show({
                type: 'success',
                text1: 'OTP Sent',
                text2: 'Please check your email.',
            });
            return true;
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'Failed to send OTP',
                text2: error.response?.data?.message || 'Something went wrong',
            });
            return false;
        }
    };

    const verifyOtpForNewUser = async ({ email, otp }) => {
        try {
            const response = await api.post('/auth/new/user/verify-otp', { email, otp });
            // Backend likely returns success: true
            return response.data; // or true
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'OTP Verification Failed',
                text2: error.response?.data?.message || 'Invalid OTP',
            });
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const response = await api.post('/auth/user/register', userData);
            Toast.show({
                type: 'success',
                text1: 'Registration Successful',
                text2: 'Please login to continue.',
            });
            return true;
        } catch (error) {
            console.log("Register Error", error);
            Toast.show({
                type: 'error',
                text1: 'Registration Failed',
                text2: error.response?.data?.message || 'Could not register.',
            });
            return false;
        }
    };

    const verifyOtpForExistingUser = async (otp) => {
        try {
            const response = await api.post('/auth/exist/user/verify-otp', { otp });
            return response.data;
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'OTP Verification Failed',
                text2: error.response?.data?.error || 'Invalid OTP',
            });
            throw error;
        }
    };

    const resetPassword = async (email, newPassword) => {
        try {
            await api.post('/auth/user/reset-password', { email, newPassword });
            Toast.show({
                type: 'success',
                text1: 'Password Reset Successful',
                text2: 'Please login with your new password.',
            });
            return true;
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'Reset Failed',
                text2: error.response?.data?.error || 'Could not reset password',
            });
            throw error;
        }
    };

    const logout = async () => {
        setIsLoading(true);
        setUserToken(null);
        setUser(null);
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        setIsLoading(false);
    };

    const refreshUser = async () => {
        try {
            const { data } = await api.get('/get/profile/detail');
            if (data?.profile) {
                const updatedUser = { ...user, ...data.profile };
                setUser(updatedUser);
                await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
                return updatedUser;
            }
        } catch (error) {
            console.log("Error refreshing user profile:", error);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                login,
                logout,
                register,
                sendOtp,
                verifyOtpForNewUser,
                verifyOtpForExistingUser,
                resetPassword,
                refreshUser,
                isLoading,
                userToken,
                user,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

