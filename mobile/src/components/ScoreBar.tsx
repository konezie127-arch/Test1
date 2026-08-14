import React from 'react';
import { View, Text } from 'react-native';

interface ScoreBarProps {
  score: number;
  label?: string;
}

export const ScoreBar: React.FC<ScoreBarProps> = ({ score, label = 'Score de compatibilité' }) => {
  let colorClass = 'bg-orange';
  if (score >= 80) colorClass = 'bg-success';
  else if (score < 50) colorClass = 'bg-danger';

  return (
    <View className="flex flex-col gap-1.5 w-full">
      <View className="flex-row justify-between items-center">
        <Text className="text-xs font-medium text-textMuted">{label}</Text>
        <Text className="text-xs text-navy font-bold">{score}%</Text>
      </View>
      <View className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
        <View className={`h-full ${colorClass} rounded-full`} style={{ width: `${score}%` }} />
      </View>
    </View>
  );
};
