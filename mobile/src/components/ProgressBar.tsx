import React from 'react';
import { View, Text } from 'react-native';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  label?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentStep, totalSteps, label }) => {
  const percentage = Math.min(100, Math.max(0, (currentStep / totalSteps) * 100));
  return (
    <View className="w-full flex flex-col gap-2">
      {label && (
        <View className="flex-row justify-between items-center">
          <Text className="text-sm font-medium text-navy">{label}</Text>
          <Text className="text-sm font-medium text-navy">
            Étape {currentStep}/{totalSteps}
          </Text>
        </View>
      )}
      <View className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
        <View className="h-full bg-orange rounded-full" style={{ width: `${percentage}%` }} />
      </View>
    </View>
  );
};
