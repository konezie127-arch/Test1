import React from 'react';
import { View, Text } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import { colors } from '../theme/colors';

interface BadgeVerifieProps {
  text?: string;
  className?: string;
}

export const BadgeVerifie: React.FC<BadgeVerifieProps> = ({ text = 'Vérifié', className = '' }) => {
  return (
    <View
      className={`flex-row items-center gap-1 bg-success/10 px-2 py-1 rounded-full ${className}`}>
      <CheckCircle2 size={14} color={colors.success} />
      <Text className="text-success text-xs font-medium">{text}</Text>
    </View>
  );
};
