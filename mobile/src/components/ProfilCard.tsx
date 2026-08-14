import React from 'react';
import { View, Text, Image } from 'react-native';
import { MapPin, Briefcase, Star } from 'lucide-react-native';
import { BadgeVerifie } from './BadgeVerifie';
import { Card } from './Card';
import { colors } from '../theme/colors';

interface ProfilCardProps {
  profil: any;
  onClick?: () => void;
  matchScore?: number;
}

export const ProfilCard: React.FC<ProfilCardProps> = ({ profil, onClick, matchScore }) => {
  if (!profil) return null;
  return (
    <Card onClick={onClick} className="flex flex-col gap-3">
      <View className="flex-row justify-between items-start">
        <View className="flex-row gap-3">
          <View className="w-12 h-12 rounded-full bg-gray-100 overflow-hidden border border-gray-200">
            {profil.user?.photo ? (
              <Image source={{ uri: profil.user.photo }} className="w-full h-full" />
            ) : (
              <View className="w-full h-full bg-navy items-center justify-center">
                <Text className="text-white font-bold text-lg">{profil.user?.prenom?.charAt(0) || 'C'}</Text>
              </View>
            )}
          </View>
          <View>
            <Text className="font-bold text-navy text-sm">
              {profil.user?.prenom} {profil.user?.nom?.charAt(0)}.
            </Text>
            <Text className="text-xs text-orange font-medium">{profil.metier}</Text>
          </View>
        </View>
        {matchScore ? (
          <View className="bg-orange/10 px-2 py-1 rounded-lg flex-row items-center gap-1">
            <Star size={12} color={colors.orange} fill={colors.orange} />
            <Text className="text-orange text-xs font-bold">{matchScore}%</Text>
          </View>
        ) : null}
      </View>

      <View className="flex-row flex-wrap gap-2 mt-1">
        <View className="flex-row items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
          <MapPin size={12} color={colors.textMuted} />
          <Text className="text-xs text-textMuted">{profil.zoneDeplacement || profil.user?.ville}</Text>
        </View>
        <View className="flex-row items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
          <Briefcase size={12} color={colors.textMuted} />
          <Text className="text-xs text-textMuted">{profil.anneesExperience} d'exp.</Text>
        </View>
      </View>

      {profil.competences && profil.competences.length > 0 && (
        <View className="flex-row flex-wrap gap-1 mt-1">
          {profil.competences.slice(0, 3).map((comp: string) => (
            <Text key={comp} className="text-[10px] bg-blue-50 text-navy px-2 py-0.5 rounded-full overflow-hidden">
              {comp}
            </Text>
          ))}
          {profil.competences.length > 3 && (
            <Text className="text-[10px] bg-gray-100 text-textMuted px-2 py-0.5 rounded-full overflow-hidden">
              +{profil.competences.length - 3}
            </Text>
          )}
        </View>
      )}

      <View className="flex-row justify-between items-center mt-2 pt-3 border-t border-gray-100">
        {profil.scoreIA >= 80 ? (
          <BadgeVerifie text="Profil IA" />
        ) : (
          <Text className="text-[10px] text-textMuted">Profil standard</Text>
        )}
        <Text className="text-[10px] font-medium text-navy">{profil.disponibilite}</Text>
      </View>
    </Card>
  );
};
