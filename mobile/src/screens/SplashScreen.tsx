import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing } from 'react-native';
import { Logo } from '../components/Logo';
import { useNav } from '../context/NavContext';

export const SplashScreen: React.FC = () => {
  const { navigate } = useNav();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 100,
      duration: 3000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();
    const timer = setTimeout(() => navigate('Welcome'), 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <View className="flex-1 items-center justify-center bg-navy px-6">
      <View className="flex-1 items-center justify-center gap-6">
        <Logo size="xl" lightText />
        <Text className="text-white/90 italic text-center text-lg mt-4 font-light">
          L'emploi en toute confiance au Burkina
        </Text>
      </View>

      <View className="w-full h-1.5 bg-white/20 rounded-full mb-12 overflow-hidden">
        <Animated.View
          className="h-full bg-orange rounded-full"
          style={{ width: progress.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }}
        />
      </View>
    </View>
  );
};
