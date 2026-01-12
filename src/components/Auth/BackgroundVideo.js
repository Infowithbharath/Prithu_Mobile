import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { LinearGradient } from 'expo-linear-gradient';

const videoSource = 'https://cdn.pixabay.com/video/2021/07/28/82408-583908341_large.mp4';

export default function BackgroundVideo() {
    const player = useVideoPlayer(videoSource, player => {
        player.loop = true;
        player.play();
        player.muted = true;
    });

    return (
        <View style={StyleSheet.absoluteFillObject}>
            <VideoView
                style={StyleSheet.absoluteFillObject}
                player={player}
                nativeControls={false}
                contentFit="cover"
            />
            {/* Gradient Overlay matching web: from-green-900/70 via-emerald-800/70 to-lime-900/70 */}
            <LinearGradient
                colors={['rgba(20, 83, 45, 0.7)', 'rgba(6, 78, 59, 0.7)', 'rgba(54, 83, 20, 0.7)']}
                style={StyleSheet.absoluteFillObject}
            />
        </View>
    );
}
