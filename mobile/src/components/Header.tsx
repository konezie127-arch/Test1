import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useNav } from '../context/NavContext';
import { colors } from '../theme/colors';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightElement?: React.ReactNode;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, showBack = true, rightElement, className = '' }) => {
  const { goBack } = useNav();
  return (
    <View className={`bg-white px-4 py-4 flex-row items-center justify-between border-b border-gray-100 ${className}`}>
      <View className="w-10">
        {showBack && (
          <Pressable onPress={goBack} className="w-10 h-10 items-center justify-center rounded-full">
            <ChevronLeft size={24} color={colors.navy} />
          </Pressable>
        )}
      </View>

      <Text className="text-lg font-semibold text-navy flex-1 text-center" numberOfLines={1}>
        {title}
      </Text>

      <View className="w-10 items-end">{rightElement}</View>
    </View>
  );
};
