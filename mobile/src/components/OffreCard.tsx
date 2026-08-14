import React from 'react';
import { View, Text, Image } from 'react-native';
import { MapPin, Briefcase, Clock } from 'lucide-react-native';
import { BadgeVerifie } from './BadgeVerifie';
import { Card } from './Card';
import { colors } from '../theme/colors';

interface OffreCardProps {
  offre: any;
  onClick: () => void;
  showScore?: boolean;
}

export const OffreCard: React.FC<OffreCardProps> = ({ offre, onClick, showScore = false }) => {
  if (!offre) return null;
  return (
    <Card onClick={onClick} className="flex flex-col gap-3">
      <View className="flex-row justify-between items-start">
        <View className="flex-row gap-3">
          <View className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden border border-gray-200">
            {offre.entreprise?.photo ? (
              <Image source={{ uri: offre.entreprise.photo }} className="w-full h-full" />
            ) : (
              <View className="w-full h-full bg-navy items-center justify-center">
                <Text className="text-white font-bold text-lg">
                  {offre.entreprise?.nomEntreprise?.charAt(0) || 'E'}
                </Text>
              </View>
            )}
          </View>
          <View>
            <Text className="font-bold text-navy text-sm" numberOfLines={1}>
              {offre.poste}
            </Text>
            <Text className="text-xs text-textMuted">{offre.entreprise?.nomEntreprise}</Text>
          </View>
        </View>
        {showScore && offre.scoreCompatibilite ? (
          <View className="bg-orange/10 px-2 py-1 rounded-lg">
            <Text className="text-orange text-xs font-bold">{offre.scoreCompatibilite}% match</Text>
          </View>
        ) : null}
      </View>

      <View className="flex-row flex-wrap gap-2 mt-1">
        <View className="flex-row items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
          <MapPin size={12} color={colors.textMuted} />
          <Text className="text-xs text-textMuted">{offre.ville}</Text>
        </View>
        <View className="flex-row items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
          <Briefcase size={12} color={colors.textMuted} />
          <Text className="text-xs text-textMuted">{offre.typeContrat}</Text>
        </View>
        <View className="flex-row items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
          <Clock size={12} color={colors.textMuted} />
          <Text className="text-xs text-textMuted">{offre.salaire}</Text>
        </View>
      </View>

      <View className="flex-row justify-between items-center mt-2 pt-3 border-t border-gray-100">
        {offre.entreprise?.scoreSecurite >= 80 ? (
          <BadgeVerifie />
        ) : (
          <Text className="text-[10px] text-textMuted">Vérification en cours</Text>
        )}
        <Text className="text-[10px] text-textMuted">
          Publié le {offre.datePublication ? new Date(offre.datePublication).toLocaleDateString('fr-FR') : '-'}
        </Text>
      </View>
    </Card>
  );
};
