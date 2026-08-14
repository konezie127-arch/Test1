import React from 'react';
import { View, Text } from 'react-native';
import { MapPin, Clock, Star, Users } from 'lucide-react-native';
import { Card } from './Card';
import { colors } from '../theme/colors';

interface FormationCardProps {
  formation: any;
  onClick: () => void;
}

const COVER_COLORS = ['bg-blue-500', 'bg-orange', 'bg-success', 'bg-purple-500', 'bg-pink-500'];

export const FormationCard: React.FC<FormationCardProps> = ({ formation, onClick }) => {
  if (!formation) return null;
  const colorIndex = formation.titre.length % COVER_COLORS.length;
  const coverColor = COVER_COLORS[colorIndex];

  return (
    <Card onClick={onClick} className="flex flex-col gap-0 p-0 overflow-hidden">
      <View className={`h-24 ${coverColor} relative justify-end`}>
        <View className="absolute bottom-2 left-3 bg-white/20 px-2 py-1 rounded-md">
          <Text className="text-white text-xs font-medium">{formation.domaine}</Text>
        </View>
      </View>

      <View className="p-4 flex flex-col gap-3">
        <View>
          <Text className="font-bold text-navy text-sm leading-snug mb-1" numberOfLines={2}>
            {formation.titre}
          </Text>
          <Text className="text-xs text-textMuted">
            {formation.formateur?.prenom} {formation.formateur?.nom}
          </Text>
        </View>

        <View className="flex-row flex-wrap gap-2 mt-1">
          <View className="flex-row items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
            <Clock size={12} color={colors.textMuted} />
            <Text className="text-xs text-textMuted">{formation.duree}</Text>
          </View>
          <View className="flex-row items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
            <MapPin size={12} color={colors.textMuted} />
            <Text className="text-xs text-textMuted max-w-[100px]" numberOfLines={1}>
              {formation.lieu}
            </Text>
          </View>
        </View>

        <View className="flex-row justify-between items-center mt-2 pt-3 border-t border-gray-100">
          <View className="flex-row items-center gap-2">
            <View className="flex-row items-center gap-1">
              <Star size={14} color={colors.orange} fill={colors.orange} />
              <Text className="text-orange font-bold text-xs">{formation.noteMoyenne}</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Users size={14} color={colors.textMuted} />
              <Text className="text-textMuted text-xs">
                {formation.nombreInscrits}/{formation.nombreMaxApprenants}
              </Text>
            </View>
          </View>
          <Text className="font-bold text-navy text-sm">{formation.prix}</Text>
        </View>
      </View>
    </Card>
  );
};
