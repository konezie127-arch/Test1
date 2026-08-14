import React from 'react';
import { View, Text } from 'react-native';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  lightText?: boolean;
}

const sizeMap = {
  sm: { box: 'w-10 h-10 rounded-lg', text: 'text-lg', dot: 'w-1.5 h-1.5 right-1.5 bottom-1.5' },
  md: { box: 'w-16 h-16 rounded-2xl', text: 'text-2xl', dot: 'w-2.5 h-2.5 right-2.5 bottom-2.5' },
  lg: { box: 'w-24 h-24 rounded-3xl', text: 'text-4xl', dot: 'w-4 h-4 right-4 bottom-4' },
  xl: { box: 'w-32 h-32 rounded-[32px]', text: 'text-5xl', dot: 'w-5 h-5 right-5 bottom-5' },
};

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true, lightText = false }) => {
  const currentSize = sizeMap[size];
  return (
    <View className={`items-center justify-center ${size === 'xl' ? 'flex-col gap-6' : 'flex-row gap-3'}`}>
      <View className={`${currentSize.box} bg-navy items-center justify-center relative`}>
        <Text className={`${currentSize.text} font-bold text-white tracking-tighter`}>SP</Text>
        <View className={`absolute ${currentSize.dot} bg-orange rounded-full`} />
      </View>

      {showText && (
        <View className="flex-row items-center">
          <Text
            className={`font-bold tracking-tight ${lightText ? 'text-white' : 'text-navy'} ${
              size === 'xl' ? 'text-4xl' : size === 'lg' ? 'text-3xl' : 'text-2xl'
            }`}>
            SYM
          </Text>
          <Text className={`font-bold tracking-tight text-orange ${size === 'xl' ? 'text-4xl' : size === 'lg' ? 'text-3xl' : 'text-2xl'}`}>
            P
          </Text>
          <Text
            className={`font-bold tracking-tight ${lightText ? 'text-white' : 'text-navy'} ${
              size === 'xl' ? 'text-4xl' : size === 'lg' ? 'text-3xl' : 'text-2xl'
            }`}>
            ACT
          </Text>
        </View>
      )}
    </View>
  );
};
